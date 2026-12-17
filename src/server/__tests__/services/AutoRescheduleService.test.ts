import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ---------------------------------------------------------------------------
// Hoisted mock functions (vi.mock is hoisted, so references must use vi.hoisted)
// ---------------------------------------------------------------------------

const {
  mockFindTasksByScheduleId,
  mockFindScheduleById,
  mockUpdateTask,
  mockLogActivity,
  mockCalculateCriticalPath,
  mockRepoInsert,
  mockRepoFindById,
  mockRepoFindBySchedule,
  mockRepoFindLatestPending,
  mockRepoUpdateStatus,
  mockRepoUpdateProposalData,
  mockIsAvailable,
  mockComplete,
  mockAuditAppend,
} = vi.hoisted(() => ({
  mockFindTasksByScheduleId: vi.fn(),
  mockFindScheduleById: vi.fn(),
  mockUpdateTask: vi.fn(),
  mockLogActivity: vi.fn(),
  mockCalculateCriticalPath: vi.fn(),
  mockRepoInsert: vi.fn().mockResolvedValue(undefined),
  mockRepoFindById: vi.fn(),
  mockRepoFindBySchedule: vi.fn(),
  mockRepoFindLatestPending: vi.fn().mockResolvedValue(null),
  mockRepoUpdateStatus: vi.fn().mockResolvedValue(undefined),
  mockRepoUpdateProposalData: vi.fn().mockResolvedValue(undefined),
  mockIsAvailable: vi.fn(),
  mockComplete: vi.fn(),
  mockAuditAppend: vi.fn().mockResolvedValue(undefined),
}));

const { mockFindTasksByIds, mockLogActivities } = vi.hoisted(() => ({
  mockFindTasksByIds: vi.fn(),
  mockLogActivities: vi.fn(),
}));

vi.mock('../../database/TaskRepository', () => ({
  taskRepository: { findByIds: mockFindTasksByIds, logActivities: mockLogActivities },
}));

const { mockWorkingDayTest, mockRecompute, mockCalendarSpec, mockNonWorking, mockHistoryRecord, mockFindTaskById } = vi.hoisted(() => ({
  mockWorkingDayTest: vi.fn(),
  mockRecompute: vi.fn(),
  mockCalendarSpec: vi.fn(),
  mockNonWorking: vi.fn(),
  mockHistoryRecord: vi.fn(),
  mockFindTaskById: vi.fn(),
}));

vi.mock('../../services/ScheduleRecomputeService', () => ({
  scheduleRecomputeService: { recompute: mockRecompute },
}));

vi.mock('../../services/CalendarService', () => ({
  calendarService: { calendarSpec: mockCalendarSpec, getNonWorkingDates: mockNonWorking },
}));

vi.mock('../../services/ChangeHistoryService', () => ({
  changeHistoryService: { record: mockHistoryRecord },
}));

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('../../services/ScheduleService', () => ({
  ScheduleService: vi.fn().mockImplementation(() => ({
    findTasksByScheduleId: mockFindTasksByScheduleId,
    findById: mockFindScheduleById,
    updateTask: mockUpdateTask,
    logActivity: mockLogActivity,
    workingDayTest: mockWorkingDayTest,
    findTaskById: mockFindTaskById,
  })),
}));

vi.mock('../../services/CriticalPathService', () => ({
  CriticalPathService: vi.fn().mockImplementation(() => ({
    calculateCriticalPath: mockCalculateCriticalPath,
  })),
}));

vi.mock('../../services/claudeService', () => ({
  claudeService: {
    isAvailable: mockIsAvailable,
    completeWithJsonSchema: mockComplete,
  },
  isAIUnavailableError: () => false,
}));

vi.mock('../../config', () => ({
  config: { AI_ENABLED: false },
}));

vi.mock('../../database/RescheduleProposalRepository', () => ({
  rescheduleProposalRepository: {
    insert: mockRepoInsert,
    findById: mockRepoFindById,
    findBySchedule: mockRepoFindBySchedule,
    findLatestPending: mockRepoFindLatestPending,
    updateStatus: mockRepoUpdateStatus,
    updateProposalData: mockRepoUpdateProposalData,
  },
}));

vi.mock('uuid', () => ({
  v4: vi.fn(() => 'test-proposal-id'),
}));

vi.mock('../../services/AuditLedgerService', () => ({
  auditLedgerService: {
    append: mockAuditAppend,
  },
}));

vi.mock('../../services/DeadLetterService', () => ({
  deadLetterService: { capture: vi.fn() },
}));

