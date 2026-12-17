import { describe, it, expect, vi, beforeEach } from 'vitest';

// ---------------------------------------------------------------------------
// Mocks — must be declared before imports
// ---------------------------------------------------------------------------

vi.mock('../../config', () => ({
  config: {
    AI_ENABLED: true,
    ANTHROPIC_API_KEY: 'test-api-key',
    AI_MODEL: 'claude-sonnet-4-5-20250929',
    AI_FALLBACK_MODEL: 'claude-haiku-4-5-20251001',
    AI_FALLBACK_ENABLED: false,
    AI_MAX_TOKENS: 4096,
    AI_TEMPERATURE: 0.3,
    AI_PRICING_INPUT: 3.0,
    AI_PRICING_OUTPUT: 15.0,
    AI_MODEL_LIGHT: 'claude-haiku-4-5-20251001',
    AI_MONTHLY_CAP_USD: 100,
  },
}));

// Central usage recording and the whole-account monthly limit
const { mockRecord, redisState } = vi.hoisted(() => ({ mockRecord: vi.fn(), redisState: { connected: false, spent: '0' } }));
vi.mock('../../services/aiUsageLogger', async (orig) => ({ ...(await orig() as object), recordAIUsage: mockRecord }));
vi.mock('../../services/RedisService', () => ({
  redisService: {
    isConnected: () => redisState.connected,
    get: vi.fn(async () => redisState.spent),
    getClient: () => ({ incrbyfloat: vi.fn(async () => 0), expire: vi.fn(async () => 1) }),
  },
}));

vi.mock('../../utils/logger', () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  },
}));

vi.mock('../../utils/promptSanitizer', () => ({
  sanitizeForPrompt: vi.fn((input: string) => input),
}));

vi.mock('../../middleware/requestContext', async (importOriginal) => ({ ...(await importOriginal<any>()),
  getRequestContext: vi.fn(() => null),
}));

vi.mock('../../services/AIBudgetService', () => {
  class AIBudgetExceededError extends Error {
    constructor(public used = 0, public budget = 0, public needed = 0) {
      super('AI token budget exceeded');
      this.name = 'AIBudgetExceededError';
    }
  }
  return {
    aiBudgetService: {
      checkBudget: vi.fn().mockResolvedValue({ used: 0, budget: 1_000_000 }),
      // the same rule as AIBudgetService.assertFits (tested there)
      assertFits: vi.fn((used: number, budget: number, estimate = 0) => {
        if (used >= budget || used + estimate > budget) throw new AIBudgetExceededError(used, budget, estimate);
      }),
    },
    AIBudgetExceededError,
  };
});

// Mock the Anthropic SDK
// Use vi.hoisted() so mock fns are available in the hoisted vi.mock factory
const { mockCreate, mockStream } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
  mockStream: vi.fn(),
}));

vi.mock('@anthropic-ai/sdk', () => {
  class APIError extends Error {
    status: number;
    constructor(status: number, message: string) {
      super(message);
      this.name = 'APIError';
      this.status = status;
    }
  }
  class APIConnectionTimeoutError extends Error {
    constructor(message = 'timeout') {
      super(message);
      this.name = 'APIConnectionTimeoutError';
    }
  }
  class APIConnectionError extends Error {
    constructor(message = 'connection error') {
      super(message);
      this.name = 'APIConnectionError';
    }
  }

  class Anthropic {
    messages = { create: mockCreate, stream: mockStream };
    static APIError = APIError;
    static APIConnectionTimeoutError = APIConnectionTimeoutError;
    static APIConnectionError = APIConnectionError;
  }

  return { default: Anthropic };
});

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------

import { ClaudeService, PromptTemplate, promptTemplates, AICircuitBreakerError, isAIUnavailableError, AIPromptTooLargeError, MAX_PROMPT_TOKENS, MAX_TOOL_RESULT_CHARS, samplingFor, effortFor } from '../../services/claudeService';
import type { CompletionOptions } from '../../services/claudeService';
import { config } from '../../config';
import { getRequestContext } from '../../middleware/requestContext';
import { aiBudgetService } from '../../services/AIBudgetService';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

const mockCheckBudget = aiBudgetService.checkBudget as ReturnType<typeof vi.fn>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeService(overrides?: Partial<typeof config>): ClaudeService {
  if (overrides) Object.assign(config, overrides);
  return new ClaudeService();
}

function defaultOptions(overrides?: Partial<CompletionOptions>): CompletionOptions {
  return {
    systemPrompt: 'You are a helpful assistant.',
    userMessage: 'Hello',
    ...overrides,
  };
}

