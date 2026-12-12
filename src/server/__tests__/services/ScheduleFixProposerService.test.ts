import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../config', () => ({ config: { AI_ENABLED: false } }));

vi.mock('../../services/ProjectService', () => ({
  projectService: { findById: vi.fn().mockResolvedValue({ id: 'p1', projectType: 'it', methodology: 'waterfall' }) },
}));
vi.mock('../../services/SprintService', () => ({
  sprintService: { getByProject: vi.fn().mockResolvedValue([]) },
}));

vi.mock('../../services/ScheduleService', () => ({
  scheduleService: {
    findById: vi.fn().mockResolvedValue({ id: 's1', projectId: 'p1', startDate: '2026-10-01', endDate: '2026-12-31' }),
    findTasksByScheduleId: vi.fn(),
    addDependency: vi.fn().mockResolvedValue(undefined),
    removeDependency: vi.fn().mockResolvedValue(true),
    updateTask: vi.fn().mockResolvedValue({ id: 't' }),
    createTask: vi.fn().mockResolvedValue({ id: 'phase-new' }),
    deleteTask: vi.fn().mockResolvedValue(true),
    // Mon-Fri; a test can set a project calendar with holidays
    workingDayTest: vi.fn(async () => (d: Date) => d.getUTCDay() !== 0 && d.getUTCDay() !== 6),
  },
}));

vi.mock('../../services/BaselineService', () => ({
  baselineService: {
    create: vi.fn().mockResolvedValue({ id: 'baseline-1' }),
    delete: vi.fn().mockResolvedValue(true),
    findById: vi.fn().mockResolvedValue({
      id: 'baseline-1',
      tasks: [
        { taskId: 'b', startDate: '2026-10-05', endDate: '2026-10-09' },
        { taskId: 'x', startDate: '2026-10-10', endDate: '2026-10-12' },
      ],
    }),
  },
}));

vi.mock('../../database/TaskRepository', () => ({
  taskRepository: {
    updateDates: vi.fn().mockResolvedValue(undefined),
    updateDatesMany: vi.fn().mockResolvedValue(undefined),
  },
}));

vi.mock('../../services/ScheduleRecomputeService', () => ({
  scheduleRecomputeService: {
    recompute: vi.fn().mockResolvedValue({
      deltas: [{ taskId: 'b', name: 'Build', oldStart: '2026-10-05', oldEnd: '2026-10-09', newStart: '2026-10-10', newEnd: '2026-10-14', movedDays: 5 }],
      tasksMoved: 1, leafCount: 4, projectEndBefore: '2026-10-16', projectEndAfter: '2026-10-21', projectEndShiftDays: 5,
    }),
  },
}));

vi.mock('../../services/ScheduleReviewService', () => ({
  scheduleReviewService: {
    latest: vi.fn().mockResolvedValue({ id: 'rev-0', score: 19 }),
    run: vi.fn().mockResolvedValue({ id: 'rev-1', score: 63 }),
  },
  ScheduleReviewNotFoundError: class extends Error {},
}));

vi.mock('../../services/claudeService', () => ({
  claudeService: { isAvailable: vi.fn(() => false), completeWithJsonSchema: vi.fn() },
}));

const recordFeedback = vi.fn();
vi.mock('../../services/aiLearningService', () => ({
  AILearningServiceV2: class { recordFeedback = recordFeedback; },
}));

vi.mock('../../services/AuditLedgerService', () => ({
  auditLedgerService: { append: vi.fn().mockResolvedValue({}) },
}));

vi.mock('../../database/ScheduleFixProposalRepository', () => ({
  scheduleFixProposalRepository: {
    findById: vi.fn(),
    findLatest: vi.fn(),
    insert: vi.fn(),
    supersedePending: vi.fn().mockResolvedValue(undefined),
    markApplied: vi.fn().mockResolvedValue(undefined),
    claimStatus: vi.fn().mockResolvedValue(true),
    setStatus: vi.fn().mockResolvedValue(undefined),
  },
}));

const PROPOSAL = {
  id: 'prop-1', scheduleId: 's1', projectId: 'p1', status: 'pending', source: 'rules',
  reviewId: 'rev-0', rulesVersion: '1.0', createdBy: 'u1', createdAt: '', appliedAt: null,
  appliedData: null, baselineId: null,
  proposalData: {
    fixes: [
      { id: 'd1', type: 'add_dependency', confidence: 0.55, reason: 'seq', defaultChecked: false, taskId: 'b', dependsOnTaskId: 'a', dependencyType: 'FS', lagDays: 0 },
      { id: 'm1', type: 'set_milestone', confidence: 0.9, reason: 'ms', defaultChecked: true, taskId: 'g1' },
      { id: 'p1', type: 'set_parent', confidence: 0.5, reason: 'grp', defaultChecked: false, taskId: 'x', newParentName: 'Phase 1' },
    ],
  },
};

const TASKS = [
  { id: 'a', name: 'Design', isMilestone: false, parentTaskId: undefined, dependencies: [] },
  { id: 'b', name: 'Build', isMilestone: false, parentTaskId: undefined, dependencies: [] },
  { id: 'g1', name: 'Gate 1', isMilestone: false, parentTaskId: undefined, startDate: '2026-10-19', endDate: '2026-10-25', estimatedDays: 4, dependencies: [] },
  { id: 'x', name: 'T1 Task', isMilestone: false, parentTaskId: undefined, dependencies: [] },
];

/** The reversal steps of an Apply's log: it also ends with a note of which fixes were made (for Undo selected), which undo skips */
const reversalSteps = (log: any[]) => log.filter(a => a.op !== 'applied_fixes');