vi.mock('../../utils/logger', () => ({
  default: { warn: vi.fn(), info: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

vi.mock('../../utils/promptSanitizer', () => ({
  sanitizeForPrompt: vi.fn((s: string) => s),
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------

import { AutoRescheduleService, snapToWorking, StaleProposalError, AI_MAX_TASKS_TO_MOVE } from '../../services/AutoRescheduleService';
import { weekdaysOnly, workingDaysAfter, onOrAfterWorking, utcDay } from '../../utils/workingDays';
import { config } from '../../config';
import type { Task } from '../../services/ScheduleService';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000;

function makeTask(id: string, name: string, opts: {
  status?: string;
  startDate?: string | null;
  endDate?: string | null;
  progressPercentage?: number;
  dependencies?: Array<{ dependencyId: string; dependencyType?: string; lagDays?: number }>;
  priority?: string;
  dependency?: string | null;
  estimatedDays?: number;
  isSummary?: boolean;
} = {}): Task {
  return {
    id,
    scheduleId: 'sch-1',
    name,
    status: (opts.status ?? 'in_progress') as any,
    priority: (opts.priority ?? 'medium') as any,
    taskType: 'task',
    startDate: opts.startDate ?? null,
    endDate: opts.endDate ?? null,
    progressPercentage: opts.progressPercentage ?? 0,
    dependencies: opts.dependencies ?? [],
    dependency: opts.dependency ?? null,
    estimatedDays: opts.estimatedDays ?? undefined,
    isSummary: opts.isSummary ?? false,
  } as Task;
}

function daysAgo(n: number): string {
  return new Date(Date.now() - n * DAY_MS).toISOString().split('T')[0];
}

function daysFromNow(n: number): string {
  return new Date(Date.now() + n * DAY_MS).toISOString().split('T')[0];
}

function makeCriticalPathResult(criticalIds: string[] = []) {
  return {
    criticalPathTaskIds: criticalIds,
    tasks: [],
    projectDuration: 30,
  };
}

function makeProposalRow(overrides: Record<string, any> = {}) {
  const defaults = {
    id: 'prop-1',
    schedule_id: 'sch-1',
    status: 'pending',
    proposal_data: JSON.stringify({
      delayedTasks: [],
      proposedChanges: [
        {
          taskId: 't1',
          taskName: 'Task 1',
          currentStartDate: '2026-01-01',
          currentEndDate: '2026-01-10',
          proposedStartDate: '2026-01-01',
          proposedEndDate: '2026-01-15',
          reason: 'Delayed',
        },
      ],
      rationale: 'Test rationale',
      estimatedImpact: {
        originalEndDate: '2026-01-10',
        proposedEndDate: '2026-01-15',
        daysChange: 5,
        criticalPathImpact: 'None',
      },
    }),
    source: 'manual',
    feedback: null,
    created_at: '2026-01-01 00:00:00',
  };
  return { ...defaults, ...overrides };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('AutoRescheduleService', () => {
  let service: AutoRescheduleService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AutoRescheduleService();
    (config as any).AI_ENABLED = false;
    mockIsAvailable.mockReturnValue(false);
    mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult());
    mockFindTasksByScheduleId.mockResolvedValue([]);
    mockFindScheduleById.mockResolvedValue(null);
    // updateTask returns the saved task (null only when the task no longer exists)
    mockUpdateTask.mockImplementation(async (id: string) => ({ id }));
    mockLogActivity.mockResolvedValue(undefined);
    mockFindTasksByIds.mockImplementation(async (ids: string[]) => ids.map(id => ({ id, startDate: '2026-01-01', endDate: '2026-01-10' })));
    mockLogActivities.mockResolvedValue(undefined);
    mockRepoInsert.mockResolvedValue(undefined);
    mockRepoUpdateStatus.mockResolvedValue(undefined);
    mockRepoUpdateProposalData.mockResolvedValue(undefined);
    mockWorkingDayTest.mockResolvedValue(weekdaysOnly);
    mockRecompute.mockResolvedValue({ deltas: [] });
    mockCalendarSpec.mockResolvedValue({ workingDays: [1, 2, 3, 4, 5], holidays: new Set(), working: new Set(), company: new Set() });
    mockNonWorking.mockResolvedValue([]);
    mockHistoryRecord.mockResolvedValue(undefined);
    mockFindTaskById.mockResolvedValue(null);
  });

  /** Working days (Mon–Fri) from calendar day a to calendar day b, b snapped to a working day */
  const wd = (a: string, b: string) => workingDaysAfter(utcDay(a), onOrAfterWorking(utcDay(b), weekdaysOnly), weekdaysOnly);
  const isWeekend = (d: string) => !weekdaysOnly(utcDay(d));

  // =========================================================================
  // detectDelays
  // =========================================================================

  describe('detectDelays', () => {
    // "N days from today" dates land on weekends on some days of the week; delays are counted in
    // working days, so pin today to a Wednesday (2026-10-07) for a stable answer.
    beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-10-07T15:00:00Z')); });
    afterEach(() => { vi.useRealTimers(); });

    it('returns empty array when there are no tasks', async () => {
      mockFindTasksByScheduleId.mockResolvedValue([]);
      const result = await service.detectDelays('sch-1');
      expect(result).toEqual([]);
    });

    it('skips completed and cancelled tasks', async () => {
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Completed', { status: 'completed', startDate: daysAgo(20), endDate: daysAgo(5), progressPercentage: 50 }),
        makeTask('t2', 'Cancelled', { status: 'cancelled', startDate: daysAgo(20), endDate: daysAgo(5), progressPercentage: 0 }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result).toEqual([]);
    });

    it('skips tasks with no start or end date', async () => {
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'No dates', { startDate: null, endDate: null }),
        makeTask('t2', 'No end', { startDate: daysAgo(10), endDate: null }),
        makeTask('t3', 'No start', { startDate: null, endDate: daysFromNow(5) }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result).toEqual([]);
    });

    it('skips tasks whose start date is in the future', async () => {
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Future task', {
          startDate: daysFromNow(5),
          endDate: daysFromNow(15),
          progressPercentage: 0,
        }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result).toEqual([]);
    });

    it('skips a task that ends before it starts', async () => {
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Backwards', { startDate: daysAgo(1), endDate: daysAgo(3), progressPercentage: 0 }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result).toEqual([]);
    });

    it('flags a one-day task from yesterday that has no progress (it used to count as zero length)', async () => {
      const yesterday = daysAgo(1); // Tue 6 Oct (today is pinned to Wed 7 Oct)
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Same day', { startDate: yesterday, endDate: yesterday, progressPercentage: 0 }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result.length).toBe(1);
    });

    it('detects a delayed task when progress is more than 10% behind expected', async () => {
      // Task started 10 days ago, ends in 10 days (20 day duration).
      // Expected progress: ~50%. Actual: 10% => behind by 40%.
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Behind task', {
          startDate: daysAgo(10),
          endDate: daysFromNow(10),
          progressPercentage: 10,
        }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result.length).toBe(1);
      expect(result[0].taskId).toBe('t1');
      expect(result[0].taskName).toBe('Behind task');
      expect(result[0].currentProgress).toBe(10);
      expect(result[0].delayDays).toBeGreaterThan(0);
    });

    it('does not flag a task when progress is within 10% of expected', async () => {
      // 10 of 20 days elapsed => ~50% expected. 45% actual => only 5% behind.
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'On track', {
          startDate: daysAgo(10),
          endDate: daysFromNow(10),
          progressPercentage: 45,
        }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result).toEqual([]);
    });

    it('handles zero-progress tasks by estimating double remaining duration', async () => {
      // Started 5 days ago, ends in 5 days. 0% progress.
      // With 0%: estimatedEnd = now + remaining*2 = now + 5*2 = 10 days from now
      // Original end = 5 days from now, delay ~5 days
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Stalled task', {
          startDate: daysAgo(5),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result.length).toBe(1);
      // no progress: twice the working days left from today → late by the working days that were left
      expect(result[0].delayDays).toBe(wd(daysFromNow(0), daysFromNow(5)));
    });

    it('flags an overdue task with no progress (used to be dropped)', async () => {
      // Ended 55 days ago, 10-day task, 0% — like DBJ "Gate 1". Must be at least 55 days late.
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Gate 1', { startDate: daysAgo(65), endDate: daysAgo(55), progressPercentage: 0 }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result.length).toBe(1);
      // today + whole 10-day duration, vs an end date 55 days ago → ~65 calendar days,
      // counted in working days (Mon–Fri)
      const expected = wd(daysAgo(55), daysFromNow(10));
      expect(result[0].delayDays).toBeGreaterThanOrEqual(expected - 1);
      expect(result[0].delayDays).toBeLessThanOrEqual(expected + 1);
      expect(isWeekend(result[0].estimatedEndDate)).toBe(false);
    });

    it('flags an overdue task with partial progress', async () => {
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Half done, late', { startDate: daysAgo(30), endDate: daysAgo(10), progressPercentage: 50 }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result.length).toBe(1);
      expect(result[0].delayDays).toBeGreaterThan(10);
    });

    it('projects completion based on current velocity for partial progress', async () => {
      // Today Wed 7 Oct; the task runs Sun 27 Sep – Sat 17 Oct: 15 working days, 8 of them worked,
      // 20% done → 0.4 working days per % → 80% left = 32 working days → Fri 20 Nov.
      // Late by Mon 19 Oct … Fri 20 Nov = 25 working days.
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Slow task', {
          startDate: daysAgo(10),
          endDate: daysFromNow(10),
          progressPercentage: 20,
        }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result.length).toBe(1);
      expect(result[0].delayDays).toBe(25);
    });

    it('gives the same answer whatever the time of day (dates are days, not moments)', async () => {
      // Pinned to Wednesday 30 Sep 2026. The task: started 20 Sep, due 10 Oct, 20% done.
      const run = async (moment: string) => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(moment));
        try {
          mockFindTasksByScheduleId.mockResolvedValue([
            makeTask('t1', 'Slow task', { startDate: '2026-09-20', endDate: '2026-10-10', progressPercentage: 20 }),
          ]);
          return (await service.detectDelays('sch-1'))[0].delayDays;
        } finally {
          vi.useRealTimers();
        }
      };
      const morning = await run('2026-09-30T08:00:00Z');
      const evening = await run('2026-09-30T22:00:00Z');
      expect(evening).toBe(morning);
      // In WORKING days: 8 worked (21 Sep–30 Sep) for 20% → 32 more from 30 Sep = Fri 13 Nov; due Sat
      // 10 Oct → late Mon 12 Oct … Fri 13 Nov = 25 working days (it counted calendar days: 21)
      expect(morning).toBe(25);
    });

    it('treats undefined progressPercentage as 0', async () => {
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'No progress field', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: undefined as any,
        }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result.length).toBe(1);
      expect(result[0].currentProgress).toBe(0);
    });

    describe('severity classification', () => {
      it('assigns critical severity for critical path task with > 14 day delay', async () => {
        mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult(['t1']));
        mockFindTasksByScheduleId.mockResolvedValue([
          makeTask('t1', 'Critical late task', {
            startDate: daysAgo(30),
            endDate: daysFromNow(30),
            progressPercentage: 0,
          }),
        ]);
        const result = await service.detectDelays('sch-1');
        expect(result.length).toBe(1);
        expect(result[0].severity).toBe('critical');
        expect(result[0].isOnCriticalPath).toBe(true);
      });

      it('assigns high severity for critical path task with small delay', async () => {
        mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult(['t1']));
        // 8 of 10 days elapsed, 40% progress. Expected: 80%. Behind by 40%.
        // Velocity: 8/40 = 0.2 d/%, remaining: 60% * 0.2 = 12 days.
        // Delay = 12 - 2 = 10 days. On critical path but <= 14 => high.
        mockFindTasksByScheduleId.mockResolvedValue([
          makeTask('t1', 'Critical small delay', {
            startDate: daysAgo(8),
            endDate: daysFromNow(2),
            progressPercentage: 40,
          }),
        ]);
        const result = await service.detectDelays('sch-1');
        expect(result.length).toBe(1);
        expect(result[0].severity).toBe('high');
      });

      it('assigns high severity for non-critical task with > 21 day delay', async () => {
        mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult([]));
        mockFindTasksByScheduleId.mockResolvedValue([
          makeTask('t1', 'Very late non-critical', {
            startDate: daysAgo(30),
            endDate: daysFromNow(30),
            progressPercentage: 0,
          }),
        ]);
        const result = await service.detectDelays('sch-1');
        expect(result.length).toBe(1);
        expect(result[0].severity).toBe('high');
        expect(result[0].isOnCriticalPath).toBe(false);
      });

      it('assigns medium severity for 7-21 day delay on non-critical path', async () => {
        mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult([]));
        // 5 of 10 days, 20% progress. Expected: 50%. Behind by 30%.
        // Velocity: 5/20 = 0.25 d/%, remaining: 80% * 0.25 = 20 days
        // Delay = 20 - 5 = 15 days => medium
        mockFindTasksByScheduleId.mockResolvedValue([
          makeTask('t1', 'Medium delay', {
            startDate: daysAgo(5),
            endDate: daysFromNow(5),
            progressPercentage: 20,
          }),
        ]);
        const result = await service.detectDelays('sch-1');
        expect(result.length).toBe(1);
        expect(result[0].severity).toBe('medium');
      });

      it('assigns low severity for <= 7 day delay on non-critical path', async () => {
        mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult([]));
        // 8 of 10 days, 65% progress. Expected: 80%. Behind by 15%.
        // Velocity: 8/65 = 0.123 d/%, remaining: 35% * 0.123 = 4.3 days
        // Delay = 4.3 - 2 = ~3 days => low
        mockFindTasksByScheduleId.mockResolvedValue([
          makeTask('t1', 'Small delay', {
            startDate: daysAgo(8),
            endDate: daysFromNow(2),
            progressPercentage: 65,
          }),
        ]);
        const result = await service.detectDelays('sch-1');
        expect(result.length).toBe(1);
        expect(result[0].severity).toBe('low');
      });
    });

    it('sorts delayed tasks by severity (critical first)', async () => {
      mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult(['t1']));
      mockFindTasksByScheduleId.mockResolvedValue([
        // t2: not on critical path, small delay => low (listed first in array)
        makeTask('t2', 'Low', {
          startDate: daysAgo(8),
          endDate: daysFromNow(2),
          progressPercentage: 65,
        }),
        // t1: on critical path, large delay => critical
        makeTask('t1', 'Critical', {
          startDate: daysAgo(30),
          endDate: daysFromNow(30),
          progressPercentage: 0,
        }),
      ]);
      const result = await service.detectDelays('sch-1');
      expect(result.length).toBe(2);
      expect(result[0].severity).toBe('critical');
      expect(result[1].severity).toBe('low');
    });
  });

  // =========================================================================
  // generateProposal — heuristic fallback (AI disabled)
  // =========================================================================

  describe('generateProposal (heuristic fallback)', () => {
    beforeEach(() => {
      (config as any).AI_ENABLED = false;
    });

    it('throws when schedule is not found', async () => {
      mockFindScheduleById.mockResolvedValue(null);
      await expect(service.generateProposal('sch-missing')).rejects.toThrow('Schedule sch-missing not found');
    });

    it('generates proposal with no delays when all tasks are on track', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'On track', {
          startDate: daysAgo(5),
          endDate: daysFromNow(15),
          progressPercentage: 30,
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.id).toBe('test-proposal-id');
      expect(proposal.scheduleId).toBe('sch-1');
      expect(proposal.status).toBe('pending');
      expect(proposal.delayedTasks).toEqual([]);
      expect(proposal.proposedChanges).toEqual([]);
      expect(proposal.rationale).toContain('No delays detected');
    });

    it('generates proposed date changes for delayed tasks', async () => {
      const endDate = daysFromNow(10);
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed task', {
          startDate: daysAgo(10),
          endDate: daysFromNow(10),
          progressPercentage: 10,
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.delayedTasks.length).toBe(1);
      expect(proposal.proposedChanges.length).toBeGreaterThanOrEqual(1);
      const change = proposal.proposedChanges[0];
      expect(change.taskId).toBe('t1');
      expect(change.taskName).toBe('Delayed task');
      expect(new Date(change.proposedEndDate).getTime()).toBeGreaterThan(new Date(change.currentEndDate).getTime());
    });

    it('shifts dependent tasks when a predecessor is delayed', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Predecessor', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
        makeTask('t2', 'Dependent', {
          startDate: daysFromNow(6),
          endDate: daysFromNow(16),
          progressPercentage: 0,
          dependencies: [{ dependencyId: 't1', dependencyType: 'FS', lagDays: 0 }],
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      const depChange = proposal.proposedChanges.find(c => c.taskId === 't2');
      expect(depChange).toBeDefined();
      expect(depChange!.reason).toContain('dependency');
    });

    it('a task that is late itself AND linked after a late task has ONE row (the later dates); phases are never moved', async () => {
      // 2026-10-16: the AI inbox showed "Architecture Design" twice with different dates, and the phase rows too
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(60) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('phase', 'Design', { startDate: daysAgo(20), endDate: daysAgo(2), progressPercentage: 0, isSummary: true }),
        makeTask('t1', 'Requirements', { startDate: daysAgo(20), endDate: daysAgo(10), progressPercentage: 0 }),
        makeTask('t2', 'Architecture', {
          startDate: daysAgo(9), endDate: daysAgo(2), progressPercentage: 0,
          dependencies: [{ dependencyId: 't1', dependencyType: 'FS', lagDays: 0 }],
        }),
        // and the task after it still moves (the merged row's finish carries on down the chain)
        makeTask('t3', 'Build', {
          startDate: daysFromNow(1), endDate: daysFromNow(10), progressPercentage: 0,
          dependencies: [{ dependencyId: 't2', dependencyType: 'FS', lagDays: 0 }],
        }),
      ]);
      const proposal = await service.generateProposal('sch-1');
      const ids = proposal.proposedChanges.map(c => c.taskId);
      expect(ids).toContain('t3');
      expect(ids.filter(id => id === 't2')).toHaveLength(1);
      expect(ids).not.toContain('phase');
      const t2 = proposal.proposedChanges.find(c => c.taskId === 't2')!;
      expect(t2.proposedEndDate > t2.currentEndDate).toBe(true);
    });

    it('moves dates in working days: never onto a weekend, dependents keep their working-day length and lag', async () => {
      // Dates below are "N days from today". Run on a Sunday or Monday they made tasks that start or
      // end on a weekend — which plans can't have any more (working days only) — and the test failed
      // on those two days only (2026-10-04). Pin "today" to a Wednesday.
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-10-07T15:00:00Z'));
      try {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Predecessor', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 }),
        makeTask('t2', 'Dependent', {
          startDate: daysFromNow(6), endDate: daysFromNow(16), progressPercentage: 0,
          dependencies: [{ dependencyId: 't1', dependencyType: 'FS', lagDays: 2 }],
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      const t1 = proposal.proposedChanges.find(c => c.taskId === 't1')!;
      const t2 = proposal.proposedChanges.find(c => c.taskId === 't2')!;
      for (const c of [t1, t2]) {
        expect(isWeekend(c.proposedEndDate)).toBe(false);
      }
      expect(isWeekend(t2.proposedStartDate)).toBe(false);
      // The finish moves by exactly the delay, in working days
      expect(workingDaysAfter(utcDay(t1.currentEndDate), utcDay(t1.proposedEndDate), weekdaysOnly)).toBe(proposal.delayedTasks[0].delayDays);
      // Dependent starts 2 working days of lag + 1 after the new finish, same working length
      expect(workingDaysAfter(utcDay(t1.proposedEndDate), utcDay(t2.proposedStartDate), weekdaysOnly)).toBe(3);
      const len = (s: string, e: string) => workingDaysAfter(utcDay(s), utcDay(e), weekdaysOnly);
      expect(len(t2.proposedStartDate, t2.proposedEndDate)).toBe(len(onOrAfterWorking(utcDay(t2.currentStartDate), weekdaysOnly).toISOString(), t2.currentEndDate));
      expect(proposal.estimatedImpact.daysChange).toBe(Math.max(0, wd(daysFromNow(30), t2.proposedEndDate)));
      } finally {
        vi.useRealTimers();
      }
    });

    it('does not shift completed or cancelled dependents', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Predecessor', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
        makeTask('t2', 'Done dependent', {
          status: 'completed',
          startDate: daysFromNow(6),
          endDate: daysFromNow(16),
          dependencies: [{ dependencyId: 't1', dependencyType: 'FS', lagDays: 0 }],
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      const depChange = proposal.proposedChanges.find(c => c.taskId === 't2');
      expect(depChange).toBeUndefined();
    });

    it('does not duplicate dependents already in proposedChanges', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed A', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
        makeTask('t2', 'Delayed B', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
        makeTask('t3', 'Shared dependent', {
          startDate: daysFromNow(6),
          endDate: daysFromNow(16),
          progressPercentage: 0,
          dependencies: [
            { dependencyId: 't1', dependencyType: 'FS', lagDays: 0 },
            { dependencyId: 't2', dependencyType: 'FS', lagDays: 0 },
          ],
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      const t3Changes = proposal.proposedChanges.filter(c => c.taskId === 't3');
      expect(t3Changes.length).toBeLessThanOrEqual(1);
    });

    it('a big plan (1,500 delayed tasks, 1,500 dependents): each change once, quickly', async () => {
      // dependents are looked up from an index built once, not by scanning the plan per delay (2026-10-09)
      const N = 1500;
      const tasks: Task[] = [];
      for (let i = 0; i < N; i++) {
        tasks.push(makeTask(`p${i}`, `Late ${i}`, { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 }));
      }
      for (let i = 0; i < N; i++) {
        // each dependent waits on two late tasks — it must still be proposed once
        tasks.push(makeTask(`d${i}`, `Next ${i}`, {
          startDate: daysFromNow(6), endDate: daysFromNow(16), progressPercentage: 0,
          dependencies: [
            { dependencyId: `p${i}`, dependencyType: 'FS', lagDays: 0 },
            { dependencyId: `p${(i + 1) % N}`, dependencyType: 'FS', lagDays: 0 },
          ],
        }));
      }
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue(tasks);

      const started = Date.now();
      const proposal = await service.generateProposal('sch-1');
      expect(Date.now() - started).toBeLessThan(5000);

      const ids = proposal.proposedChanges.map(c => c.taskId);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.filter(id => id.startsWith('p')).length).toBe(N);
      expect(ids.filter(id => id.startsWith('d')).length).toBe(N);
      // the first delay pulls in d0 and d(N-1) (both wait on p0), in plan order
      expect(ids.slice(0, 3)).toEqual(['p0', 'd0', `d${N - 1}`]);
    });

    it('calculates estimatedImpact with correct daysChange', async () => {
      const originalEnd = daysFromNow(10);
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: originalEnd });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Late task', {
          startDate: daysAgo(10),
          endDate: daysFromNow(10),
          progressPercentage: 0,
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.estimatedImpact.originalEndDate).toBe(new Date(originalEnd).toISOString().split('T')[0]);
      expect(proposal.estimatedImpact.daysChange).toBeGreaterThan(0);
    });

    it('persists proposal to the database', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([]);

      await service.generateProposal('sch-1');
      expect(mockRepoInsert).toHaveBeenCalledWith(
        'test-proposal-id',
        'sch-1',
        expect.any(String),
        'manual',
        expect.any(String),
      );
    });

    it('continues gracefully if DB insert fails', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([]);
      mockRepoInsert.mockRejectedValueOnce(new Error('DB down'));

      const proposal = await service.generateProposal('sch-1');
      expect(proposal).toBeDefined();
      expect(proposal.id).toBe('test-proposal-id');
    });

    it('logs activity when userId is provided and proposedChanges exist', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Late task', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
      ]);

      await service.generateProposal('sch-1', 'user-1');
      expect(mockLogActivity).toHaveBeenCalledWith(
        expect.any(String),
        'user-1',
        'System',
        'auto-reschedule-proposed',
        'proposal',
        undefined,
        expect.stringContaining('Proposal'),
      );
    });

    it('does not log activity when there are no proposed changes', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([]);

      await service.generateProposal('sch-1', 'user-1');
      expect(mockLogActivity).not.toHaveBeenCalled();
    });

    it('passes source parameter to repository insert', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([]);

      await service.generateProposal('sch-1', undefined, 'agent');
      expect(mockRepoInsert).toHaveBeenCalledWith(
        expect.any(String),
        'sch-1',
        expect.any(String),
        'agent',
        expect.any(String),
      );
    });

    it('an agent run that proposes what is already waiting returns that proposal instead of saving a copy (U59)', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([]);
      // the first run saves; a second run on the unchanged plan finds that one waiting
      await service.generateProposal('sch-1', undefined, 'agent', { useAi: false });
      const saved = mockRepoInsert.mock.calls[0][2] as string;
      mockRepoInsert.mockClear();
      mockRepoFindLatestPending.mockResolvedValueOnce({
        id: 'waiting-1', schedule_id: 'sch-1', status: 'pending', source: 'agent', feedback: null, created_at: '2026-10-20 10:00:00',
        proposal_data: saved,
      });
      const p = await service.generateProposal('sch-1', undefined, 'agent', { useAi: false });
      expect(p.id).toBe('waiting-1');
      expect(mockRepoFindLatestPending).toHaveBeenCalledWith('sch-1', 'agent');
      expect(mockRepoInsert).not.toHaveBeenCalled();
    });

    it('an agent run with different changes than the waiting one saves a new proposal', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([]);
      mockRepoFindLatestPending.mockResolvedValueOnce({
        id: 'waiting-1', schedule_id: 'sch-1', status: 'pending', source: 'agent', feedback: null, created_at: '2026-10-20 10:00:00',
        proposal_data: JSON.stringify({ delayedTasks: [], proposedChanges: [{ taskId: 'old' }], rationale: 'r', estimatedImpact: {} }),
      });
      const p = await service.generateProposal('sch-1', undefined, 'agent', { useAi: false });
      expect(p.id).toBe('test-proposal-id');
      expect(mockRepoInsert).toHaveBeenCalled();
    });

    it('a PM asking for a proposal always gets a fresh one (no reuse check)', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([]);
      await service.generateProposal('sch-1', 'user-1');
      expect(mockRepoFindLatestPending).not.toHaveBeenCalled();
      expect(mockRepoInsert).toHaveBeenCalled();
    });

    it('includes critical path impact text when critical path is affected', async () => {
      mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult(['t1']));
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Critical delayed', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.estimatedImpact.criticalPathImpact).toContain('Critical path is affected');
    });

    it('includes non-critical impact text when critical path is not affected', async () => {
      mockCalculateCriticalPath.mockResolvedValue(makeCriticalPathResult([]));
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Non-critical delayed', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.estimatedImpact.criticalPathImpact).toContain('not directly affected');
    });
  });

  // =========================================================================
  // generateProposal — AI-powered
  // =========================================================================

  describe('generateProposal (AI-powered)', () => {
    beforeEach(() => {
      (config as any).AI_ENABLED = true;
      mockIsAvailable.mockReturnValue(true);
    });

    it('uses AI when enabled and delays exist', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed', {
          startDate: daysAgo(10),
          endDate: daysFromNow(5),
          progressPercentage: 0,
        }),
      ]);
      mockComplete.mockResolvedValue({
        data: {
          proposedChanges: [
            {
              taskId: 'T1',
              taskName: 'Delayed',
              proposedStartDate: daysAgo(10),
              proposedEndDate: daysFromNow(15),
              reason: 'AI reason',
            },
          ],
          rationale: 'AI rationale',
          estimatedImpact: {
            proposedEndDate: daysFromNow(15),
            daysChange: 10,
            criticalPathImpact: 'Extended',
          },
        },
      });

      const proposal = await service.generateProposal('sch-1');
      expect(mockComplete).toHaveBeenCalledOnce();
      expect(proposal.rationale).toBe('AI rationale');
      expect(proposal.proposedChanges[0].reason).toBe('AI reason');
      // Worked out from the proposed dates in working days, not taken from the model:
      // the proposed finish (in 15 days) is before the schedule's end (in 30) → no change
      expect(proposal.estimatedImpact.daysChange).toBe(0);
      expect(proposal.estimatedImpact.proposedEndDate).toBe(daysFromNow(30));
    });

    it('falls back to the standard calculation when the AI answer is cut off, and says so (was a 500 with nothing to show)', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 }),
      ]);
      mockComplete.mockRejectedValue(new Error("The AI's JSON reply was cut off at the output limit; not retried."));

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.proposedChanges.length).toBeGreaterThan(0);
      expect(proposal.rationale).toContain('The AI could not finish its answer');
    });

    it('says the AI is unavailable (not cut off) when the budget is used up, and still gives a proposal', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 }),
      ]);
      mockComplete.mockRejectedValue(Object.assign(new Error('budget used'), { code: 'AI_BUDGET_EXCEEDED' }));

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.proposedChanges.length).toBeGreaterThan(0);
      expect(proposal.rationale).toContain("The AI isn't available right now");
    });

    it('accepts an AI answer without task names and takes the name from the plan', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 }),
      ]);
      mockComplete.mockResolvedValue({
        data: {
          proposedChanges: [{ taskId: 'T1', proposedStartDate: daysAgo(10), proposedEndDate: daysFromNow(15), reason: 'Short' }],
          rationale: 'AI rationale',
          estimatedImpact: { proposedEndDate: daysFromNow(15), daysChange: 10, criticalPathImpact: 'Extended' },
        },
      });

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.proposedChanges[0].taskName).toBe('Delayed');
      // room for the model's working-out plus the rows, and little working-out: both were why big plans got no AI answer
      expect(mockComplete.mock.calls[0][0]).toMatchObject({ maxTokens: 16_000, effort: 'low' });
    });

    it('tells the model the project calendar and snaps proposed dates off days off', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', projectId: 'p-1', name: 'Test', endDate: '2026-10-09' });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 }),
      ]);
      mockNonWorking.mockResolvedValue(['2026-10-03', '2026-10-04', '2026-10-12']);
      mockCalendarSpec.mockResolvedValue({ workingDays: [1, 2, 3, 4, 5], holidays: new Set(['2026-10-12']), working: new Set(), company: new Set() });
      mockWorkingDayTest.mockResolvedValue((d: Date) => weekdaysOnly(d) && d.toISOString().slice(0, 10) !== '2026-10-12');
      mockComplete.mockResolvedValue({
        data: {
          proposedChanges: [
            // Saturday → Tuesday: 2 working days (Mon, Tue) from a Saturday start
            { taskId: 'T1', taskName: 'Delayed', proposedStartDate: '2026-10-10', proposedEndDate: '2026-10-13', reason: 'R' },
          ],
          rationale: 'R',
          estimatedImpact: { proposedEndDate: '2026-10-13', daysChange: 4, criticalPathImpact: 'X' },
        },
      });

      const proposal = await service.generateProposal('sch-1');
      const prompt = mockComplete.mock.calls[0][0];
      expect(prompt.systemPrompt).toContain('MUST be a working day');
      expect(prompt.userMessage).toContain('Weekdays that are always off: Sunday, Saturday');
      expect(prompt.userMessage).toContain('2026-10-12'); // the holiday, not the weekend dates
      // Mon 12 Oct is a holiday: the Saturday start moves to Tue 13, and the task keeps
      // its one working day (Tue 13) → finishes Tue 13
      expect(proposal.proposedChanges[0]).toMatchObject({ proposedStartDate: '2026-10-13', proposedEndDate: '2026-10-13' });
      // Fri 9 Oct → Tue 13 Oct is 1 working day later on this calendar
      expect(proposal.estimatedImpact).toMatchObject({ proposedEndDate: '2026-10-13', daysChange: 1 });
    });

    it('snapToWorking: a start on a day off moves to the next working day, working-day length kept', () => {
      // Sat 10 Oct → Tue 13 Oct on Mon–Fri: 2 working days (Mon 12, Tue 13) → Mon 12 – Tue 13
      expect(snapToWorking('2026-10-10', '2026-10-13', weekdaysOnly)).toEqual({ start: '2026-10-12', end: '2026-10-13' });
      // A holiday on Mon 12: 1 working day (Tue 13) → Tue 13 – Tue 13
      const noMon12 = (d: Date) => weekdaysOnly(d) && d.toISOString().slice(0, 10) !== '2026-10-12';
      expect(snapToWorking('2026-10-10', '2026-10-13', noMon12)).toEqual({ start: '2026-10-13', end: '2026-10-13' });
      // A Friday start, Sunday finish → Fri–Fri (the Sunday is off)
      expect(snapToWorking('2026-10-09', '2026-10-11', weekdaysOnly)).toEqual({ start: '2026-10-09', end: '2026-10-09' });
      // Working dates are kept as given
      expect(snapToWorking('2026-10-05', '2026-10-09', weekdaysOnly)).toEqual({ start: '2026-10-05', end: '2026-10-09' });
      // Unparseable dates are left alone
      expect(snapToWorking('soon', '2026-10-09', weekdaysOnly)).toEqual({ start: 'soon', end: '2026-10-09' });
    });

    it('falls back to heuristic when AI is enabled but no delays detected', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'On track', {
          startDate: daysAgo(5),
          endDate: daysFromNow(15),
          progressPercentage: 30,
        }),
      ]);

      const proposal = await service.generateProposal('sch-1');
      expect(mockComplete).not.toHaveBeenCalled();
      expect(proposal.rationale).toContain('No delays detected');
    });

    it('maps AI proposed changes with current dates from task data', async () => {
      const start = daysAgo(10);
      const end = daysFromNow(5);
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed', {
          startDate: start,
          endDate: end,
          progressPercentage: 0,
        }),
      ]);
      mockComplete.mockResolvedValue({
        data: {
          proposedChanges: [
            { taskId: 'T1', taskName: 'Delayed', proposedStartDate: start, proposedEndDate: daysFromNow(15), reason: 'R' },
          ],
          rationale: 'R',
          estimatedImpact: { proposedEndDate: daysFromNow(15), daysChange: 10, criticalPathImpact: 'X' },
        },
      });

      const proposal = await service.generateProposal('sch-1');
      expect(proposal.proposedChanges[0].currentStartDate).toBe(new Date(start).toISOString().split('T')[0]);
      expect(proposal.proposedChanges[0].currentEndDate).toBe(new Date(end).toISOString().split('T')[0]);
    });

    it('sends the AI only what can move (late tasks, their followers, and the dates they wait for), under short refs', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(60) });
      const after = (id: string) => [{ dependencyId: id, dependencyType: 'FS', lagDays: 0 }];
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('done-before', 'Finished groundwork', { startDate: daysAgo(30), endDate: daysAgo(11), progressPercentage: 100, status: 'completed' }),
        makeTask('late', 'Late build', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0, dependencies: after('done-before') }),
        makeTask('follower', 'Test the build', { startDate: daysFromNow(6), endDate: daysFromNow(10), dependencies: after('late') }),
        makeTask('follower-2', 'Go live', { startDate: daysFromNow(11), endDate: daysFromNow(12), dependencies: after('follower') }),
        makeTask('unrelated', 'Unrelated future work', { startDate: daysFromNow(20), endDate: daysFromNow(25) }),
        makeTask('phase', 'Late phase', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0, isSummary: true }),
      ]);
      mockComplete.mockResolvedValue({
        data: {
          proposedChanges: [
            { taskId: 'T1', proposedStartDate: daysAgo(10), proposedEndDate: daysFromNow(15), reason: 'late' },
            { taskId: 'T3', proposedStartDate: daysFromNow(22), proposedEndDate: daysFromNow(23), reason: 'follows' },
            // a fixed task, and a real task id instead of its ref: neither is a task the AI was given to move
            { taskId: 'F1', proposedStartDate: daysFromNow(1), proposedEndDate: daysFromNow(2), reason: 'no' },
            { taskId: 'unrelated', proposedStartDate: daysFromNow(1), proposedEndDate: daysFromNow(2), reason: 'no' },
          ],
          rationale: 'R',
          estimatedImpact: { proposedEndDate: daysFromNow(23), daysChange: 0, criticalPathImpact: 'X' },
        },
      });

      const proposal = await service.generateProposal('sch-1');
      const message: string = mockComplete.mock.calls[0][0].userMessage;
      expect(message).toContain('Late build');
      expect(message).toContain('Test the build');
      expect(message).toContain('Go live');
      // not late and not after a late task; a phase rolls up from its tasks
      expect(message).not.toContain('Unrelated future work');
      expect(message).not.toContain('Late phase');
      // the finished task the late one waits for is there as dates only, and no long task id is sent
      expect(message).toContain('"ref":"F1"');
      expect(message).not.toContain('Finished groundwork');
      expect(message).not.toContain('follower-2');
      // refs come back as the plan's own task ids, names from the plan
      expect(proposal.proposedChanges.map(c => [c.taskId, c.taskName])).toEqual([['late', 'Late build'], ['follower-2', 'Go live']]);
    });


    it('an AI answer whose rows all name tasks it was not given falls back to the standard calculation', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(30) });
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('t1', 'Delayed', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 }),
      ]);
      mockComplete.mockResolvedValue({
        data: {
          proposedChanges: [
            { taskId: 'unknown-id', taskName: 'Ghost', proposedStartDate: '2026-01-01', proposedEndDate: '2026-01-15', reason: 'R' },
          ],
          rationale: 'R',
          estimatedImpact: { proposedEndDate: daysFromNow(15), daysChange: 10, criticalPathImpact: 'X' },
        },
      });

      const proposal = await service.generateProposal('sch-1');
      // "no changes" while a task is late would mislead: the PM gets the standard calculation, and is told
      expect(proposal.proposedChanges.map(c => c.taskId)).toEqual(['t1']);
      expect(proposal.rationale).toContain('The AI could not finish its answer');
    });

    it('walks links once: a task reached twice gets one ref, a loop ends, a finished task stops the walk, a late phase passes it on', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(60) });
      const after = (...ids: string[]) => ids.map(id => ({ dependencyId: id, dependencyType: 'FS', lagDays: 0 }));
      const late = { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 };
      const later = { startDate: daysFromNow(6), endDate: daysFromNow(10) };
      mockFindTasksByScheduleId.mockResolvedValue([
        makeTask('a', 'Late A', { ...late, dependencies: after('loop') }),
        makeTask('b', 'Late B', late),
        makeTask('both', 'After A and B', { ...later, dependencies: after('a', 'b') }),
        makeTask('loop', 'Loops back to A', { ...later, dependencies: after('both') }),
        makeTask('done', 'Done in the middle', { ...later, status: 'completed', progressPercentage: 100, dependencies: after('a') }),
        makeTask('past-done', 'After the done one', { ...later, dependencies: after('done') }),
        makeTask('phase', 'Late phase', { ...late, isSummary: true }),
        makeTask('after-phase', 'After the phase', { ...later, dependencies: after('phase') }),
      ]);
      mockComplete.mockResolvedValue({ data: { proposedChanges: [], rationale: 'R', estimatedImpact: { proposedEndDate: daysFromNow(60), daysChange: 0, criticalPathImpact: 'X' } } });

      await service.generateProposal('sch-1');
      const message: string = mockComplete.mock.calls[0][0].userMessage;
      const names = (list: string) => [...list.matchAll(/"name":"([^"]+)"/g)].map(m => m[1]).sort();
      const movable = message.slice(message.indexOf('Tasks that may move'), message.indexOf('Fixed tasks'));
      expect(names(movable)).toEqual(['After A and B', 'After the phase', 'Late A', 'Late B', 'Loops back to A']);
      // the finished task and what only waits for it stay out; the phase is a fixed date for the task after it
      expect(message).not.toContain('Done in the middle');
      expect(message).not.toContain('After the done one');
      expect(message).not.toContain('Late phase');
      expect(message.slice(message.indexOf('Fixed tasks'))).toContain('"ref":"F1"');
    });

    it('more tasks to move than the AI can answer in time: the AI is not asked and the note says why', async () => {
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', name: 'Test', endDate: daysFromNow(60) });
      // one late task and a chain behind it; a finished task and a phase do not count
      const plan = (toMove: number) => [
        makeTask('late', 'Late', { startDate: daysAgo(10), endDate: daysFromNow(5), progressPercentage: 0 }),
        ...Array.from({ length: toMove - 1 }, (_, i) => makeTask(`f${i}`, `Follower ${i}`, {
          startDate: daysFromNow(6), endDate: daysFromNow(10),
          dependencies: [{ dependencyId: i === 0 ? 'late' : `f${i - 1}`, dependencyType: 'FS', lagDays: 0 }],
        })),
        makeTask('done', 'Done', { startDate: daysFromNow(6), endDate: daysFromNow(10), status: 'completed', progressPercentage: 100, dependencies: [{ dependencyId: 'late', dependencyType: 'FS', lagDays: 0 }] }),
        makeTask('phase', 'Phase', { startDate: daysFromNow(6), endDate: daysFromNow(10), isSummary: true, dependencies: [{ dependencyId: 'late', dependencyType: 'FS', lagDays: 0 }] }),
      ];
      mockComplete.mockResolvedValue({ data: { proposedChanges: [], rationale: 'From the AI', estimatedImpact: { proposedEndDate: daysFromNow(60), daysChange: 0, criticalPathImpact: 'X' } } });

      mockFindTasksByScheduleId.mockResolvedValue(plan(AI_MAX_TASKS_TO_MOVE));
      const atLimit = await service.generateProposal('sch-1');
      expect(mockComplete).toHaveBeenCalledTimes(1);
      expect(atLimit.rationale).toBe('From the AI');

      mockComplete.mockClear();
      mockFindTasksByScheduleId.mockResolvedValue(plan(AI_MAX_TASKS_TO_MOVE + 1));
      const over = await service.generateProposal('sch-1');
      expect(mockComplete).not.toHaveBeenCalled();
      expect(over.rationale.startsWith('This plan has more than 200 tasks to move, which is too many for the AI to work through in one go, so this is the standard calculation. ')).toBe(true);
      expect(over.proposedChanges.length).toBeGreaterThan(0);
      // one note, and the proposal is complete
      expect(over.rationale.split('standard calculation').length).toBe(2);
      expect(over.estimatedImpact.originalEndDate).toBeDefined();
    });
  });

  // =========================================================================
  // acceptProposal
  // =========================================================================

  describe('acceptProposal', () => {
    // the plan exists (an accept with no plan is refused — no History entry could be made)
    beforeEach(() => { mockFindScheduleById.mockResolvedValue({ id: 'sch-1', projectId: 'p-1' }); });

    it('returns false when proposal is not found', async () => {
      mockRepoFindById.mockResolvedValue(null);
      const result = await service.acceptProposal('nonexistent');
      expect(result).toBe(false);
    });

    describe('only the ticked changes (taskIds)', () => {
      const twoChanges = () => makeProposalRow({
        proposal_data: JSON.stringify({
          delayedTasks: [],
          proposedChanges: [
            { taskId: 't1', taskName: 'Task 1', currentStartDate: '2026-01-01', currentEndDate: '2026-01-10', proposedStartDate: '2026-01-01', proposedEndDate: '2026-01-15', reason: 'Delayed' },
            { taskId: 't2', taskName: 'Task 2', currentStartDate: '2026-01-11', currentEndDate: '2026-01-20', proposedStartDate: '2026-01-16', proposedEndDate: '2026-01-25', reason: 'Follows t1' },
          ],
          rationale: 'r',
          estimatedImpact: { originalEndDate: '2026-01-20', proposedEndDate: '2026-01-25', daysChange: 5, criticalPathImpact: 'None' },
        }),
      });

      it('saves only the ticked change and leaves the other task alone', async () => {
        mockRepoFindById.mockResolvedValue(twoChanges());
        mockFindTasksByIds.mockResolvedValue([{ id: 't2', startDate: '2026-01-11', endDate: '2026-01-20' }]);
        expect(await service.acceptProposal('prop-1', ['t2'])).toBe(true);
        expect(mockUpdateTask).toHaveBeenCalledTimes(1);
        expect(mockUpdateTask).toHaveBeenCalledWith('t2', { startDate: '2026-01-16', endDate: '2026-01-25' });
        expect(mockRecompute).toHaveBeenCalledWith('sch-1', { onlyFrom: ['t2'], reason: 'ai_reschedule' });
      });

      it('changes nothing when no change is ticked', async () => {
        mockRepoFindById.mockResolvedValue(twoChanges());
        await expect(service.acceptProposal('prop-1', [])).rejects.toThrow('No change was ticked');
        expect(mockUpdateTask).not.toHaveBeenCalled();
        expect(mockRepoUpdateStatus).not.toHaveBeenCalled();
      });

      it('ignores ids that are not in the proposal', async () => {
        mockRepoFindById.mockResolvedValue(twoChanges());
        await expect(service.acceptProposal('prop-1', ['t9'])).rejects.toThrow('No change was ticked');
      });
    });

    it('returns false when proposal is not pending', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow({ status: 'accepted' }));
      const result = await service.acceptProposal('prop-1');
      expect(result).toBe(false);
    });

    it('applies proposed changes and updates task dates', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      const result = await service.acceptProposal('prop-1');

      expect(result).toBe(true);
      expect(mockUpdateTask).toHaveBeenCalledWith('t1', {
        startDate: '2026-01-01',
        endDate: '2026-01-15',
      });
    });

    it('re-flows successors of the moved tasks in working days, and Undo covers them', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', projectId: 'p-1' });
      mockFindTasksByIds.mockResolvedValue([{ id: 't1', startDate: '2026-01-01', endDate: '2026-01-10' }]);
      mockRecompute.mockResolvedValue({ deltas: [
        { taskId: 't1', oldStart: '2026-01-01', oldEnd: '2026-01-10', newStart: '2026-01-01', newEnd: '2026-01-15' },
        { taskId: 't9', oldStart: '2026-01-12', oldEnd: '2026-01-13', newStart: '2026-01-16', newEnd: '2026-01-19' },
      ] });

      await service.acceptProposal('prop-1');

      expect(mockRecompute).toHaveBeenCalledWith('sch-1', { onlyFrom: ['t1'], reason: 'ai_reschedule' });
      const undo = mockHistoryRecord.mock.calls[0][0].undo.moved;
      expect(undo).toEqual([
        { taskId: 't1', startDate: '2026-01-01', endDate: '2026-01-10' },
        { taskId: 't9', startDate: '2026-01-12', endDate: '2026-01-13' },
      ]);
    });

    it('still accepts when the successor re-flow fails', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      mockRecompute.mockRejectedValue(new Error('db down'));
      expect(await service.acceptProposal('prop-1')).toBe(true);
      expect(mockRepoUpdateStatus).toHaveBeenCalledWith('prop-1', 'accepted');
    });

    it('logs activity for each proposed change', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      await service.acceptProposal('prop-1');

      expect(mockLogActivities).toHaveBeenCalledWith([{
        taskId: 't1',
        userId: '1',
        userName: 'System',
        action: 'auto-rescheduled',
        field: 'dates',
        oldValue: '2026-01-01 - 2026-01-10',
        newValue: '2026-01-01 - 2026-01-15',
      }]);
      expect(mockLogActivity).not.toHaveBeenCalled();
    });

    it('appends audit ledger entry for each change', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      await service.acceptProposal('prop-1');

      expect(mockAuditAppend).toHaveBeenCalledWith(
        expect.objectContaining({
          actorId: 'system',
          action: 'schedule.auto_reschedule',
          entityType: 'task',
          entityId: 't1',
        }),
      );
    });

    it('updates proposal status to accepted in DB', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      await service.acceptProposal('prop-1');
      expect(mockRepoUpdateStatus).toHaveBeenCalledWith('prop-1', 'accepted');
    });

    it('continues gracefully if DB status update fails', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      mockRepoUpdateStatus.mockRejectedValueOnce(new Error('DB error'));
      const result = await service.acceptProposal('prop-1');
      expect(result).toBe(true);
    });

    it('applies all changes for multi-task proposals', async () => {
      const row = makeProposalRow({
        proposal_data: JSON.stringify({
          delayedTasks: [],
          proposedChanges: [
            { taskId: 't1', taskName: 'T1', currentStartDate: '2026-01-01', currentEndDate: '2026-01-10', proposedStartDate: '2026-01-01', proposedEndDate: '2026-01-15', reason: 'R1' },
            { taskId: 't2', taskName: 'T2', currentStartDate: '2026-01-11', currentEndDate: '2026-01-20', proposedStartDate: '2026-01-16', proposedEndDate: '2026-01-25', reason: 'R2' },
          ],
          rationale: 'Multi',
          estimatedImpact: { originalEndDate: '2026-01-20', proposedEndDate: '2026-01-25', daysChange: 5, criticalPathImpact: 'N' },
        }),
      });
      mockRepoFindById.mockResolvedValue(row);

      await service.acceptProposal('prop-1');
      expect(mockUpdateTask).toHaveBeenCalledTimes(2);
      expect(mockLogActivities).toHaveBeenCalledTimes(1);
      expect(mockLogActivities.mock.calls[0][0].map((r: any) => [r.taskId, r.oldValue, r.newValue])).toEqual([
        ['t1', '2026-01-01 - 2026-01-10', '2026-01-01 - 2026-01-15'],
        ['t2', '2026-01-11 - 2026-01-20', '2026-01-16 - 2026-01-25'],
      ]);
    });

    function bigProposal(n: number) {
      const proposedChanges = Array.from({ length: n }, (_, i) => ({
        taskId: `t${i}`, taskName: `T${i}`,
        currentStartDate: '2026-01-01', currentEndDate: '2026-01-10',
        proposedStartDate: '2026-01-05', proposedEndDate: '2026-01-14', reason: 'R',
      }));
      return makeProposalRow({ proposal_data: JSON.stringify({
        delayedTasks: [], proposedChanges, rationale: 'Many',
        estimatedImpact: { originalEndDate: '2026-01-10', proposedEndDate: '2026-01-14', daysChange: 4, criticalPathImpact: 'N' },
      }) });
    }

    it('reads the current dates once and writes the activity lines once, however many tasks move', async () => {
      for (const n of [1, 10, 60]) {
        vi.clearAllMocks();
        mockUpdateTask.mockImplementation(async (id: string) => ({ id }));
        mockRepoFindById.mockResolvedValue(bigProposal(n));
        mockFindScheduleById.mockResolvedValue({ id: 'sch-1', projectId: 'p-1' });
        // returned out of order on purpose: Undo's list keeps the proposal's order
        mockFindTasksByIds.mockResolvedValue(Array.from({ length: n }, (_, i) => ({
          id: `t${n - 1 - i}`, startDate: '2026-01-01', endDate: '2026-01-10',
        })));

        expect(await service.acceptProposal('prop-1')).toBe(true);

        expect(mockFindTasksByIds).toHaveBeenCalledTimes(1);
        expect(mockFindTasksByIds).toHaveBeenCalledWith(Array.from({ length: n }, (_, i) => `t${i}`));
        expect(mockFindTaskById).not.toHaveBeenCalled();
        expect(mockLogActivities).toHaveBeenCalledTimes(1);
        expect(mockLogActivities.mock.calls[0][0]).toHaveLength(n);
        // kept per task: the save (rollup, task.update audit, change event) and the reschedule audit line
        expect(mockUpdateTask).toHaveBeenCalledTimes(n);
        expect(mockAuditAppend).toHaveBeenCalledTimes(n);
        const undo = mockHistoryRecord.mock.calls[0][0].undo.moved;
        expect(undo.map((u: any) => u.taskId)).toEqual(Array.from({ length: n }, (_, i) => `t${i}`));
      }
    });

    it('a task deleted since the proposal: nothing is changed and the PM is told (audit 2026-10-09 M6)', async () => {
      mockRepoFindById.mockResolvedValue(bigProposal(4));
      mockFindTasksByIds.mockResolvedValue(['t0', 't1', 't3'].map(id => ({ id, startDate: '2026-01-01', endDate: '2026-01-10' })));

      await expect(service.acceptProposal('prop-1')).rejects.toBeInstanceOf(StaleProposalError);

      expect(mockUpdateTask).not.toHaveBeenCalled();
      expect(mockHistoryRecord).not.toHaveBeenCalled();
      expect(mockRepoUpdateStatus).not.toHaveBeenCalled();
    });

    it('a save that fails part-way: what was saved is logged AND recorded in History, so it can be undone', async () => {
      mockRepoFindById.mockResolvedValue(bigProposal(3));
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', projectId: 'p-1' });
      mockUpdateTask.mockImplementation(async (id: string) => { if (id === 't1') throw new Error('save failed'); return { id }; });

      await expect(service.acceptProposal('prop-1')).rejects.toThrow('save failed');

      expect(mockLogActivities.mock.calls.flatMap(c => c[0]).map((r: any) => r.taskId)).toEqual(['t0']);
      expect(mockHistoryRecord).toHaveBeenCalledTimes(1);
      expect(mockHistoryRecord.mock.calls[0][0].undo.moved.map((m: any) => m.taskId)).toEqual(['t0']);
      expect(mockRepoUpdateStatus).not.toHaveBeenCalled();
    });

    it('a task deleted while the proposal is applied, after others were saved: says some changes were saved (review 2026-10-10)', async () => {
      mockRepoFindById.mockResolvedValue(bigProposal(3));
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', projectId: 'p-1' });
      mockUpdateTask.mockImplementation(async (id: string) => (id === 't1' ? null : { id }));
      const err = await service.acceptProposal('prop-1').catch(e => e);
      expect(err).toBeInstanceOf(StaleProposalError);
      expect(err.message).toContain('Some changes were saved and can be undone in History');
      expect(mockHistoryRecord.mock.calls[0][0].undo.moved.map((m: any) => m.taskId)).toEqual(['t0']);
    });

    it('a History write that fails after a part-way stop does not hide the real error', async () => {
      mockRepoFindById.mockResolvedValue(bigProposal(3));
      mockFindScheduleById.mockResolvedValue({ id: 'sch-1', projectId: 'p-1' });
      mockUpdateTask.mockImplementation(async (id: string) => { if (id === 't1') throw new Error('save failed'); return { id }; });
      mockHistoryRecord.mockRejectedValueOnce(new Error('history down'));
      await expect(service.acceptProposal('prop-1')).rejects.toThrow('save failed');
    });

    it('the plan is gone: refused before anything is saved (no History entry could be made)', async () => {
      mockRepoFindById.mockResolvedValue(bigProposal(2));
      mockFindScheduleById.mockResolvedValue(null);
      await expect(service.acceptProposal('prop-1')).rejects.toThrow('no longer exists');
      expect(mockUpdateTask).not.toHaveBeenCalled();
    });

    it('a failed read of the current dates changes nothing', async () => {
      mockRepoFindById.mockResolvedValue(bigProposal(2));
      mockFindTasksByIds.mockRejectedValue(new Error('db down'));
      await expect(service.acceptProposal('prop-1')).rejects.toThrow('db down');
      expect(mockUpdateTask).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // rejectProposal
  // =========================================================================

  describe('rejectProposal', () => {
    it('returns false when proposal is not found', async () => {
      mockRepoFindById.mockResolvedValue(null);
      const result = await service.rejectProposal('nonexistent');
      expect(result).toBe(false);
    });

    it('returns false when proposal is not pending', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow({ status: 'accepted' }));
      const result = await service.rejectProposal('prop-1');
      expect(result).toBe(false);
    });

    it('updates status to rejected in DB', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      const result = await service.rejectProposal('prop-1');
      expect(result).toBe(true);
      expect(mockRepoUpdateStatus).toHaveBeenCalledWith('prop-1', 'rejected', undefined);
    });

    it('stores feedback when provided', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      const result = await service.rejectProposal('prop-1', 'Not appropriate');
      expect(result).toBe(true);
      expect(mockRepoUpdateStatus).toHaveBeenCalledWith('prop-1', 'rejected', 'Not appropriate');
    });

    it('continues gracefully if DB update fails', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      mockRepoUpdateStatus.mockRejectedValueOnce(new Error('DB error'));
      const result = await service.rejectProposal('prop-1');
      expect(result).toBe(true);
    });
  });

  // =========================================================================
  // modifyProposal
  // =========================================================================

  describe('modifyProposal', () => {
    const modifications = [
      {
        taskId: 't1',
        taskName: 'Task 1',
        currentStartDate: '2026-01-01',
        currentEndDate: '2026-01-10',
        proposedStartDate: '2026-01-01',
        proposedEndDate: '2026-01-20',
        reason: 'Modified by user',
      },
    ];

    it('returns false when proposal is not found', async () => {
      mockRepoFindById.mockResolvedValue(null);
      const result = await service.modifyProposal('nonexistent', modifications);
      expect(result).toBe(false);
    });

    it('returns false when proposal is not pending', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow({ status: 'rejected' }));
      const result = await service.modifyProposal('prop-1', modifications);
      expect(result).toBe(false);
    });

    it('updates proposal data and sets status to modified', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      const result = await service.modifyProposal('prop-1', modifications);
      expect(result).toBe(true);
      expect(mockRepoUpdateProposalData).toHaveBeenCalledWith(
        'prop-1',
        'modified',
        expect.any(String),
      );
      const storedData = JSON.parse(mockRepoUpdateProposalData.mock.calls[0][2]);
      expect(storedData.proposedChanges).toEqual(modifications);
    });

    it('preserves original rationale and estimatedImpact in stored data', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      await service.modifyProposal('prop-1', modifications);
      const storedData = JSON.parse(mockRepoUpdateProposalData.mock.calls[0][2]);
      expect(storedData.rationale).toBe('Test rationale');
      expect(storedData.estimatedImpact).toBeDefined();
    });

    it('continues gracefully if DB update fails', async () => {
      mockRepoFindById.mockResolvedValue(makeProposalRow());
      mockRepoUpdateProposalData.mockRejectedValueOnce(new Error('DB error'));
      const result = await service.modifyProposal('prop-1', modifications);
      expect(result).toBe(true);
    });
  });

  // =========================================================================
  // getProposals
  // =========================================================================

  describe('getProposals', () => {
    it('returns proposals for a schedule', async () => {
      mockRepoFindBySchedule.mockResolvedValue([makeProposalRow()]);
      const proposals = await service.getProposals('sch-1');
      expect(proposals.length).toBe(1);
      expect(proposals[0].id).toBe('prop-1');
      expect(proposals[0].scheduleId).toBe('sch-1');
      expect(proposals[0].status).toBe('pending');
    });

    it('returns empty array when DB read fails', async () => {
      mockRepoFindBySchedule.mockRejectedValue(new Error('DB error'));
      const proposals = await service.getProposals('sch-1');
      expect(proposals).toEqual([]);
    });

    it('handles malformed proposal_data JSON gracefully', async () => {
      mockRepoFindBySchedule.mockResolvedValue([
        makeProposalRow({ proposal_data: 'not valid json' }),
      ]);
      const proposals = await service.getProposals('sch-1');
      expect(proposals.length).toBe(1);
      expect(proposals[0].rationale).toBe('Parse error');
      expect(proposals[0].delayedTasks).toEqual([]);
      expect(proposals[0].proposedChanges).toEqual([]);
    });

    it('returns empty array when no proposals exist', async () => {
      mockRepoFindBySchedule.mockResolvedValue([]);
      const proposals = await service.getProposals('sch-1');
      expect(proposals).toEqual([]);
    });
  });

  // =========================================================================
  // rowToProposal edge cases (tested via getProposals)
  // =========================================================================

  describe('rowToProposal edge cases', () => {
    it('sets defaults for missing fields in proposal_data', async () => {
      mockRepoFindBySchedule.mockResolvedValue([
        makeProposalRow({ proposal_data: JSON.stringify({}) }),
      ]);
      const proposals = await service.getProposals('sch-1');
      expect(proposals[0].delayedTasks).toEqual([]);
      expect(proposals[0].proposedChanges).toEqual([]);
      expect(proposals[0].rationale).toBe('');
      expect(proposals[0].estimatedImpact).toEqual({
        originalEndDate: '',
        proposedEndDate: '',
        daysChange: 0,
        criticalPathImpact: '',
      });
    });

    it('maps feedback from row to proposal', async () => {
      mockRepoFindBySchedule.mockResolvedValue([
        makeProposalRow({ feedback: 'User feedback here' }),
      ]);
      const proposals = await service.getProposals('sch-1');
      expect(proposals[0].feedback).toBe('User feedback here');
    });

    it('sets feedback to undefined when null in row', async () => {
      mockRepoFindBySchedule.mockResolvedValue([
        makeProposalRow({ feedback: null }),
      ]);
      const proposals = await service.getProposals('sch-1');
      expect(proposals[0].feedback).toBeUndefined();
    });

    it('handles multiple proposals in sequence', async () => {
      mockRepoFindBySchedule.mockResolvedValue([
        makeProposalRow({ id: 'prop-1', status: 'accepted' }),
        makeProposalRow({ id: 'prop-2', status: 'pending' }),
        makeProposalRow({ id: 'prop-3', status: 'rejected', feedback: 'Rejected' }),
      ]);
      const proposals = await service.getProposals('sch-1');
      expect(proposals.length).toBe(3);
      expect(proposals[0].status).toBe('accepted');
      expect(proposals[1].status).toBe('pending');
      expect(proposals[2].status).toBe('rejected');
      expect(proposals[2].feedback).toBe('Rejected');
    });
  });
});