function mockApiResponse(overrides?: Partial<{
  content: any[];
  usage: { input_tokens: number; output_tokens: number };
  model: string;
  stop_reason: string;
}>) {
  return {
    content: [{ type: 'text', text: 'Response text' }],
    usage: { input_tokens: 100, output_tokens: 50 },
    model: 'claude-sonnet-4-5-20250929',
    stop_reason: 'end_turn',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ClaudeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset config to defaults
    Object.assign(config, {
      AI_ENABLED: true,
      ANTHROPIC_API_KEY: 'test-api-key',
      AI_MODEL: 'claude-sonnet-4-5-20250929',
      AI_FALLBACK_MODEL: 'claude-haiku-4-5-20251001',
      AI_FALLBACK_ENABLED: false,
      AI_MAX_TOKENS: 4096,
      AI_TEMPERATURE: 0.3,
      AI_PRICING_INPUT: 3.0,
      AI_PRICING_OUTPUT: 15.0,
    });
  });

  // =========================================================================
  // Constructor & isAvailable
  // =========================================================================

  describe('constructor & isAvailable', () => {
    it('creates client when AI is enabled and API key is set', () => {
      const service = makeService();
      expect(service.isAvailable()).toBe(true);
    });

    it('disables AI when AI_ENABLED is false', () => {
      const service = makeService({ AI_ENABLED: false } as any);
      expect(service.isAvailable()).toBe(false);
    });

    it('disables AI when ANTHROPIC_API_KEY is empty', () => {
      const service = makeService({ ANTHROPIC_API_KEY: '' } as any);
      expect(service.isAvailable()).toBe(false);
    });
  });

  // =========================================================================
  // getUsageStats
  // =========================================================================

  describe('getUsageStats', () => {
    it('returns zeroed stats on fresh instance', () => {
      const service = makeService();
      const stats = service.getUsageStats();
      expect(stats).toEqual({
        totalRequests: 0,
        totalInputTokens: 0,
        totalOutputTokens: 0,
        estimatedCost: 0,
      });
    });

    it('returns a copy (not a reference) of stats', () => {
      const service = makeService();
      const stats1 = service.getUsageStats();
      const stats2 = service.getUsageStats();
      expect(stats1).not.toBe(stats2);
      expect(stats1).toEqual(stats2);
    });
  });

  // =========================================================================
  // getCircuitBreakerStatus
  // =========================================================================

  describe('getCircuitBreakerStatus', () => {
    it('returns closed state with 0 failures initially', () => {
      const service = makeService();
      expect(service.getCircuitBreakerStatus()).toEqual({ state: 'closed', failures: 0 });
    });
  });

  // =========================================================================
  // complete()
  // =========================================================================

  describe('complete', () => {
    it('throws when AI is unavailable', async () => {
      const service = makeService({ AI_ENABLED: false } as any);
      await expect(service.complete(defaultOptions())).rejects.toThrow(
        'AI service is unavailable',
      );
    });

    it('returns content, usage, latency, and model on success', async () => {
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();

      const result = await service.complete(defaultOptions());

      expect(result.content).toBe('Response text');
      expect(result.usage).toEqual({ inputTokens: 100, outputTokens: 50 });
      expect(result.model).toBe('claude-sonnet-4-5-20250929');
      expect(result.latencyMs).toBeGreaterThanOrEqual(0);
    });

    it('records how long the call took and who asked (M5: latency was always 0)', async () => {
      mockRecord.mockReset();
      mockCreate.mockImplementation(async () => { await new Promise<void>(r => { setTimeout(r, 15); }); return mockApiResponse(); });
      const service = makeService();
      await service.complete(defaultOptions());
      const rec = mockRecord.mock.calls[0][0];
      expect(rec.latencyMs).toBeGreaterThan(0);
      expect(rec.requestContext).toEqual({ source: 'background' });
      mockCreate.mockReset();
    });

    it('tags a scheduled job as background and keeps the connector as mcp, even inside a company context', async () => {
      const { runWithTenantContext, asyncLocalStorage } = await import('../../middleware/requestContext');
      // this file stubs getRequestContext() to null; here the real store is needed
      vi.mocked(getRequestContext).mockImplementation(() => asyncLocalStorage.getStore() ?? null as any);
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      mockRecord.mockReset();
      await runWithTenantContext('db_x', 'org1', () => service.complete(defaultOptions()));
      expect(mockRecord.mock.calls[0][0].requestContext).toEqual({ source: 'background' });
      mockRecord.mockReset();
      await asyncLocalStorage.run({ requestId: 'r', startTime: 0, actorSource: 'mcp' }, () =>
        runWithTenantContext('db_x', 'org1', () => service.complete(defaultOptions())));
      expect(mockRecord.mock.calls[0][0].requestContext).toEqual({ source: 'mcp' });
      vi.mocked(getRequestContext).mockImplementation(() => null as any);
    });

    it('passes system prompt with defense and persona preambles', async () => {
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      await service.complete(defaultOptions());

      const call = mockCreate.mock.calls[0][0];
      expect(call.system).toContain('IMPORTANT: Content within <user-data> tags');
      expect(call.system).toContain('Kovarti PM platform');
      expect(call.system).toContain('You are a helpful assistant.');
    });

    it('appends JSON instruction when responseFormat is json', async () => {
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      await service.complete(defaultOptions({ responseFormat: 'json' }));

      const call = mockCreate.mock.calls[0][0];
      expect(call.system).toContain('respond with ONLY valid JSON');
    });

    it('uses custom maxTokens and temperature when provided', async () => {
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      await service.complete(defaultOptions({ maxTokens: 2048, temperature: 0.7 }));

      const call = mockCreate.mock.calls[0][0];
      expect(call.max_tokens).toBe(2048);
      expect(call.temperature).toBe(0.7);
    });

    it('uses default maxTokens and temperature from config when not provided', async () => {
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      await service.complete(defaultOptions());

      const call = mockCreate.mock.calls[0][0];
      expect(call.max_tokens).toBe(4096);
      expect(call.temperature).toBe(0.3);
    });

    it('includes conversation history in messages', async () => {
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      await service.complete(defaultOptions({
        conversationHistory: [
          { role: 'user', content: 'Earlier question' },
          { role: 'assistant', content: 'Earlier answer' },
        ],
      }));

      const call = mockCreate.mock.calls[0][0];
      expect(call.messages).toHaveLength(3);
      expect(call.messages[0]).toEqual({ role: 'user', content: 'Earlier question' });
      expect(call.messages[1]).toEqual({ role: 'assistant', content: 'Earlier answer' });
      expect(call.messages[2]).toEqual({ role: 'user', content: 'Hello' });
    });

    it('records usage stats after successful call', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({ usage: { input_tokens: 200, output_tokens: 100 } }));
      const service = makeService();
      await service.complete(defaultOptions());

      const stats = service.getUsageStats();
      expect(stats.totalRequests).toBe(1);
      expect(stats.totalInputTokens).toBe(200);
      expect(stats.totalOutputTokens).toBe(100);
      expect(stats.estimatedCost).toBeGreaterThan(0);
    });

    it('checks budget when userId is provided', async () => {
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      await service.complete(defaultOptions({ userId: 'user-123' }));

      expect(mockCheckBudget).toHaveBeenCalledWith('user-123', expect.any(Number)); // + the prompt's estimated tokens
    });

    it('checks budget from request context when no explicit userId', async () => {
      (getRequestContext as any).mockReturnValue({ userId: 'ctx-user' });
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      await service.complete(defaultOptions());

      expect(mockCheckBudget).toHaveBeenCalledWith('ctx-user', expect.any(Number)); // + the prompt's estimated tokens
    });

    it('skips budget check when no userId and no request context', async () => {
      (getRequestContext as any).mockReturnValue(null);
      mockCreate.mockResolvedValue(mockApiResponse());
      const service = makeService();
      await service.complete(defaultOptions());

      expect(mockCheckBudget).not.toHaveBeenCalled();
    });

    it('throws when response has no text content blocks', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({
        content: [{ type: 'tool_use', id: 't1', name: 'fn', input: {} }],
        stop_reason: 'tool_use',
      }));
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow(
        'no text content blocks',
      );
    });

    it('concatenates multiple text blocks', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({
        content: [
          { type: 'text', text: 'Part 1 ' },
          { type: 'text', text: 'Part 2' },
        ],
      }));
      const service = makeService();
      const result = await service.complete(defaultOptions());
      expect(result.content).toBe('Part 1 Part 2');
    });

    // --- Error wrapping ---

    it('wraps 401 APIError with authentication message', async () => {
      mockCreate.mockRejectedValue(new Anthropic.APIError(401, 'unauthorized'));
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow(
        'Authentication failed',
      );
    });

    it('wraps 429 APIError with rate limit message', async () => {
      mockCreate.mockRejectedValue(new Anthropic.APIError(429, 'rate limited'));
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow('Rate limit exceeded');
    });

    it('wraps 503 APIError with overloaded message', async () => {
      mockCreate.mockRejectedValue(new Anthropic.APIError(503, 'overloaded'));
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow('temporarily overloaded');
    });

    it('wraps 529 APIError with overloaded message', async () => {
      mockCreate.mockRejectedValue(new Anthropic.APIError(529, 'overloaded'));
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow('temporarily overloaded');
    });

    it('wraps 400 APIError with bad request message', async () => {
      mockCreate.mockRejectedValue(new Anthropic.APIError(400, 'bad request'));
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow('Bad request');
    });

    it('wraps timeout error', async () => {
      mockCreate.mockRejectedValue(new Anthropic.APIConnectionTimeoutError());
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow('timed out');
    });

    it('wraps connection error', async () => {
      mockCreate.mockRejectedValue(new Anthropic.APIConnectionError('network failure'));
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow(
        'Failed to connect',
      );
    });

    it('wraps generic Error', async () => {
      mockCreate.mockRejectedValue(new Error('something broke'));
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow('Unexpected error');
    });

    it('wraps non-Error values', async () => {
      mockCreate.mockRejectedValue('string error');
      const service = makeService();
      await expect(service.complete(defaultOptions())).rejects.toThrow('Unknown error');
    });

    // --- Fallback model ---

    it('retries with fallback model on transient error when fallback enabled', async () => {
      Object.assign(config, { AI_FALLBACK_ENABLED: true });
      const service = makeService();

      mockCreate
        .mockRejectedValueOnce(new Anthropic.APIError(429, 'rate limited'))
        .mockResolvedValueOnce(mockApiResponse({ model: 'claude-haiku-4-5-20251001' }));

      const result = await service.complete(defaultOptions());
      expect(result.model).toBe('claude-haiku-4-5-20251001');
      expect(mockCreate).toHaveBeenCalledTimes(2);
    });

    it('does not retry with fallback when fallback is disabled', async () => {
      Object.assign(config, { AI_FALLBACK_ENABLED: false });
      const service = makeService();

      mockCreate.mockRejectedValue(new Anthropic.APIError(429, 'rate limited'));

      await expect(service.complete(defaultOptions())).rejects.toThrow('Rate limit exceeded');
      expect(mockCreate).toHaveBeenCalledTimes(1);
    });

    it('does not retry with fallback on non-transient errors', async () => {
      Object.assign(config, { AI_FALLBACK_ENABLED: true });
      const service = makeService();

      mockCreate.mockRejectedValue(new Anthropic.APIError(401, 'unauthorized'));

      await expect(service.complete(defaultOptions())).rejects.toThrow('Authentication failed');
      expect(mockCreate).toHaveBeenCalledTimes(1);
    });

    it('records circuit breaker failure when fallback also fails with transient error', async () => {
      Object.assign(config, { AI_FALLBACK_ENABLED: true });
      const service = makeService();

      mockCreate
        .mockRejectedValueOnce(new Anthropic.APIError(429, 'rate limited'))
        .mockRejectedValueOnce(new Anthropic.APIError(503, 'overloaded'));

      await expect(service.complete(defaultOptions())).rejects.toThrow('temporarily overloaded');
      // Circuit breaker should have recorded a failure
      const status = service.getCircuitBreakerStatus();
      expect(status.failures).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // Circuit Breaker
  // =========================================================================

  describe('circuit breaker', () => {
    it('opens after 5 transient failures', async () => {
      const service = makeService();

      for (let i = 0; i < 5; i++) {
        mockCreate.mockRejectedValueOnce(new Anthropic.APIError(429, 'rate limited'));
        await expect(service.complete(defaultOptions())).rejects.toThrow();
      }

      const status = service.getCircuitBreakerStatus();
      expect(status.state).toBe('open');
      expect(status.failures).toBe(5);
    });

    it('throws AICircuitBreakerError when circuit is open', async () => {
      const service = makeService();

      // Trip the breaker
      for (let i = 0; i < 5; i++) {
        mockCreate.mockRejectedValueOnce(new Anthropic.APIError(429, 'rate limited'));
        await expect(service.complete(defaultOptions())).rejects.toThrow();
      }

      // Next call should throw circuit breaker error (not even reaching the API)
      await expect(service.complete(defaultOptions())).rejects.toThrow(
        'AI service temporarily unavailable',
      );
    });

    it('resets to closed after a successful request', async () => {
      const service = makeService();

      // Record 3 failures (not enough to open)
      for (let i = 0; i < 3; i++) {
        mockCreate.mockRejectedValueOnce(new Anthropic.APIError(429, 'rate limited'));
        await expect(service.complete(defaultOptions())).rejects.toThrow();
      }
      expect(service.getCircuitBreakerStatus().failures).toBe(3);

      // Successful call resets
      mockCreate.mockResolvedValueOnce(mockApiResponse());
      await service.complete(defaultOptions());
      expect(service.getCircuitBreakerStatus()).toEqual({ state: 'closed', failures: 0 });
    });

    it('does not count an ordinary bad request toward circuit breaker', async () => {
      const service = makeService();

      for (let i = 0; i < 10; i++) {
        mockCreate.mockRejectedValueOnce(new Anthropic.APIError(400, 'max_tokens too large'));
        await expect(service.complete(defaultOptions())).rejects.toThrow();
      }

      // Still closed: a bad request is this call's problem, not the AI's
      expect(service.getCircuitBreakerStatus()).toEqual({ state: 'closed', failures: 0 });
    });

    it('a bad key opens the breaker at once (no point asking again for a while)', async () => {
      const service = makeService();
      mockCreate.mockRejectedValueOnce(new Anthropic.APIError(401, 'unauthorized'));
      await expect(service.complete(defaultOptions())).rejects.toThrow();
      expect(service.getCircuitBreakerStatus().state).toBe('open');
      // the next call doesn't reach Anthropic
      await expect(service.complete(defaultOptions())).rejects.toThrow(/temporarily unavailable/);
      expect(mockCreate).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // completeWithTools
  // =========================================================================

  describe('completeWithTools', () => {
    const toolOptions = {
      ...defaultOptions(),
      tools: [{ name: 'get_weather', description: 'Get weather', input_schema: { type: 'object' as const, properties: {} } }],
    };

    it('throws when AI is unavailable', async () => {
      const service = makeService({ AI_ENABLED: false } as any);
      await expect(service.completeWithTools(toolOptions)).rejects.toThrow('AI service is unavailable');
    });

    it('returns content blocks, usage, model, and stopReason', async () => {
      const response = mockApiResponse({
        content: [{ type: 'text', text: 'The weather is sunny' }],
        stop_reason: 'end_turn',
      });
      mockCreate.mockResolvedValue(response);
      const service = makeService();

      const result = await service.completeWithTools(toolOptions);

      expect(result.content).toEqual([{ type: 'text', text: 'The weather is sunny' }]);
      expect(result.usage).toEqual({ inputTokens: 100, outputTokens: 50 });
      expect(result.stopReason).toBe('end_turn');
    });

    it('defaults stopReason to end_turn when null', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({ stop_reason: null as any }));
      const service = makeService();
      const result = await service.completeWithTools(toolOptions);
      expect(result.stopReason).toBe('end_turn');
    });

    it('records circuit breaker failure on transient error', async () => {
      mockCreate.mockRejectedValue(new Anthropic.APIError(503, 'overloaded'));
      const service = makeService();
      await expect(service.completeWithTools(toolOptions)).rejects.toThrow();
      expect(service.getCircuitBreakerStatus().failures).toBe(1);
    });
  });

  // =========================================================================
  // completeWithJsonSchema
  // =========================================================================

  describe('completeWithJsonSchema', () => {
    const schema = z.object({ name: z.string(), count: z.number() });

    it('parses valid JSON on first attempt', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({
        content: [{ type: 'text', text: '{"name":"test","count":42}' }],
      }));
      const service = makeService();

      const result = await service.completeWithJsonSchema({
        ...defaultOptions(),
        schema,
      });

      expect(result.data).toEqual({ name: 'test', count: 42 });
      expect(mockCreate).toHaveBeenCalledTimes(1);
    });

    it('shows the AI the exact shape to return (U73: What-If never told it the field names)', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({
        content: [{ type: 'text', text: '{"name":"test","count":42}' }],
      }));
      const service = makeService();
      await service.completeWithJsonSchema({ ...defaultOptions(), schema });

      const call = mockCreate.mock.calls[0][0];
      const system = JSON.stringify(call.system);
      expect(system).toContain('must match this JSON Schema exactly');
      expect(system).toContain('\\"name\\"');
      expect(system).toContain('\\"count\\"');
    });

    it('strips markdown code fences from JSON response', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({
        content: [{ type: 'text', text: '```json\n{"name":"test","count":1}\n```' }],
      }));
      const service = makeService();

      const result = await service.completeWithJsonSchema({
        ...defaultOptions(),
        schema,
      });

      expect(result.data).toEqual({ name: 'test', count: 1 });
    });

    it('retries with correction when first attempt fails validation', async () => {
      mockCreate
        .mockResolvedValueOnce(mockApiResponse({
          content: [{ type: 'text', text: '{"name":"test"}' }], // missing count
          usage: { input_tokens: 50, output_tokens: 30 },
        }))
        .mockResolvedValueOnce(mockApiResponse({
          content: [{ type: 'text', text: '{"name":"test","count":5}' }],
          usage: { input_tokens: 80, output_tokens: 40 },
        }));

      const service = makeService();
      const result = await service.completeWithJsonSchema({ ...defaultOptions(), schema });

      expect(result.data).toEqual({ name: 'test', count: 5 });
      expect(result.usage).toEqual({ inputTokens: 130, outputTokens: 70 }); // combined
      expect(mockCreate).toHaveBeenCalledTimes(2);
    });

    it('throws when both attempts fail validation', async () => {
      mockCreate
        .mockResolvedValueOnce(mockApiResponse({
          content: [{ type: 'text', text: '{"name":"test"}' }],
        }))
        .mockResolvedValueOnce(mockApiResponse({
          content: [{ type: 'text', text: '{"name":"still wrong"}' }],
        }));

      const service = makeService();
      await expect(
        service.completeWithJsonSchema({ ...defaultOptions(), schema }),
      ).rejects.toThrow('Failed to get valid JSON after retry');
    });

    it('throws when JSON is completely unparseable on both attempts', async () => {
      mockCreate
        .mockResolvedValueOnce(mockApiResponse({
          content: [{ type: 'text', text: 'not json at all' }],
        }))
        .mockResolvedValueOnce(mockApiResponse({
          content: [{ type: 'text', text: 'still not json' }],
        }));

      const service = makeService();
      await expect(
        service.completeWithJsonSchema({ ...defaultOptions(), schema }),
      ).rejects.toThrow('Failed to get valid JSON after retry');
    });

    it('repairs trailing commas in JSON', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({
        content: [{ type: 'text', text: '{"name":"test","count":42,}' }],
      }));
      const service = makeService();

      const result = await service.completeWithJsonSchema({ ...defaultOptions(), schema });
      expect(result.data).toEqual({ name: 'test', count: 42 });
    });
  });

  // =========================================================================
  // completeToolLoop
  // =========================================================================

  describe('completeToolLoop', () => {
    const toolDef: Anthropic.Tool = {
      name: 'lookup',
      description: 'Look up data',
      input_schema: { type: 'object' as const, properties: {} },
    };

    it('returns final text when first response has no tool use', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({ stop_reason: 'end_turn' }));
      const service = makeService();

      const result = await service.completeToolLoop({
        ...defaultOptions(),
        tools: [toolDef],
        executeToolFn: vi.fn(),
      });

      expect(result.finalText).toBe('Response text');
      expect(result.toolResults).toHaveLength(0);
      expect(result.totalUsage.inputTokens).toBe(100);
    });

    it('executes tools and loops until no more tool_use', async () => {
      const executeToolFn = vi.fn().mockResolvedValue('tool result');

      // First call: tool_use
      mockCreate.mockResolvedValueOnce({
        content: [
          { type: 'tool_use', id: 'tu_1', name: 'lookup', input: { query: 'test' } },
        ],
        usage: { input_tokens: 100, output_tokens: 50 },
        stop_reason: 'tool_use',
        model: 'claude-sonnet-4-5-20250929',
      });
      // Second call: final text
      mockCreate.mockResolvedValueOnce({
        content: [{ type: 'text', text: 'Final answer' }],
        usage: { input_tokens: 80, output_tokens: 30 },
        stop_reason: 'end_turn',
        model: 'claude-sonnet-4-5-20250929',
      });

      const service = makeService();
      const result = await service.completeToolLoop({
        ...defaultOptions(),
        tools: [toolDef],
        executeToolFn,
      });

      expect(result.finalText).toBe('Final answer');
      expect(result.toolResults).toHaveLength(1);
      expect(result.toolResults[0]).toEqual({ toolName: 'lookup', result: 'tool result' });
      expect(executeToolFn).toHaveBeenCalledWith('lookup', { query: 'test' });
      expect(result.totalUsage.inputTokens).toBe(180);
      expect(result.totalUsage.outputTokens).toBe(80);
    });

    it('handles tool execution errors gracefully', async () => {
      const executeToolFn = vi.fn().mockRejectedValue(new Error('Tool failed'));

      mockCreate.mockResolvedValueOnce({
        content: [
          { type: 'tool_use', id: 'tu_1', name: 'lookup', input: {} },
        ],
        usage: { input_tokens: 50, output_tokens: 25 },
        stop_reason: 'tool_use',
        model: 'claude-sonnet-4-5-20250929',
      });
      mockCreate.mockResolvedValueOnce({
        content: [{ type: 'text', text: 'Recovered' }],
        usage: { input_tokens: 60, output_tokens: 20 },
        stop_reason: 'end_turn',
        model: 'claude-sonnet-4-5-20250929',
      });

      const service = makeService();
      const result = await service.completeToolLoop({
        ...defaultOptions(),
        tools: [toolDef],
        executeToolFn,
      });

      expect(result.finalText).toBe('Recovered');
      expect(result.toolResults[0].result).toBe('Error: Tool failed');
    });

    it('stops after maxIterations and gets final response', async () => {
      const executeToolFn = vi.fn().mockResolvedValue('result');

      // Every iteration returns tool_use
      for (let i = 0; i < 3; i++) {
        mockCreate.mockResolvedValueOnce({
          content: [
            { type: 'tool_use', id: `tu_${i}`, name: 'lookup', input: {} },
          ],
          usage: { input_tokens: 10, output_tokens: 5 },
          stop_reason: 'tool_use',
          model: 'claude-sonnet-4-5-20250929',
        });
      }
      // Final response after max iterations
      mockCreate.mockResolvedValueOnce({
        content: [{ type: 'text', text: 'Done after max' }],
        usage: { input_tokens: 10, output_tokens: 5 },
        stop_reason: 'end_turn',
        model: 'claude-sonnet-4-5-20250929',
      });

      const service = makeService();
      const result = await service.completeToolLoop({
        ...defaultOptions(),
        tools: [toolDef],
        executeToolFn,
        maxIterations: 3,
      });

      expect(result.finalText).toBe('Done after max');
      expect(result.toolResults).toHaveLength(3);
    });

    it('checks budget when userId is provided', async () => {
      mockCreate.mockResolvedValue(mockApiResponse({ stop_reason: 'end_turn' }));
      const service = makeService();

      await service.completeToolLoop({
        ...defaultOptions({ userId: 'u1' }),
        tools: [toolDef],
        executeToolFn: vi.fn(),
      });

      expect(mockCheckBudget).toHaveBeenCalledWith('u1', expect.any(Number)); // + the prompt's estimated tokens
    });
  });

  // =========================================================================
  // stream()
  // =========================================================================

  describe('stream', () => {
    it('throws when AI is unavailable', async () => {
      const service = makeService({ AI_ENABLED: false } as any);
      const gen = service.stream(defaultOptions());
      await expect(gen.next()).rejects.toThrow('AI service is unavailable');
    });

    it('yields text deltas and final usage', async () => {
      const events = [
        { type: 'message_start', message: { usage: { input_tokens: 50, output_tokens: 0 } } },
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Hello ' } },
        { type: 'content_block_delta', delta: { type: 'text_delta', text: 'world' } },
        { type: 'message_delta', usage: { output_tokens: 20 } },
      ];

      mockStream.mockReturnValue({
        [Symbol.asyncIterator]: () => {
          let i = 0;
          return {
            next: () =>
              i < events.length
                ? Promise.resolve({ value: events[i++], done: false })
                : Promise.resolve({ value: undefined, done: true }),
          };
        },
      });

      const service = makeService();
      const chunks: any[] = [];
      for await (const chunk of service.stream(defaultOptions())) {
        chunks.push(chunk);
      }

      expect(chunks).toEqual([
        { type: 'text_delta', content: 'Hello ' },
        { type: 'text_delta', content: 'world' },
        { type: 'usage', usage: { inputTokens: 50, outputTokens: 20 } },
        { type: 'done' },
      ]);
    });

    it('records circuit breaker failure on transient stream error', async () => {
      mockStream.mockImplementation(() => {
        throw new Anthropic.APIError(503, 'overloaded');
      });

      const service = makeService();
      const gen = service.stream(defaultOptions());
      await expect(gen.next()).rejects.toThrow();
      expect(service.getCircuitBreakerStatus().failures).toBe(1);
    });
  });

  // =========================================================================
  // PromptTemplate
  // =========================================================================

  describe('PromptTemplate', () => {
    it('renders variables wrapped in user-data XML tags', () => {
      const template = new PromptTemplate('Analyze: {{description}}', '1.0.0');
      const result = template.render({ description: 'Build a house' });

      expect(result).toContain('<user-data field="description">');
      expect(result).toContain('Build a house');
      expect(result).toContain('</user-data>');
      expect(result).not.toContain('{{description}}');
    });

    it('renders multiple variables', () => {
      const template = new PromptTemplate('{{a}} and {{b}}', '2.0.0');
      const result = template.render({ a: 'first', b: 'second' });

      expect(result).toContain('first');
      expect(result).toContain('second');
      expect(result).not.toContain('{{a}}');
      expect(result).not.toContain('{{b}}');
    });

    it('returns template version', () => {
      const template = new PromptTemplate('test', '3.0.0');
      expect(template.getVersion()).toBe('3.0.0');
    });
  });

  // =========================================================================
  // promptTemplates
  // =========================================================================

  describe('promptTemplates', () => {
    it('contains all expected template keys', () => {
      expect(Object.keys(promptTemplates)).toEqual(
        expect.arrayContaining([
          'taskBreakdown',
          'riskAssessment',
          'projectInsights',
          'reportGeneration',
          'statusReport',
          'meetingNotesExtraction',
          'standupSummary',
          'conversational',
        ]),
      );
    });

    it("Mjuzi's prompt keeps the plan-edit rules that fixed real mistakes (row numbers, split, link warnings, look links up)", () => {
      const prompt = promptTemplates.conversational.render({ projectContext: 'ctx', userRole: 'project_manager' });
      expect(prompt).toContain('ROW numbers');           // 2026-10-23: "task 33" meant two different tasks
      expect(prompt).toContain('split_task');            // never create_task + delete_task for a split
      expect(prompt).toContain('WARNING');               // a link pointing down the plan is passed on
      expect(prompt).toContain('directSuccessors');      // 2026-10-24: "Launch depends on Build" on a plain chain
      expect(promptTemplates.conversational.getVersion()).toBe('3.3.0');
    });

    it('all templates are PromptTemplate instances', () => {
      for (const tmpl of Object.values(promptTemplates)) {
        expect(tmpl).toBeInstanceOf(PromptTemplate);
        expect(typeof tmpl.getVersion()).toBe('string');
      }
    });
  });

  // =========================================================================
  // AICircuitBreakerError
  // =========================================================================

  describe('AICircuitBreakerError', () => {
    it('has correct name and retryAfterMs', () => {
      const err = new AICircuitBreakerError(30000);
      expect(err.name).toBe('AICircuitBreakerError');
      expect(err.retryAfterMs).toBe(30000);
      expect(err.message).toContain('temporarily unavailable');
    });
  });
});