describe('ScheduleFixProposerService', () => {
  beforeEach(() => vi.clearAllMocks());

  async function svc() {
    const mod = await import('../../services/ScheduleFixProposerService');
    return mod.scheduleFixProposerService;
  }

  it('applies selected fixes in order and records a reversal log', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { baselineService } = await import('../../services/BaselineService');
    const { scheduleReviewService } = await import('../../services/ScheduleReviewService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue(TASKS as any);

    const result = await (await svc()).apply('s1', 'prop-1', ['d1', 'm1', 'p1'], 'u1');

    expect(baselineService.create).toHaveBeenCalledWith('s1', 'Pre-review baseline', 'u1');
    expect(scheduleService.addDependency).toHaveBeenCalledWith('b', 'a', 'FS', 0);
    expect(scheduleService.updateTask).toHaveBeenCalledWith('g1', { isMilestone: true, estimatedDays: 0, endDate: '2026-10-19' });
    expect(scheduleService.createTask).toHaveBeenCalledWith(expect.objectContaining({ name: 'Phase 1', scheduleId: 's1' }));
    expect(scheduleService.updateTask).toHaveBeenCalledWith('x', { parentTaskId: 'phase-new' });
    expect(scheduleReviewService.run).toHaveBeenCalledWith('s1', 'post_proposal', 'u1', 'prop-1');

    const appliedLog = reversalSteps(vi.mocked(repo.markApplied).mock.calls[0][1] as any[]);
    expect(appliedLog.map(a => a.op)).toEqual(['remove_dependency', 'restore_milestone', 'delete_task', 'restore_parent']);
    expect(result).toMatchObject({ beforeScore: 19, afterScore: 63, appliedCount: 3, skipped: [], datesMoved: 1, warning: null });
    // the finish before is the saved plan's (Gate 1 ends 25 Oct), after is the re-flow's
    expect(result).toMatchObject({ projectEndBefore: '2026-10-25', projectEndAfter: '2026-10-21', projectEndShiftDays: -4 });

    const { auditLedgerService } = await import('../../services/AuditLedgerService');
    expect(auditLedgerService.append).toHaveBeenCalledWith(expect.objectContaining({ action: 'schedule.fix.apply', entityId: 's1' }));
  });

  it('applies set_duration to match the date span and records a duration reversal', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const prop = { ...PROPOSAL, proposalData: { fixes: [
      { id: 'dur1', type: 'set_duration', confidence: 0.7, reason: 'x', defaultChecked: true, taskId: 'b', newDuration: 14 },
    ] } };
    vi.mocked(repo.findById).mockResolvedValue({ ...prop } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'b', name: 'Build', isMilestone: false, parentTaskId: undefined, estimatedDays: 1, startDate: '2026-10-05', endDate: '2026-10-22', dependencies: [] },
    ] as any);

    const res = await (await svc()).apply('s1', 'prop-1', ['dur1'], 'u1');
    expect(scheduleService.updateTask).toHaveBeenCalledWith('b', { estimatedDays: 14 });
    const log = reversalSteps(vi.mocked(repo.markApplied).mock.calls[0][1] as any[]);
    // the End before the fix is kept with the old length, for Undo (2026-12-12)
    expect(log.find((a: any) => a.op === 'restore_duration')).toMatchObject({ taskId: 'b', oldValue: 1, oldStart: '2026-10-05', oldEnd: '2026-10-22' });
    expect(res.appliedCount).toBe(1);
  });

  it('applies insert_buffer: creates a buffer, rewires deps, and records a reversible log', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const prop = { ...PROPOSAL, proposalData: { fixes: [
      { id: 'buf1', type: 'insert_buffer', confidence: 0.5, reason: 'x', defaultChecked: false, gateTaskId: 'g', gateName: 'Gate 1', bufferDays: 3 },
    ] } };
    vi.mocked(repo.findById).mockResolvedValue({ ...prop } as any);
    vi.mocked(scheduleService.createTask).mockResolvedValue({ id: 'buf-1' } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'g', name: 'Gate 1', isMilestone: true, parentTaskId: undefined, dependencies: [{ dependencyId: 'p', dependencyType: 'FS', lagDays: 0 }] },
    ] as any);

    const res = await (await svc()).apply('s1', 'prop-1', ['buf1'], 'u1');

    expect(scheduleService.createTask).toHaveBeenCalledWith(expect.objectContaining({ name: 'Buffer before Gate 1', estimatedDays: 3, scheduleId: 's1' }));
    expect(scheduleService.addDependency).toHaveBeenCalledWith('buf-1', 'p', 'FS', 0); // buffer depends on old predecessor
    expect(scheduleService.removeDependency).toHaveBeenCalledWith('g', 'p');           // gate no longer depends on it directly
    expect(scheduleService.addDependency).toHaveBeenCalledWith('g', 'buf-1', 'FS', 0); // gate depends on buffer
    const log = reversalSteps(vi.mocked(repo.markApplied).mock.calls[0][1] as any[]);
    expect(log.map(a => a.op)).toEqual(['delete_task', 'readd_dependency', 'remove_dependency']);
    expect(res.appliedCount).toBe(1);
  });

  it('applies split_task: parts under the task, linked in order, links moved off the summary, reversible', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const prop = { ...PROPOSAL, proposalData: { fixes: [
      { id: 'sp1', type: 'split_task', confidence: 0.7, reason: 'x', defaultChecked: true, taskId: 'brd', taskName: 'Circulate and obtain approval for BRD',
        parts: [{ name: 'Circulate BRD', isMilestone: false, days: 8 }, { name: 'BRD approved', isMilestone: true, days: 0 }] },
    ] } };
    vi.mocked(repo.findById).mockResolvedValue({ ...prop } as any);
    vi.mocked(scheduleService.createTask).mockResolvedValueOnce({ id: 'part-1' } as any).mockResolvedValueOnce({ id: 'part-2' } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'pre', name: 'Draft BRD', dependencies: [] },
      { id: 'brd', name: 'Circulate and obtain approval for BRD', startDate: '2026-10-01', endDate: '2026-10-10', assignedTo: 'Ann', status: 'pending', priority: 'high',
        dependencies: [{ dependencyId: 'pre', dependencyType: 'FS', lagDays: 0 }] },
      { id: 'des', name: 'Design', dependencies: [{ dependencyId: 'brd', dependencyType: 'FS', lagDays: 2 }] },
    ] as any);

    const res = await (await svc()).apply('s1', 'prop-1', ['sp1'], 'u1');

    // Sat 10 Oct is not worked: the parts fill the working days Thu 1 - Fri 9 Oct
    expect(scheduleService.createTask).toHaveBeenNthCalledWith(1, expect.objectContaining({ name: 'Circulate BRD', parentTaskId: 'brd', afterTaskId: 'brd', startDate: '2026-10-01', endDate: '2026-10-09', isMilestone: false, assignedTo: 'Ann' }));
    expect(scheduleService.createTask).toHaveBeenNthCalledWith(2, expect.objectContaining({ name: 'BRD approved', parentTaskId: 'brd', afterTaskId: 'part-1', startDate: '2026-10-09', endDate: '2026-10-09', isMilestone: true, estimatedDays: 0 }));
    expect(scheduleService.addDependency).toHaveBeenCalledWith('part-2', 'part-1', 'FF', 0);  // milestone lands the day the work finishes
    expect(scheduleService.addDependency).toHaveBeenCalledWith('part-1', 'pre', 'FS', 0);     // predecessor moved to the first part
    expect(scheduleService.removeDependency).toHaveBeenCalledWith('brd', 'pre');
    expect(scheduleService.addDependency).toHaveBeenCalledWith('des', 'part-2', 'FS', 2);     // successor now waits on the last part, lag kept
    expect(scheduleService.removeDependency).toHaveBeenCalledWith('des', 'brd');
    const log = reversalSteps(vi.mocked(repo.markApplied).mock.calls[0][1] as any[]);
    expect(log.map(a => a.op)).toEqual(['delete_task', 'delete_task', 'readd_dependency', 'readd_dependency', 'remove_dependency']);
    expect(res.appliedCount).toBe(1);
  });

  it('applies a replacing split: the milestone line becomes the first part, no summary, undo restores it', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const prop = { ...PROPOSAL, proposalData: { fixes: [
      { id: 'split:g1', type: 'split_task', confidence: 0.85, reason: 'x', defaultChecked: true, taskId: 'g1', taskName: 'Gate 1 – Inception Report Review & Acceptance', replace: true,
        parts: [{ name: 'Review Inception Report', isMilestone: false, days: 7 }, { name: 'Approve Inception Report', isMilestone: false, days: 3 },
          { name: 'Inception Report Approved', isMilestone: true, days: 0 }] },
    ] } };
    vi.mocked(repo.findById).mockResolvedValue({ ...prop } as any);
    vi.mocked(scheduleService.createTask).mockResolvedValueOnce({ id: 'p2' } as any).mockResolvedValueOnce({ id: 'p3' } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'pre', name: 'Desk review', dependencies: [] },
      { id: 'g1', name: 'Gate 1 – Inception Report Review & Acceptance', startDate: '2026-07-22', endDate: '2026-07-31', parentTaskId: 'ph', isMilestone: false, estimatedDays: 10,
        dependencies: [{ dependencyId: 'pre', dependencyType: 'FS', lagDays: 0 }] },
      { id: 'nxt', name: 'System study', dependencies: [{ dependencyId: 'g1', dependencyType: 'FS', lagDays: 0 }] },
    ] as any);

    await (await svc()).apply('s1', 'prop-1', ['split:g1'], 'u1');

    expect(scheduleService.updateTask).toHaveBeenCalledWith('g1', expect.objectContaining({ name: 'Review Inception Report', isMilestone: false, startDate: '2026-07-22' }));
    expect(scheduleService.createTask).toHaveBeenNthCalledWith(1, expect.objectContaining({ name: 'Approve Inception Report', parentTaskId: 'ph', afterTaskId: 'g1' }));
    expect(scheduleService.createTask).toHaveBeenNthCalledWith(2, expect.objectContaining({ name: 'Inception Report Approved', parentTaskId: 'ph', afterTaskId: 'p2', isMilestone: true }));
    expect(scheduleService.addDependency).toHaveBeenCalledWith('p2', 'g1', 'FS', 0);
    expect(scheduleService.addDependency).toHaveBeenCalledWith('p3', 'p2', 'FF', 0);
    expect(scheduleService.removeDependency).not.toHaveBeenCalledWith('g1', 'pre');       // keeps its predecessor
    expect(scheduleService.addDependency).toHaveBeenCalledWith('nxt', 'p3', 'FS', 0);     // successor waits on the last part
    const log = reversalSteps(vi.mocked(repo.markApplied).mock.calls[0][1] as any[]);
    expect(log[0]).toEqual({ op: 'restore_task', taskId: 'g1', oldValue: { name: 'Gate 1 – Inception Report Review & Acceptance', isMilestone: false, estimatedDays: 10, startDate: '2026-07-22', endDate: '2026-07-31' } });
    expect(log.map(a => a.op)).toEqual(['restore_task', 'delete_task', 'delete_task', 'readd_dependency', 'remove_dependency']);
  });

  it('working days: add_task skips a project holiday, a buffer gets working-day dates after its latest feeder', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    // Mon 12 Oct is a holiday on this project
    vi.mocked(scheduleService.workingDayTest).mockResolvedValueOnce((d: Date) => d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && d.toISOString().slice(0, 10) !== '2026-10-12');
    const prop = { ...PROPOSAL, proposalData: { fixes: [
      { id: 'ph1', type: 'add_task', confidence: 0.65, reason: 'x', defaultChecked: true, phaseLabel: 'Testing', newTaskName: 'System testing', newTaskDays: 2, afterTaskId: 'build' },
      { id: 'buf1', type: 'insert_buffer', confidence: 0.5, reason: 'x', defaultChecked: false, gateTaskId: 'g', gateName: 'Gate 1', bufferDays: 3 },
    ] } };
    vi.mocked(repo.findById).mockResolvedValue({ ...prop } as any);
    vi.mocked(scheduleService.createTask).mockResolvedValue({ id: 'new-1' } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'build', name: 'Build', startDate: '2026-10-01', endDate: '2026-10-09', dependencies: [] },
      { id: 'early', name: 'Docs', startDate: '2026-10-01', endDate: '2026-10-02', dependencies: [] },
      { id: 'g', name: 'Gate 1', isMilestone: true, dependencies: [{ dependencyId: 'early', dependencyType: 'FS', lagDays: 0 }, { dependencyId: 'build', dependencyType: 'FS', lagDays: 0 }] },
    ] as any);

    await (await svc()).apply('s1', 'prop-1', ['ph1', 'buf1'], 'u1');

    expect(scheduleService.workingDayTest).toHaveBeenCalledWith('s1');
    // Buffer: after Build (the later feeder, Fri 9 Oct), skipping the Monday holiday — Tue 13 to Thu 15
    expect(scheduleService.createTask).toHaveBeenCalledWith(expect.objectContaining({ name: 'Buffer before Gate 1', startDate: '2026-10-13', endDate: '2026-10-15', estimatedDays: 3 }));
    // Testing: after Build, skipping the holiday — Tue 13 to Wed 14
    expect(scheduleService.createTask).toHaveBeenCalledWith(expect.objectContaining({ name: 'System testing', startDate: '2026-10-13', endDate: '2026-10-14' }));
  });

  it('applies add_task: one task after its anchor, linked both ways, removed on undo', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const prop = { ...PROPOSAL, proposalData: { fixes: [
      { id: 'ph1', type: 'add_task', confidence: 0.65, reason: 'x', defaultChecked: true, phaseLabel: 'Testing', newTaskName: 'System testing', newTaskDays: 5, afterTaskId: 'build', beforeTaskId: 'dep' },
    ] } };
    vi.mocked(repo.findById).mockResolvedValue({ ...prop } as any);
    vi.mocked(scheduleService.createTask).mockResolvedValue({ id: 'test-1' } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'build', name: 'Build', startDate: '2026-10-01', endDate: '2026-10-10', parentTaskId: 'phase-b', dependencies: [] },
      { id: 'dep', name: 'Deploy', startDate: '2026-10-11', endDate: '2026-10-12', dependencies: [{ dependencyId: 'build', dependencyType: 'FS', lagDays: 0 }] },
    ] as any);

    await (await svc()).apply('s1', 'prop-1', ['ph1'], 'u1');

    // Build finishes Sat 10 Oct: testing starts the next working day (Mon 12) and runs 5 working days
    expect(scheduleService.createTask).toHaveBeenCalledWith(expect.objectContaining({ name: 'System testing', afterTaskId: 'build', parentTaskId: 'phase-b', startDate: '2026-10-12', endDate: '2026-10-16', estimatedDays: 5 }));
    expect(scheduleService.addDependency).toHaveBeenCalledWith('test-1', 'build', 'FS', 0);
    expect(scheduleService.addDependency).toHaveBeenCalledWith('dep', 'test-1', 'FS', 0);
    const log = reversalSteps(vi.mocked(repo.markApplied).mock.calls[0][1] as any[]);
    expect(log.map(a => a.op)).toEqual(['delete_task']);
  });

  it('asks the AI once, with the splitting rule, only for what applies, and merges valid suggestions', async () => {
    const { config } = await import('../../config');
    const { claudeService } = await import('../../services/claudeService');
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleReviewService } = await import('../../services/ScheduleReviewService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    (config as any).AI_ENABLED = true;
    vi.mocked(claudeService.isAvailable).mockReturnValue(true);
    vi.mocked(scheduleReviewService.latest).mockResolvedValue({ id: 'rev-1', findings: [] } as any);
    vi.mocked(repo.insert).mockImplementation(async (r: any) => r);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'ph', name: 'Analysis', isSummary: true, dependencies: [] },
      { id: 'brd', name: 'Circulate and obtain approval for BRD', parentTaskId: 'ph', startDate: '2026-10-01', endDate: '2026-10-10', status: 'pending', dependencies: [] },
      { id: 'des', name: 'Solution design', parentTaskId: 'ph', startDate: '2026-10-11', endDate: '2026-10-20', status: 'pending', dependencies: [] },
      { id: 'bld', name: 'Build the API', parentTaskId: 'ph', startDate: '2026-10-21', endDate: '2026-10-30', status: 'pending', dependencies: [] },
      { id: 'go', name: 'Go-live', parentTaskId: 'ph', isMilestone: true, startDate: '2026-11-02', endDate: '2026-11-02', status: 'pending', dependencies: [] },
    ] as any);
    vi.mocked(claudeService.completeWithJsonSchema).mockResolvedValue({ data: {
      groups: [],
      splits: [{ taskId: 'brd', parts: [{ name: 'Circulate BRD', isMilestone: false, days: 8 }, { name: 'BRD approved', isMilestone: true, days: 0 }], reason: 'Approval is a separate decision' }],
      phases: [
        { phase: 'Testing', name: 'System and user acceptance testing', days: 10, afterTaskId: 'bld', beforeTaskId: 'go', reason: 'No testing planned' },
        { phase: 'Deployment', name: 'Deploy to production', days: 2, afterTaskId: null, beforeTaskId: null },
      ],
    } } as any);

    const proposal: any = await (await svc()).propose('s1', 'u1', true);

    expect(claudeService.completeWithJsonSchema).toHaveBeenCalledTimes(1);
    const call = vi.mocked(claudeService.completeWithJsonSchema).mock.calls[0][0] as any;
    expect(call.systemPrompt).toContain('SPLITTING RULE');
    expect(call.systemPrompt).toContain('Update and final review BRD');
    expect(call.systemPrompt).toContain('Testing, Deployment');  // the phases the review says are missing
    expect(call.systemPrompt).not.toContain('"groups": group');   // plan already has a phase: no grouping asked
    expect(call.userMessage).toContain('Circulate and obtain approval for BRD');
    expect(call.maxTokens).toBe(2500);
    const types = proposal.proposalData.fixes.map((f: any) => f.type);
    expect(types).toContain('split_task');
    expect(types.filter((t: string) => t === 'add_task')).toHaveLength(2);
    expect(proposal.source).toBe('ai');
    (config as any).AI_ENABLED = false;
    vi.mocked(claudeService.isAvailable).mockReturnValue(false);
  });

  it('makes no AI call when there is nothing for it to do', async () => {
    const { config } = await import('../../config');
    const { claudeService } = await import('../../services/claudeService');
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleReviewService } = await import('../../services/ScheduleReviewService');
    const { projectService } = await import('../../services/ProjectService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    (config as any).AI_ENABLED = true;
    vi.mocked(claudeService.isAvailable).mockReturnValue(true);
    vi.mocked(projectService.findById).mockResolvedValueOnce({ id: 'p1', projectType: 'other', methodology: 'waterfall' } as any);
    vi.mocked(scheduleReviewService.latest).mockResolvedValue({ id: 'rev-1', findings: [] } as any);
    vi.mocked(repo.insert).mockImplementation(async (r: any) => r);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'a', name: 'Design', startDate: '2026-10-01', endDate: '2026-10-02', dependencies: [] },
      { id: 'b', name: 'Build', startDate: '2026-10-03', endDate: '2026-10-04', dependencies: [] },
    ] as any);
    await (await svc()).propose('s1', 'u1', true);
    expect(claudeService.completeWithJsonSchema).not.toHaveBeenCalled();
    (config as any).AI_ENABLED = false;
    vi.mocked(claudeService.isAvailable).mockReturnValue(false);
  });

  it('skips a dependency that is rejected (cycle) without failing the apply', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue(TASKS as any);
    vi.mocked(scheduleService.addDependency).mockRejectedValueOnce(new Error('circular dependency'));

    const result = await (await svc()).apply('s1', 'prop-1', ['d1'], 'u1');
    expect(result.appliedCount).toBe(0);
    expect(result.skipped).toEqual([{ fixId: 'd1', reason: 'circular dependency' }]);
  });

  it('rejects apply when the proposal is not pending', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL, status: 'applied' } as any);
    await expect((await svc()).apply('s1', 'prop-1', ['d1'], 'u1')).rejects.toThrow(/not pending/);
  });

  it('undoes an applied proposal by replaying the reversal log in reverse', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue({
      ...PROPOSAL, status: 'applied', baselineId: 'baseline-1',
      appliedData: [
        { op: 'remove_dependency', taskId: 'b', dependencyId: 'a' },
        { op: 'restore_milestone', taskId: 'g1', oldValue: false },
        { op: 'delete_task', taskId: 'phase-new' },
        { op: 'restore_parent', taskId: 'x', oldValue: null },
      ],
    } as any);

    const res = await (await svc()).undo('s1', 'prop-1', 'u1');

    const calls = vi.mocked(scheduleService).updateTask.mock.calls;
    // reverse order: restore_parent(x) first, then restore_milestone(g1)
    expect(scheduleService.updateTask).toHaveBeenCalledWith('x', { parentTaskId: null });
    expect(scheduleService.deleteTask).toHaveBeenCalledWith('phase-new');
    expect(scheduleService.updateTask).toHaveBeenCalledWith('g1', { isMilestone: false });
    expect(scheduleService.removeDependency).toHaveBeenCalledWith('b', 'a');
    const { baselineService } = await import('../../services/BaselineService');
    const { taskRepository } = await import('../../database/TaskRepository');
    // dates restored from the baseline snapshot, then the baseline removed
    // ...in ONE batched write, same values as the old per-task updateDates calls
    expect(taskRepository.updateDatesMany).toHaveBeenCalledTimes(1);
    expect(taskRepository.updateDatesMany).toHaveBeenCalledWith([
      { id: 'b', startDate: '2026-10-05', endDate: '2026-10-09' },
      { id: 'x', startDate: '2026-10-10', endDate: '2026-10-12' },
    ]);
    expect(taskRepository.updateDates).not.toHaveBeenCalled();
    expect(baselineService.delete).toHaveBeenCalledWith('baseline-1');
    expect(repo.setStatus).toHaveBeenCalledWith('prop-1', 'undone');
    expect(res.score).toBe(63);
    void calls;
  });

  it('undo of a length fix puts the old Start and End back with the old length (a length alone would move End to fit it, and the re-flow after Apply may have moved the task); an older Apply without recorded dates is undone as before', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue({
      ...PROPOSAL, status: 'applied', baselineId: null, // the Pre-review baseline could not be made: nothing else restores the dates
      appliedData: [
        { op: 'restore_duration', taskId: 'b', oldValue: 1, oldStart: '2026-10-05', oldEnd: '2026-10-22' },
        { op: 'restore_milestone', taskId: 'm', oldValue: { isMilestone: false, estimatedDays: 3, startDate: '2026-10-05', endDate: '2026-10-07' } },
        { op: 'restore_duration', taskId: 'old', oldValue: 3 },
      ],
    } as any);
    await (await svc()).undo('s1', 'prop-1', 'u1');
    // all three together: the task is exactly as before Apply, wherever the re-flow had moved it
    expect(scheduleService.updateTask).toHaveBeenCalledWith('b', { estimatedDays: 1, startDate: '2026-10-05', endDate: '2026-10-22' });
    expect(scheduleService.updateTask).toHaveBeenCalledWith('m', { isMilestone: false, estimatedDays: 3, startDate: '2026-10-05', endDate: '2026-10-07' });
    expect(scheduleService.updateTask).toHaveBeenCalledWith('old', { estimatedDays: 3 });
  });

  it("undo puts a phase's length back too, not only its dates (staging QA 2026-10-24: 44 days on a phase whose dates were back to 15)", async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const { baselineService } = await import('../../services/BaselineService');
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL, status: 'applied', baselineId: 'baseline-1', appliedData: [] } as any);
    vi.mocked(baselineService.findById).mockResolvedValueOnce({ id: 'baseline-1', tasks: [
      { taskId: 'phase', startDate: '2026-11-02', endDate: '2026-11-20', estimatedDays: 15 },
      { taskId: 'leaf', startDate: '2026-11-02', endDate: '2026-11-04', estimatedDays: 3 },
      { taskId: 'gone', startDate: '2026-11-05', endDate: '2026-11-06', estimatedDays: 2 },
      { taskId: 'nolen', startDate: '2026-11-05', endDate: '2026-11-06' },
    ] } as any);
    const { taskRepository } = await import('../../database/TaskRepository');
    vi.mocked(taskRepository.updateDatesMany).mockClear();
    vi.mocked(scheduleService.updateTask).mockClear();

    await (await svc()).undo('s1', 'prop-1', 'u1');

    // dates AND lengths go back in ONE batched write (not a database write per task); a task with no baseline length keeps what it has
    expect(taskRepository.updateDatesMany).toHaveBeenCalledTimes(1);
    expect(taskRepository.updateDatesMany).toHaveBeenCalledWith([
      { id: 'phase', startDate: '2026-11-02', endDate: '2026-11-20', estimatedDays: 15 },
      { id: 'leaf', startDate: '2026-11-02', endDate: '2026-11-04', estimatedDays: 3 },
      { id: 'gone', startDate: '2026-11-05', endDate: '2026-11-06', estimatedDays: 2 },
      { id: 'nolen', startDate: '2026-11-05', endDate: '2026-11-06' },
    ]);
    expect(scheduleService.updateTask).not.toHaveBeenCalled();
  });

  it('undo restores a large baseline in one batched date write, null dates kept as null', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const { baselineService } = await import('../../services/BaselineService');
    const { taskRepository } = await import('../../database/TaskRepository');
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL, status: 'applied', baselineId: 'baseline-1', appliedData: [] } as any);
    const tasks = Array.from({ length: 500 }, (_, i) => ({
      taskId: `t${i}`,
      startDate: i % 7 ? '2026-10-05T00:00:00.000Z' : '',
      endDate: '2026-10-09T00:00:00.000Z',
    }));
    vi.mocked(baselineService.findById).mockResolvedValueOnce({ id: 'baseline-1', tasks } as any);
    vi.mocked(taskRepository.updateDatesMany).mockClear();
    vi.mocked(taskRepository.updateDates).mockClear();

    await (await svc()).undo('s1', 'prop-1', 'u1');

    expect(taskRepository.updateDatesMany).toHaveBeenCalledTimes(1);
    expect(taskRepository.updateDates).not.toHaveBeenCalled();
    const written = vi.mocked(taskRepository.updateDatesMany).mock.calls[0][0];
    expect(written).toHaveLength(500);
    expect(written[0]).toEqual({ id: 't0', startDate: null, endDate: '2026-10-09' });
    expect(written[1]).toEqual({ id: 't1', startDate: '2026-10-05', endDate: '2026-10-09' });
    expect(baselineService.delete).toHaveBeenCalledWith('baseline-1');
  });

  it('rename_task: applies the name the PM typed, moves no dates, reports what is left; undo restores the old name', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleReviewService } = await import('../../services/ScheduleReviewService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const rename = { id: 'r1', type: 'rename_task', confidence: 0.6, reason: 'code', defaultChecked: true, taskId: 'x', taskName: 'T1 Task', newName: 'Task 1 – Kick-Off Meeting', severity: 'low' };
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL, proposalData: { fixes: [rename] } } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue(TASKS as any);
    vi.mocked(scheduleReviewService.run).mockResolvedValueOnce({ id: 'rev-1', score: 48, counts: { critical: 1, high: 17, medium: 2, low: 3, info: 4 } } as any);

    const result = await (await svc()).apply('s1', 'prop-1', ['r1'], 'u1', { r1: 'Task 1 – Kick-off' });

    expect(scheduleService.updateTask).toHaveBeenCalledTimes(1);
    expect(scheduleService.updateTask).toHaveBeenCalledWith('x', { name: 'Task 1 – Kick-off' });
    expect(result.appliedCount).toBe(1);
    expect(result.afterCounts).toEqual({ critical: 1, high: 17, medium: 2, low: 7 });
    const appliedLog = reversalSteps(vi.mocked(repo.markApplied).mock.calls[0][1] as any[]);
    expect(appliedLog).toEqual([{ op: 'restore_name', taskId: 'x', oldValue: 'T1 Task' }]);

    vi.mocked(scheduleService.updateTask).mockClear();
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL, status: 'applied', baselineId: null, appliedData: appliedLog } as any);
    await (await svc()).undo('s1', 'prop-1', 'u1');
    expect(scheduleService.updateTask).toHaveBeenCalledWith('x', { name: 'T1 Task' });
  });

  it('rename_task without an edited name uses the suggested one', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const rename = { id: 'r1', type: 'rename_task', confidence: 0.6, reason: 'code', defaultChecked: true, taskId: 'x', taskName: 'T1 Task', newName: 'Task 1 – Kick-Off Meeting' };
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL, proposalData: { fixes: [rename] } } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue(TASKS as any);
    await (await svc()).apply('s1', 'prop-1', ['r1'], 'u1');
    expect(scheduleService.updateTask).toHaveBeenCalledWith('x', { name: 'Task 1 – Kick-Off Meeting' });
  });

  it('a name sent for a rename that was not chosen is ignored', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const rename = { id: 'r1', type: 'rename_task', confidence: 0.6, reason: 'code', defaultChecked: true, taskId: 'x', taskName: 'T1 Task', newName: 'Task 1' };
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL, proposalData: { fixes: [...PROPOSAL.proposalData.fixes, rename] } } as any);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue(TASKS as any);
    const result = await (await svc()).apply('s1', 'prop-1', ['d1'], 'u1', { r1: 'Sneaky name' });
    expect(result.appliedCount).toBe(1);
    expect(scheduleService.updateTask).not.toHaveBeenCalled();
    const appliedLog = reversalSteps(vi.mocked(repo.markApplied).mock.calls[0][1] as any[]);
    expect(appliedLog.map(a => a.op)).toEqual(['remove_dependency']);
  });

  it('propose gives every fix the level of the finding it answers', async () => {
    const { scheduleService } = await import('../../services/ScheduleService');
    const { scheduleReviewService } = await import('../../services/ScheduleReviewService');
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(scheduleReviewService.latest).mockResolvedValue({
      id: 'rev-1',
      findings: [{ ruleId: 'R01', rule: 'Missing predecessor', severity: 'critical', taskIds: ['b'], message: '', pointsDeducted: 5 }],
    } as any);
    vi.mocked(repo.insert).mockImplementation(async (r: any) => r);
    vi.mocked(scheduleService.findTasksByScheduleId).mockResolvedValue([
      { id: 'a', name: 'Design', startDate: '2026-10-01', endDate: '2026-10-02', dependencies: [], sortOrder: 1 },
      { id: 'b', name: 'Build', startDate: '2026-10-05', endDate: '2026-10-06', dependencies: [], sortOrder: 2 },
    ] as any);
    const proposal: any = await (await svc()).propose('s1', 'u1', false);
    const link = proposal.proposalData.fixes.find((f: any) => f.type === 'add_dependency');
    expect(link).toMatchObject({ taskId: 'b', severity: 'critical' });
  });

  it('reject records negative feedback and marks the proposal rejected', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL } as any);

    await (await svc()).reject('s1', 'prop-1', 'not useful', 'u1');
    expect(recordFeedback).toHaveBeenCalledWith(
      expect.objectContaining({ feature: 'schedule_fix', userAction: 'rejected', feedbackText: 'not useful' }),
      'u1',
    );
    expect(repo.setStatus).toHaveBeenCalledWith('prop-1', 'rejected');
  });
});

