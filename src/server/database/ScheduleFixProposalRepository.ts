import { databaseService } from './connection';
import type { ProposedFix, OpenFinding } from '../services/scheduleReview/fixProposer';

export type FixProposalStatus = 'pending' | 'applied' | 'rejected' | 'undone';
export type FixProposalSource = 'ai' | 'rules';

/** One recorded reversal step, written at apply time so undo can replay it. */
export interface AppliedAction {
  op: 'remove_dependency' | 'restore_milestone' | 'restore_parent' | 'delete_task' | 'restore_duration' | 'readd_dependency' | 'restore_task' | 'restore_name' | 'applied_fixes';
  taskId?: string;
  dependencyId?: string;
  dependencyType?: 'FS' | 'SS' | 'FF' | 'SF';
  lagDays?: number;
  oldValue?: unknown; // prior isMilestone / prior parentTaskId / prior estimatedDays
  /** op 'restore_duration' (since 2026-12-12): the task's Start and End before the fix, put back with the old length */
  oldStart?: string | null;
  oldEnd?: string | null;
  /** op 'applied_fixes' (not a reversal step; undo skips it): the fixes this Apply really made, and the new names typed for renames, so "Undo selected" can apply the ones that stay again */
  fixIds?: string[];
  names?: Record<string, string>;
}

export interface FixProposalData {
  fixes: ProposedFix[];
  summary?: string;
  /** Review findings no fix answers (proposals made before 2026-10-18 have none) */
  needsDecision?: OpenFinding[];
  /** The review problems the fixes answer, by problemKey, each once (U53, 2026-10-20; older proposals have none) */
  problems?: Record<string, { ruleId: string; rule: string; message: string }>;
}

export interface ScheduleFixProposal {
  id: string;
  scheduleId: string;
  projectId: string;
  status: FixProposalStatus;
  source: FixProposalSource;
  reviewId: string | null;
  proposalData: FixProposalData;
  appliedData: AppliedAction[] | null;
  baselineId: string | null;
  rulesVersion: string;
  createdBy: string | null;
  createdAt: string;
  appliedAt: string | null;
}

function parseJson<T>(v: unknown, fallback: T): T {
  if (v == null) return fallback;
  if (typeof v === 'string') { try { return JSON.parse(v) as T; } catch { return fallback; } }
  return v as T;
}

function mapRow(row: any): ScheduleFixProposal {
  return {
    id: row.id,
    scheduleId: row.schedule_id,
    projectId: row.project_id,
    status: row.status,
    source: row.source,
    reviewId: row.review_id ?? null,
    proposalData: parseJson<FixProposalData>(row.proposal_data, { fixes: [] }),
    appliedData: row.applied_data == null ? null : parseJson<AppliedAction[]>(row.applied_data, []),
    baselineId: row.baseline_id ?? null,
    rulesVersion: row.rules_version,
    createdBy: row.created_by ?? null,
    createdAt: new Date(row.created_at).toISOString(),
    appliedAt: row.applied_at ? new Date(row.applied_at).toISOString() : null,
  };
}

export class ScheduleFixProposalRepository {
  async insert(p: Omit<ScheduleFixProposal, 'createdAt' | 'appliedAt' | 'appliedData' | 'baselineId'>): Promise<ScheduleFixProposal> {
    await databaseService.query(
      `INSERT INTO schedule_fix_proposals
         (id, schedule_id, project_id, status, source, review_id, proposal_data, rules_version, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.id, p.scheduleId, p.projectId, p.status, p.source, p.reviewId,
       JSON.stringify(p.proposalData), p.rulesVersion, p.createdBy],
    );
    const created = await this.findById(p.id);
    if (!created) throw new Error('Failed to load inserted fix proposal');
    return created;
  }

  async findById(id: string): Promise<ScheduleFixProposal | null> {
    const rows = await databaseService.query<any>(
      `SELECT * FROM schedule_fix_proposals WHERE id = ? LIMIT 1`, [id],
    );
    return rows.length ? mapRow(rows[0]) : null;
  }

  /** Newest proposal for a schedule regardless of status. */
  async findLatest(scheduleId: string): Promise<ScheduleFixProposal | null> {
    const rows = await databaseService.query<any>(
      `SELECT * FROM schedule_fix_proposals WHERE schedule_id = ? ORDER BY created_at DESC LIMIT 1`,
      [scheduleId],
    );
    return rows.length ? mapRow(rows[0]) : null;
  }

  /** Mark any still-pending proposals for a schedule as superseded (undone). */
  async supersedePending(scheduleId: string): Promise<void> {
    await databaseService.query(
      `UPDATE schedule_fix_proposals SET status = 'undone' WHERE schedule_id = ? AND status = 'pending'`,
      [scheduleId],
    );
  }

  async markApplied(id: string, appliedData: AppliedAction[], baselineId: string | null): Promise<void> {
    await databaseService.query(
      `UPDATE schedule_fix_proposals
         SET status = 'applied', applied_data = ?, baseline_id = ?, applied_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [JSON.stringify(appliedData), baselineId, id],
    );
  }

  /** Move to `to` only if the proposal is still in `from`: true for the one request that got it (two undo requests at once must not both go on) */
  async claimStatus(id: string, from: FixProposalStatus, to: FixProposalStatus): Promise<boolean> {
    const result: any = await databaseService.query(
      `UPDATE schedule_fix_proposals SET status = ? WHERE id = ? AND status = ?`, [to, id, from],
    );
    return (result?.affectedRows ?? 0) > 0;
  }

  async setStatus(id: string, status: FixProposalStatus): Promise<void> {
    await databaseService.query(
      `UPDATE schedule_fix_proposals SET status = ? WHERE id = ?`, [status, id],
    );
  }
}

export const scheduleFixProposalRepository = new ScheduleFixProposalRepository();