describe('cost control (Sep 2026)', () => {
  beforeEach(() => { vi.clearAllMocks(); redisState.connected = false; redisState.spent = '0'; });

  it('records every call with the feature it was for', async () => {
    mockCreate.mockResolvedValueOnce(mockApiResponse());
    await makeService().complete(defaultOptions({ feature: 'dashboard_predictions' }));
    expect(mockRecord).toHaveBeenCalledWith(expect.objectContaining({ feature: 'dashboard_predictions', success: true }));
  });

  it('names the calling service when a call does not say what it is for', async () => {
    mockCreate.mockResolvedValueOnce(mockApiResponse());
    await makeService().complete(defaultOptions());
    const feature = mockRecord.mock.calls[0][0].feature;
    expect(feature).toBeTruthy();
    expect(feature).not.toBe('claudeService');
  });

  it('uses the cheaper model for routine jobs', async () => {
    mockCreate.mockResolvedValueOnce(mockApiResponse({ model: 'claude-haiku-4-5-20251001' }));
    await makeService().complete(defaultOptions({ tier: 'light' }));
    expect(mockCreate.mock.calls[0][0].model).toBe('claude-haiku-4-5-20251001');
  });

  it("stops all AI once the month's account limit is reached, without telling customers Kovarti's spend", async () => {
    redisState.connected = true; redisState.spent = '100.5';
    const err = await makeService().complete(defaultOptions()).catch((e) => e);
    expect(err).toMatchObject({ name: 'AIAccountCapError', statusCode: 503, code: 'AI_UNAVAILABLE' });
    expect(err.message).toMatch(/temporarily unavailable for your account/);
    expect(err.message).not.toMatch(/\$|100/);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('works normally under the limit', async () => {
    redisState.connected = true; redisState.spent = '12.3';
    mockCreate.mockResolvedValueOnce(mockApiResponse());
    await expect(makeService().complete(defaultOptions())).resolves.toBeTruthy();
  });
});

describe('isAIUnavailableError (Oct 2026)', () => {
  it('no credit, bad key, rate limit, overload, timeout, no connection, breaker open → unavailable', () => {
    for (const m of [
      '[ClaudeService.complete] Bad request sent to Anthropic API. Details: 400 {"error":{"message":"Your credit balance is too low to access the Anthropic API."}}',
      '[ClaudeService.complete] Authentication failed. The ANTHROPIC_API_KEY is invalid or expired.',
      '[ClaudeService.complete] Rate limit exceeded. Please wait before making additional requests.',
      '[ClaudeService.complete] Anthropic API is temporarily overloaded or unavailable. Please retry later.',
      '[ClaudeService.complete] Request to Anthropic API timed out after 60000ms.',
      '[ClaudeService.complete] Failed to connect to Anthropic API. Details: ECONNRESET',
    ]) expect(isAIUnavailableError(new Error(m)), m).toBe(true);
    expect(isAIUnavailableError(new AICircuitBreakerError(1000))).toBe(true);
  });

  it('a bad request about the prompt itself, or any other error, is not', () => {
    expect(isAIUnavailableError(new Error('[ClaudeService.complete] Bad request sent to Anthropic API. Details: 400 max_tokens too large'))).toBe(false);
    expect(isAIUnavailableError(new Error('Project not found'))).toBe(false);
    expect(isAIUnavailableError(undefined)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Audit 2026-10-10: prompt size, per-turn budget, retries (H1, M2, M4)
// ---------------------------------------------------------------------------

describe('prompt size and budget before every call (audit 2026-10-10)', () => {
  const toolDef: Anthropic.Tool = { name: 'lookup', description: 'Look up', input_schema: { type: 'object' as const, properties: {} } };
  const toolTurn = (id: string) => ({
    content: [{ type: 'tool_use', id, name: 'lookup', input: {} }],
    usage: { input_tokens: 1000, output_tokens: 100 },
    stop_reason: 'tool_use',
    model: 'claude-sonnet-4-5-20250929',
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckBudget.mockResolvedValue({ used: 0, budget: 1_000_000 });
    Object.assign(config, { AI_ENABLED: true, ANTHROPIC_API_KEY: 'test-api-key', AI_FALLBACK_ENABLED: false });
  });

  it("counts the prompt's estimated size in the budget check", async () => {
    mockCreate.mockResolvedValueOnce(mockApiResponse());
    await makeService().complete(defaultOptions({ userId: 'u1', userMessage: 'x'.repeat(40_000) }));
    const [, estimate] = mockCheckBudget.mock.calls[0];
    expect(estimate).toBeGreaterThanOrEqual(10_000); // 40k characters is about 10k tokens
  });

  it('refuses a prompt too big for the model before calling it (nothing paid)', async () => {
    const err = await makeService()
      .complete(defaultOptions({ userId: 'u1', userMessage: 'x'.repeat((MAX_PROMPT_TOKENS + 1000) * 4) }))
      .catch((e) => e);
    expect(err).toBeInstanceOf(AIPromptTooLargeError);
    expect(err.statusCode).toBe(422);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  // review 2026-10-10 must-fix 1: earlier turns are counted once — not again on top of the usage
  // log that already holds them — and the plan/usage is read once per loop, not per turn
  const threeTurns = () => mockCreate
    .mockResolvedValueOnce(toolTurn('a'))
    .mockResolvedValueOnce(toolTurn('b'))
    .mockResolvedValueOnce(mockApiResponse({ stop_reason: 'end_turn' }));
  const loop = () => makeService().completeToolLoop({ ...defaultOptions({ userId: 'u1' }), tools: [toolDef], executeToolFn: vi.fn().mockResolvedValue('ok') });

  it('a 3-turn question completes when the person has budget left for it', async () => {
    // 95,000 used of 100,000: the three turns (~1,100 each plus small prompts) fit in what is left
    mockCheckBudget.mockResolvedValue({ used: 95_000, budget: 100_000 });
    threeTurns();
    const result = await loop();
    expect(result.finalText).toBe('Response text');
    expect(mockCreate).toHaveBeenCalledTimes(3);
    expect(mockCheckBudget).toHaveBeenCalledTimes(1); // plan and usage read once, before the first turn
    const used = (aiBudgetService.assertFits as ReturnType<typeof vi.fn>).mock.calls.map((c) => c[0]);
    expect(used).toEqual([96_100, 97_200]); // the start's usage + this loop's turns, each counted once
  });

  it("a 3-turn question stops before a turn that won't fit (that turn is never sent)", async () => {
    // 98,000 used of 99,300: turn 1 is sent; turn 2 needs 98,000 + turn 1's 1,100 + its own prompt (a few hundred) — too much
    mockCheckBudget.mockResolvedValue({ used: 98_000, budget: 99_300 });
    threeTurns();
    await expect(loop()).rejects.toMatchObject({ name: 'AIBudgetExceededError' });
    expect(mockCreate).toHaveBeenCalledTimes(1);    mockCreate.mockReset(); // drop the turns never sent
  });

  it('with no budget left the question is refused before any call', async () => {
    mockCheckBudget.mockRejectedValue(Object.assign(new Error('over'), { name: 'AIBudgetExceededError' }));
    threeTurns();
    await expect(loop()).rejects.toMatchObject({ name: 'AIBudgetExceededError' });
    expect(mockCreate).not.toHaveBeenCalled();    mockCreate.mockReset(); // drop the turns never sent
  });

  it('a long tool result is cut before it goes back to the model, with a note', async () => {
    mockCreate.mockResolvedValueOnce(toolTurn('a')).mockResolvedValueOnce(mockApiResponse({ stop_reason: 'end_turn' }));
    const result = await makeService().completeToolLoop({
      ...defaultOptions(), tools: [toolDef], executeToolFn: vi.fn().mockResolvedValue('y'.repeat(MAX_TOOL_RESULT_CHARS * 3)),
    });
    expect(result.toolResults[0].result.length).toBeLessThan(MAX_TOOL_RESULT_CHARS + 300);
    expect(result.toolResults[0].result).toMatch(/Result cut off/);
    const sent = mockCreate.mock.calls[1][0].messages.at(-1).content[0].content as string;
    expect(sent).toMatch(/Result cut off/);
  });

  it('a failed tool-loop turn counts toward the circuit breaker and is reported plainly', async () => {
    const service = makeService();
    mockCreate.mockRejectedValue(new Anthropic.APIError(529, 'overloaded'));
    for (let i = 0; i < 5; i++) {
      await expect(service.completeToolLoop({ ...defaultOptions(), tools: [toolDef], executeToolFn: vi.fn() }))
        .rejects.toThrow(/temporarily overloaded/);
    }
    expect(service.getCircuitBreakerStatus().state).toBe('open');
  });

  it('a JSON reply cut off at the output limit is not asked for again', async () => {
    mockCreate.mockResolvedValueOnce(mockApiResponse({ content: [{ type: 'text', text: '{"name":"x","count":1,"items":[{"a":' }], stop_reason: 'max_tokens' }));
    await expect(makeService().completeWithJsonSchema({ ...defaultOptions(), schema: z.object({ name: z.string(), items: z.array(z.object({ a: z.number() })) }) }))
      .rejects.toThrow(/cut off at the output limit; not retried/);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it('the fallback model gets no extra SDK retry', async () => {
    Object.assign(config, { AI_FALLBACK_ENABLED: true });
    mockCreate.mockRejectedValueOnce(new Anthropic.APIError(529, 'overloaded')).mockResolvedValueOnce(mockApiResponse());
    await makeService().complete(defaultOptions());
    expect(mockCreate.mock.calls[1][1]).toEqual({ maxRetries: 0 });
  });
});

// ---------------------------------------------------------------------------
// U58 (2026-10-20): prompt caching in the tool loop — tools and system prompt cached, each turn
// reads the one before from the cache, cached tokens priced at their own rates but still counted
// ---------------------------------------------------------------------------
describe('completeToolLoop prompt caching (U58)', () => {
  const tools: Anthropic.Tool[] = [
    { name: 'a', description: 'A', input_schema: { type: 'object' as const, properties: {} } },
    { name: 'b', description: 'B', input_schema: { type: 'object' as const, properties: {} } },
  ];
  const turn = (stop: string, usage: Record<string, number>) => ({
    content: stop === 'tool_use' ? [{ type: 'tool_use', id: 'tu', name: 'a', input: {} }] : [{ type: 'text', text: 'Done' }],
    usage, stop_reason: stop, model: 'claude-sonnet-4-5-20250929',
  });

  beforeEach(() => { mockCreate.mockReset(); mockRecord.mockReset(); });

  it('marks the last tool, the system prompt and the last message block for caching, and never more than 4 marks', async () => {
    mockCreate
      .mockResolvedValueOnce(turn('tool_use', { input_tokens: 50, output_tokens: 10, cache_creation_input_tokens: 4000, cache_read_input_tokens: 0 }))
      .mockResolvedValueOnce(turn('end_turn', { input_tokens: 60, output_tokens: 20, cache_creation_input_tokens: 100, cache_read_input_tokens: 4000 }));
    const executeToolFn = vi.fn().mockResolvedValue('result');
    await makeService().completeToolLoop({ ...defaultOptions(), tools, executeToolFn });

    for (const [params] of mockCreate.mock.calls) {
      expect(params.tools[0].cache_control).toBeUndefined();
      expect(params.tools[1].cache_control).toEqual({ type: 'ephemeral' });
      expect(params.system[0].cache_control).toEqual({ type: 'ephemeral' });
      const marks = JSON.stringify(params).match(/"cache_control"/g)?.length ?? 0;
      expect(marks).toBeLessThanOrEqual(4);
      const last = params.messages[params.messages.length - 1];
      expect(last.content[last.content.length - 1].cache_control).toEqual({ type: 'ephemeral' });
    }
    // the second turn: only its own last block is marked (the first turn's mark is not kept)
    const second = mockCreate.mock.calls[1][0];
    expect(JSON.stringify(second.messages).match(/"cache_control"/g)).toHaveLength(1);
    // the caller's tools are not changed
    expect((tools[1] as any).cache_control).toBeUndefined();
  });

  it('counts cached tokens as input, separately priced', async () => {
    mockCreate
      .mockResolvedValueOnce(turn('tool_use', { input_tokens: 50, output_tokens: 10, cache_creation_input_tokens: 4000, cache_read_input_tokens: 0 }))
      .mockResolvedValueOnce(turn('end_turn', { input_tokens: 60, output_tokens: 20, cache_creation_input_tokens: 100, cache_read_input_tokens: 4000 }));
    const r = await makeService().completeToolLoop({ ...defaultOptions(), tools, executeToolFn: vi.fn().mockResolvedValue('x') });
    expect(r.totalUsage).toEqual({ inputTokens: 50 + 4000 + 60 + 100 + 4000, outputTokens: 30, cacheReadTokens: 4000, cacheWriteTokens: 4100 });
    expect(mockRecord.mock.calls[1][0].usage).toEqual({ inputTokens: 4160, outputTokens: 20, cacheReadTokens: 4000, cacheWriteTokens: 100 });
  });

  it('the last call after the step limit keeps the tools (no use allowed), so the cache still matches', async () => {
    mockCreate.mockResolvedValue(turn('tool_use', { input_tokens: 10, output_tokens: 5 }));
    mockCreate.mockResolvedValueOnce(turn('tool_use', { input_tokens: 10, output_tokens: 5 }));
    const final = turn('end_turn', { input_tokens: 10, output_tokens: 5 });
    mockCreate.mockImplementation(async (p: any) => (p.tool_choice ? final : turn('tool_use', { input_tokens: 10, output_tokens: 5 })));
    const r = await makeService().completeToolLoop({ ...defaultOptions(), tools, executeToolFn: vi.fn().mockResolvedValue('x'), maxIterations: 2 });
    const last = mockCreate.mock.calls[mockCreate.mock.calls.length - 1][0];
    expect(last.tool_choice).toEqual({ type: 'none' });
    expect(last.tools).toHaveLength(2);
    expect(r.finalText).toBe('Done');
  });
});

describe('calculateCost with the prompt cache (U58)', () => {
  it('prices cache writes at 1.25x and reads at 0.1x of the input price', async () => {
    const { calculateCost } = await vi.importActual<typeof import('../../services/aiUsageLogger')>('../../services/aiUsageLogger');
    const model = 'claude-sonnet-4-5-20250929'; // $3 in / $15 out per million
    expect(calculateCost(model, { inputTokens: 1_000_000, outputTokens: 0 })).toBeCloseTo(3);
    expect(calculateCost(model, { inputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 1_000_000 })).toBeCloseTo(0.3);
    expect(calculateCost(model, { inputTokens: 1_000_000, outputTokens: 0, cacheWriteTokens: 1_000_000 })).toBeCloseTo(3.75);
    expect(calculateCost(model, { inputTokens: 2_000_000, outputTokens: 1_000_000, cacheReadTokens: 1_000_000 })).toBeCloseTo(3 + 0.3 + 15);
  });
});

describe('samplingFor: Claude 5 models refuse a temperature setting', () => {
  it('leaves it out for Claude 5 models and sends it to older ones', () => {
    expect(samplingFor('claude-sonnet-5-5', 0.3)).toEqual({});
    expect(samplingFor('claude-opus-5-5', 0.3)).toEqual({});
    expect(samplingFor('claude-haiku-4-5-20251001', 0.3)).toEqual({ temperature: 0.3 });
  });
});

describe('effortFor: only Claude 5 models are sent an effort level', () => {
  it('sends it to the Claude 5 family, leaves it out for older models and when none was asked for', () => {
    expect(effortFor('claude-sonnet-5-5', 'low')).toEqual({ output_config: { effort: 'low' } });
    expect(effortFor('claude-haiku-4-5-20251001', 'low')).toEqual({});
    expect(effortFor('claude-sonnet-5-5')).toEqual({});
  });
});