describe('ScheduleFixProposerService — Undo selected (U80, 2026-10-24)', () => {
  beforeEach(() => vi.clearAllMocks());
  const svc = async () => (await import('../../services/ScheduleFixProposerService')).scheduleFixProposerService;
  const appliedProposal = (fixIds: string[] | null, names: Record<string, string> = {}) => ({
    ...PROPOSAL, status: 'applied', baselineId: 'baseline-1',
    appliedData: [
      { op: 'remove_dependency', taskId: 'b', dependencyId: 'a' },
      { op: 'restore_name', taskId: 'x', oldValue: 'Old heading' },
      ...(fixIds ? [{ op: 'applied_fixes', fixIds, names }] : []),
    ],
  }) as any;
  const result = (extra: Record<string, unknown> = {}) => ({ afterScore: 70, appliedCount: 2, skipped: [], projectEndAfter: '2026-11-12', ...extra }) as any;

  it('an Apply records which fixes it made and the names typed for renames (the log ends with that note)', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL } as any);
    await (await svc()).apply('s1', 'prop-1', ['d1'], 'u1');
    const log = vi.mocked(repo.markApplied).mock.calls[0][1] as any[];
    expect(log[log.length - 1]).toEqual({ op: 'applied_fixes', fixIds: ['d1'], names: {} });
  });

  it('puts everything back, then applies the fixes that stay (with their typed names), and says which stay', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const { scheduleService } = await import('../../services/ScheduleService');
    const { taskRepository } = await import('../../database/TaskRepository');
    vi.mocked(repo.findById).mockResolvedValue(appliedProposal(['d1', 'd2', 'r1'], { r1: 'New heading' }));
    const s = await svc();
    const apply = vi.spyOn(s, 'apply').mockResolvedValue(result());
    try {
      const res = await s.undoSelected('s1', 'prop-1', ['d2'], 'u1');
      // the proven undo first: the log reversed, dates and lengths from the baseline
      expect(scheduleService.removeDependency).toHaveBeenCalledWith('b', 'a');
      expect(scheduleService.updateTask).toHaveBeenCalledWith('x', { name: 'Old heading' });
      expect(taskRepository.updateDatesMany).toHaveBeenCalledTimes(1);
      // then the others again, from a clean slate, with the name the PM typed
      expect(repo.claimStatus).toHaveBeenCalledWith('prop-1', 'applied', 'undone'); // taken by this request only; a stale Apply or Reject finds 'undone'
      expect(apply).toHaveBeenCalledWith('s1', 'prop-1', ['d1', 'r1'], 'u1', { r1: 'New heading' }, { from: 'undone' });
      expect(res).toMatchObject({ requested: 1, putBack: 1, stillApplied: ['d1', 'r1'], alsoPutBack: [], finishAfter: '2026-11-12', everything: false });
    } finally { apply.mockRestore(); }
  });

  it('a kept fix that relied on one put back is skipped by the same rules as Apply: it is put back too, and reported', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue(appliedProposal(['d1', 'd2', 'd3']));
    const s = await svc();
    const apply = vi.spyOn(s, 'apply').mockResolvedValue(result({ skipped: [{ fixId: 'd3', reason: 'task not found' }] }));
    try {
      const res = await s.undoSelected('s1', 'prop-1', ['d2'], 'u1');
      expect(res).toMatchObject({ requested: 1, putBack: 2, stillApplied: ['d1'], alsoPutBack: ['d3'] });
    } finally { apply.mockRestore(); }
  });

  it('putting back every fix is the ordinary Undo', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue(appliedProposal(['d1', 'd2']));
    const s = await svc();
    const apply = vi.spyOn(s, 'apply');
    try {
      const res = await s.undoSelected('s1', 'prop-1', ['d1', 'd2'], 'u1');
      expect(apply).not.toHaveBeenCalled();
      expect(repo.setStatus).toHaveBeenCalledWith('prop-1', 'undone');
      expect(res).toMatchObject({ putBack: 2, stillApplied: [], everything: true });
    } finally { apply.mockRestore(); }
  });

  it('if the kept fixes cannot be applied again, everything stays put back and the message says so', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockResolvedValue(appliedProposal(['d1', 'd2', 'd3']));
    const s = await svc();
    const apply = vi.spyOn(s, 'apply').mockRejectedValue(new Error('lock timeout'));
    try {
      await expect(s.undoSelected('s1', 'prop-1', ['d2'], 'u1')).rejects.toThrow(/all 3 fixes were put back/);
      expect(repo.setStatus).toHaveBeenLastCalledWith('prop-1', 'undone');
    } finally { apply.mockRestore(); }
  });

  it('refuses an Apply from before the fixes were recorded, fixes that were not applied, an empty choice and a proposal not applied', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const s = await svc();
    vi.mocked(repo.findById).mockResolvedValue(appliedProposal(null));
    await expect(s.undoSelected('s1', 'prop-1', ['d1'], 'u1')).rejects.toThrow(/before part of it could be undone/);
    vi.mocked(repo.findById).mockResolvedValue(appliedProposal(['d1', 'd2']));
    await expect(s.undoSelected('s1', 'prop-1', ['nope'], 'u1')).rejects.toThrow(/ones that were applied/);
    await expect(s.undoSelected('s1', 'prop-1', [], 'u1')).rejects.toThrow(/ones that were applied/);
    vi.mocked(repo.findById).mockResolvedValue({ ...appliedProposal(['d1']), status: 'pending' });
    await expect(s.undoSelected('s1', 'prop-1', ['d1'], 'u1')).rejects.toThrow(/not applied/);
  });
});

