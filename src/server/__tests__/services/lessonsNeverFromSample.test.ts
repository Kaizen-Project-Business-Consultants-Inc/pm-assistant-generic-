import { describe, it, expect, vi, beforeEach } from 'vitest';

/** Advice never comes from the sample project: Suggested Mitigations and the similar-lessons search (2026-12-11). */
const search = vi.fn();
let ragOn = true;

vi.mock('../../database/connection', () => ({ databaseService: { query: vi.fn().mockResolvedValue([]) } }));
vi.mock('../../services/claudeService', () => ({
  claudeService: { isAvailable: () => false },
  PromptTemplate: class { constructor(public template: string, public version: string) {} render() { return this.template; } },
}));
vi.mock('../../services/ProjectService', () => ({ projectService: { findAll: vi.fn().mockResolvedValue([]) } }));
vi.mock('../../services/ScheduleService', () => ({ scheduleService: { findByProjectId: vi.fn().mockResolvedValue([]), findTasksByScheduleId: vi.fn().mockResolvedValue([]) } }));
vi.mock('../../services/RagService', () => ({
  ragService: { isAvailable: () => ragOn, indexLesson: vi.fn().mockResolvedValue(undefined), search: (...a: unknown[]) => search(...a) },
}));
vi.mock('../../config', () => ({ config: { AI_ENABLED: false } }));

import { LessonsLearnedService } from '../../services/LessonsLearnedService';
import { databaseService } from '../../database/connection';

const mockQuery = databaseService.query as ReturnType<typeof vi.fn>;
const doc = (id: string, projectId: string) => ({ document: { id, projectId, projectName: projectId, projectType: 'it', category: 'schedule', title: id, description: id, recommendation: 'r' } });

describe('lessons used as advice never come from the sample project', () => {
  let service: LessonsLearnedService;
  beforeEach(() => { service = new LessonsLearnedService(); vi.clearAllMocks(); mockQuery.mockResolvedValue([]); ragOn = true; });

  it('the similar-lessons search drops the sample project\'s lessons and keeps the rest', async () => {
    search.mockResolvedValue([doc('own-1', 'p-1'), doc('sample-1', 'demo-sample-webapp'), { document: null }, doc('own-2', 'p-2')]);
    mockQuery.mockResolvedValueOnce([{ id: 'demo-sample-webapp' }]);
    const found = await service.findSimilarLessons('late vendor', 10);
    expect(found.map(l => l.id)).toEqual(['own-1', 'own-2']);
    expect(mockQuery).toHaveBeenCalledWith('SELECT id FROM projects WHERE is_demo = 1');
  });

  it('keeps everything when the company has no sample project, and asks nothing when the search finds nothing', async () => {
    search.mockResolvedValue([doc('own-1', 'p-1')]);
    expect((await service.findSimilarLessons('x')).map(l => l.id)).toEqual(['own-1']);
    search.mockResolvedValue([]);
    mockQuery.mockClear();
    expect(await service.findSimilarLessons('x')).toEqual([]);
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it('Suggested Mitigations without the search reads approved lessons that are not the sample\'s', async () => {
    ragOn = false;
    await service.suggestMitigations('vendor may be late', 'it');
    const sql = String(mockQuery.mock.calls[0][0]);
    expect(sql).toContain('FROM lessons_learned WHERE status = ?');
    expect(sql).toContain('NOT EXISTS (SELECT 1 FROM projects p WHERE p.id = lessons_learned.project_id AND p.is_demo = 1)');
    expect(mockQuery.mock.calls[0][1]).toEqual(['approved']);
  });
});