describe('ScheduleFixProposerService — Undo selected: the risky paths (review 2026-10-24)', () => {
  beforeEach(() => vi.clearAllMocks());
  const svc = async () => (await import('../../services/ScheduleFixProposerService')).scheduleFixProposerService;
  const applied = (extra: Record<string, unknown> = {}) => ({
    ...PROPOSAL, status: 'applied', baselineId: 'baseline-1',
    appliedData: [{ op: 'remove_dependency', taskId: 'b', dependencyId: 'a' }, { op: 'applied_fixes', fixIds: ['d1', 'd2', 'd3'], names: {} }],
    ...extra,
  }) as any;

  it('Apply saves its reversal log BEFORE the slow review run and the History entry, so a failure there still leaves something to undo', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const { scheduleReviewService } = await import('../../services/ScheduleReviewService');
    vi.mocked(repo.findById).mockResolvedValue({ ...PROPOSAL } as any);
    vi.mocked(repo.markApplied).mockClear();
    vi.mocked(scheduleReviewService.run).mockClear();
    await (await svc()).apply('s1', 'prop-1', ['d1'], 'u1');
    expect(vi.mocked(repo.markApplied).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(scheduleReviewService.run).mock.invocationCallOrder[0]);
  });

  it('a second request at the same moment is refused before anything is reverted or applied', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const { scheduleService } = await import('../../services/ScheduleService');
    vi.mocked(repo.findById).mockResolvedValue(applied());
    vi.mocked(repo.claimStatus).mockResolvedValueOnce(false); // another request already took it
    const s = await svc();
    const apply = vi.spyOn(s, 'apply');
    try {
      await expect(s.undoSelected('s1', 'prop-1', ['d2'], 'u1')).rejects.toThrow(/already being undone/);
      expect(scheduleService.removeDependency).not.toHaveBeenCalled();
      expect(apply).not.toHaveBeenCalled();
    } finally { apply.mockRestore(); }
  });

  it('a revert step that fails stops it: the kept fixes are NOT applied on top of a half-reverted plan', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const { scheduleService } = await import('../../services/ScheduleService');
    vi.mocked(repo.findById).mockResolvedValue(applied());
    vi.mocked(scheduleService.removeDependency).mockRejectedValueOnce(new Error('deadlock'));
    const s = await svc();
    const apply = vi.spyOn(s, 'apply');
    try {
      const err: any = await s.undoSelected('s1', 'prop-1', ['d2'], 'u1').catch(e => e);
      expect(err.message).toMatch(/Everything was put back except 1 step that could not be reversed/);
      expect(err.code).toBe('revert_incomplete');
      expect(apply).not.toHaveBeenCalled();
      expect(repo.setStatus).toHaveBeenLastCalledWith('prop-1', 'undone');
    } finally { apply.mockRestore(); }
  });

  it('if applying the kept fixes fails AFTER they were recorded, they are really put back, and the message says so', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById)
      .mockResolvedValueOnce(applied())                       // undoSelected's own read
      .mockResolvedValueOnce(applied({ status: 'applied' }))  // after the failed apply: it got as far as being recorded
      .mockResolvedValue(applied());                          // the undo it then runs
    const s = await svc();
    const apply = vi.spyOn(s, 'apply').mockRejectedValue(new Error('review timed out'));
    try {
      const err: any = await s.undoSelected('s1', 'prop-1', ['d2'], 'u1').catch(e => e);
      expect(err.message).toMatch(/all 3 fixes were put back\. review timed out/);
      expect(err.code).toBe('reapply_failed');
      expect(repo.setStatus).toHaveBeenLastCalledWith('prop-1', 'undone'); // the undo that really put them back
    } finally { apply.mockRestore(); }
  });
});

describe('ScheduleFixProposerService — Undo selected: the real handshake, apply not mocked (review 2026-10-24)', () => {
  beforeEach(() => vi.clearAllMocks());
  const svc = async () => (await import('../../services/ScheduleFixProposerService')).scheduleFixProposerService;

  it('takes the proposal to "undone", then applies ONLY the kept fixes from there, and records exactly those for the next undo', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const appliedProposal = {
      ...PROPOSAL, status: 'applied', baselineId: 'baseline-1',
      appliedData: [{ op: 'remove_dependency', taskId: 'b', dependencyId: 'a' }, { op: 'applied_fixes', fixIds: ['d1', 'm1', 'p1'], names: {} }],
    } as any;
    // undoSelected's own read sees 'applied'; every later read (apply's) sees what the claim left: 'undone'
    vi.mocked(repo.findById).mockReset().mockResolvedValueOnce(appliedProposal).mockResolvedValue({ ...PROPOSAL, status: 'undone' } as any);
    vi.mocked(repo.claimStatus).mockClear();
    vi.mocked(repo.markApplied).mockClear();

    const res = await (await svc()).undoSelected('s1', 'prop-1', ['p1'], 'u1');

    expect(repo.claimStatus).toHaveBeenCalledWith('prop-1', 'applied', 'undone');
    const log = vi.mocked(repo.markApplied).mock.calls[0][1] as any[];
    const note = log[log.length - 1];
    expect(note.op).toBe('applied_fixes');
    expect(note.fixIds).not.toContain('p1');         // the one put back is gone from what is applied now
    expect(note.fixIds).toEqual(expect.arrayContaining(['d1']));
    expect(res.stillApplied).toEqual(note.fixIds);
    expect(res.putBack).toBe(3 - note.fixIds.length);
  });

  it('a stale Apply of the same proposal while it is held as "undone" is refused', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    vi.mocked(repo.findById).mockReset().mockResolvedValue({ ...PROPOSAL, status: 'undone' } as any);
    await expect((await svc()).apply('s1', 'prop-1', ['d1'], 'u1')).rejects.toThrow(/Proposal is undone, not pending/);
  });

  it('a plain Undo takes the same lock: if another request got it first, this one stops before reverting anything', async () => {
    const { scheduleFixProposalRepository: repo } = await import('../../database/ScheduleFixProposalRepository');
    const { scheduleService } = await import('../../services/ScheduleService');
    vi.mocked(repo.findById).mockReset().mockResolvedValue({ ...PROPOSAL, status: 'applied', baselineId: 'b', appliedData: [{ op: 'remove_dependency', taskId: 'b', dependencyId: 'a' }] } as any);
    vi.mocked(repo.claimStatus).mockResolvedValueOnce(false);
    await expect((await svc()).undo('s1', 'prop-1', 'u1')).rejects.toThrow(/already being undone/);
    expect(scheduleService.removeDependency).not.toHaveBeenCalled();
  });
});
