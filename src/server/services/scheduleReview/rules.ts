/**
 * Schedule Review — deterministic rule catalogue and score.
 *
 * Pure functions over an in-memory task graph. No database, no network, no AI.
 * The same input always produces the same findings and the same score, so a
 * PMO can reproduce any number the UI shows. Rule ids and thresholds follow the
 * spec (Schedule Review Spec, rules R01–R28); DCMA 14-point thresholds are used
 * where one exists.
 */

import { isNotAPerson, cleanAssignee } from '../../utils/importHeuristics';
import { profileFor, matchesAny, type DomainProfile } from './domainProfiles';
import { type IsWorking, weekdaysOnly, workingDaysAfter } from '../../utils/workingDays';
import { isPlaceholderEmail } from '../../utils/placeholderEmail';
import { groupBy } from '../../utils/groupBy';
import { isActiveWork, TASK_STATUS_LABEL } from '../../constants/taskStatus';

// 1.13: R22 also flags a resource named like a status or placeholder word (TBD, Unassigned, Completed…): the same words an import no longer turns into people
// 1.14: R22 only looks at people named on a task in THIS plan, and judges a name the way an import does: the whole name, or its tail after + or &, is a cell reference, or it ends in a range ("Sam D9:D27"); capitals or not, as in an import, so a person called just "Dev1" counts. A real name that ends in letters and a number ("Riley K9") is a person.
export const RULES_VERSION = '1.14';

// 1.12 (2026-10-31): R42 — a task longer than one reporting period ('medium', warn only), by duration
// AND by planned effort hours, when the project switched "Warn about tasks longer than one reporting
// period" on. The limit comes from the project calendar (reportingPeriod.ts); a task the PM marked
// "Cannot be split" is left out. Off for projects that have not switched it on, so scores don't move.

// 1.11 (2026-10-20, U61): R41 — links the plan's own dates don't follow ('high'). An imported plan
// can carry links its dates break; the first fix that re-plans the dates then moves everything
// after them, which surprised the PM. No fix is offered for it yet: the PM checks the link or dates.

// 1.8 (2026-10-04): checks taken over from retired agents — R38 bottleneck task (4+ open tasks
// wait directly on it; 'info': a risk to know about, no deduction, so the score keeps meaning "is
// this plan well built"); R40 sprint left open more than five working days after its end ('low').
// A "long chain of linked tasks" check (R39) was tried and dropped: 7 of the 18 well-built
// templates have chains of 12–20 tasks — in a sequential plan that's normal, not a problem.

// 1.7 (2026-10-01): R37 — work starting within two weeks still on a generic role ("Generic
// Developer") instead of a named person. R11 ignores generic roles (R37 covers them) and treats
// a placeholder email (name@example.com) as no email.

// 1.6 (2026-09-29): every duration, span, float, lag and drift is counted in WORKING days on
// the project calendar (weekends and holidays off), matching the Duration column. R04/R12/R19/
// R34 used calendar days before; R34's "a month" is now 20 working days (was 28 calendar days).

// 1.2 (2026-09-25): project-type profiles (IT / Web Design / Web Application / App
// Development) for task-length limits, expected phases (R31) and key milestones (R32);
// summary-task checks R29/R30; R23 Flat hierarchy raised to high.

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type Band = 'tracking_sheet' | 'needs_work' | 'controllable' | 'fit_for_control';

export interface ReviewDependency {
  dependencyId: string;
  dependencyType?: string;
  lagDays?: number;
}

export interface ReviewTask {
  id: string;
  name: string;
  description?: string | null;
  status: string;
  startDate?: string | null;
  endDate?: string | null;
  estimatedDays?: number | null;
  estimatedDurationHours?: number | null;
  progressPercentage?: number | null;
  assignedTo?: string | null;
  assignments?: Array<{ resourceId: string; allocationPct?: number | null; hoursPlanned?: number | null }> | null;
  isMilestone?: boolean | null;
  isSummary?: boolean | null;
  parentTaskId?: string | null;
  constraintType?: string | null;
  /** R41: what the re-plan keeps where it is (a fixed date, or work already started/finished) */
  constraintDate?: string | null;
  actualStartDate?: string | null;
  actualEndDate?: string | null;
  sortOrder?: number | null;
  updatedAt?: string | null;
  recurrenceParentId?: string | null;
  isRecurrenceTemplate?: boolean | null;
  dependencies: ReviewDependency[];
}

export interface ReviewResource {
  id: string;
  name: string;
  email?: string | null;
  userId?: string | null;
  /** A stand-in role ("Generic Developer"), not a person */
  isGeneric?: boolean;
}

export interface ReviewBaselineTask {
  taskId: string;
  startDate: string;
  endDate: string;
}

export interface ReviewInput {
  schedule: { id: string; startDate?: string | null; endDate?: string | null };
  project?: {
    startDate?: string | null;
    endDate?: string | null;
    /** Picks the domain profile (task-length limit, expected phases / milestones) */
    projectType?: string | null;
    /** waterfall | agile | hybrid — Agile plans are expected to have sprints, not SDLC phases */
    methodology?: string | null;
  } | null;
  /** Sprints defined on the project (Agile plans often keep sprints outside the task list) */
  sprintCount?: number;
  /** The project's sprints (R40: left open after their end) */
  sprints?: Array<{ id: string; name: string; endDate?: string | null; status?: string | null }>;
  tasks: ReviewTask[];
  resources?: ReviewResource[];
  baselineCount: number;
  /** Tasks of the most recent baseline, for drift detection (R19). */
  latestBaselineTasks?: ReviewBaselineTask[] | null;
  /** Total float per task id from the critical path pass. Null when no logic exists or CPM failed. */
  floatByTask?: Map<string, number> | null;
  overAllocations?: Array<{ resourceName: string; date: string; demand: number; capacity: number }> | null;
  today: Date;
  /** Which days are worked (the project calendar). Mon–Fri when not given. */
  isWorking?: IsWorking;
  /** R42. Absent = the project has the rule switched off. */
  periodRule?: PeriodRuleInput | null;
}

export interface PeriodRuleInput {
  /** What one reporting period holds on the project calendar */
  limitDays: number;
  limitHours: number;
  /** "week", "2 weeks" or "month", for the message */
  periodLabel: string;
  /** Tasks the PM marked "Cannot be split" */
  exceptionTaskIds: string[];
}

export interface Finding {
  ruleId: string;
  rule: string;
  severity: Severity;
  taskIds: string[];
  message: string;
  pointsDeducted: number;
}

export interface SkippedRule {
  ruleId: string;
  rule: string;
  reason: 'covered_by_R03' | 'needs_logic' | 'no_data';
}

export interface ReviewResult {
  rulesVersion: string;
  score: number;
  band: Band;
  findings: Finding[];
  skippedRules: SkippedRule[];
  counts: Record<Severity, number>;
  leafTaskCount: number;
}

// ---------------------------------------------------------------------------
// Rule metadata
// ---------------------------------------------------------------------------

interface RuleMeta {
  id: string;
  name: string;
  severity: Severity;
  /** 'task' rules scale their deduction by affected fraction; 'schedule' rules deduct in full. */
  scope: 'task' | 'schedule';
}

export const RULES: Record<string, RuleMeta> = {
  R01: { id: 'R01', name: 'Missing predecessor', severity: 'critical', scope: 'task' },
  R02: { id: 'R02', name: 'Missing successor', severity: 'high', scope: 'task' },
  R03: { id: 'R03', name: 'No logic at all', severity: 'critical', scope: 'schedule' },
  R04: { id: 'R04', name: 'Milestone with duration', severity: 'high', scope: 'task' },
  R05: { id: 'R05', name: 'Milestone not flagged', severity: 'medium', scope: 'task' },
  R06: { id: 'R06', name: 'Dates outside project window', severity: 'high', scope: 'task' },
  R07: { id: 'R07', name: 'Placeholder dates', severity: 'medium', scope: 'task' },
  R08: { id: 'R08', name: 'Status contradicts progress', severity: 'high', scope: 'task' },
  R09: { id: 'R09', name: 'Overdue and open', severity: 'high', scope: 'task' },
  R10: { id: 'R10', name: 'No owner', severity: 'medium', scope: 'task' },
  R11: { id: 'R11', name: 'Owner is not a person', severity: 'low', scope: 'task' },
  R12: { id: 'R12', name: 'Duration fields disagree', severity: 'medium', scope: 'task' },
  R13: { id: 'R13', name: 'Very long task', severity: 'medium', scope: 'task' },
  R14: { id: 'R14', name: 'Hard constraints', severity: 'medium', scope: 'task' },
  R15: { id: 'R15', name: 'Negative float', severity: 'high', scope: 'task' },
  R16: { id: 'R16', name: 'Excessive float', severity: 'low', scope: 'task' },
  R17: { id: 'R17', name: 'Leads and long lags', severity: 'low', scope: 'task' },
  R18: { id: 'R18', name: 'No baseline', severity: 'medium', scope: 'schedule' },
  R19: { id: 'R19', name: 'Baseline drift', severity: 'info', scope: 'task' },
  R20: { id: 'R20', name: 'No buffer before gate', severity: 'medium', scope: 'task' },
  R21: { id: 'R21', name: 'Over-allocated owner', severity: 'medium', scope: 'task' },
  R22: { id: 'R22', name: 'Suspicious names', severity: 'low', scope: 'task' },
  R23: { id: 'R23', name: 'Flat hierarchy', severity: 'high', scope: 'schedule' },
  R24: { id: 'R24', name: 'Stale task', severity: 'low', scope: 'task' },
  R25: { id: 'R25', name: 'Phase without children', severity: 'medium', scope: 'task' },
  R26: { id: 'R26', name: 'Duplicate task name', severity: 'medium', scope: 'task' },
  R27: { id: 'R27', name: 'No description', severity: 'info', scope: 'task' },
  R28: { id: 'R28', name: 'Sub-day duration over multiple days', severity: 'medium', scope: 'task' },
  R29: { id: 'R29', name: 'Summary task has its own links', severity: 'medium', scope: 'task' },
  R30: { id: 'R30', name: "Summary dates don't cover its tasks", severity: 'medium', scope: 'task' },
  R31: { id: 'R31', name: 'Standard phases missing', severity: 'medium', scope: 'schedule' },
  R32: { id: 'R32', name: 'Key milestones missing', severity: 'low', scope: 'schedule' },
  R33: { id: 'R33', name: "Milestone name doesn't say what becomes true", severity: 'low', scope: 'task' },
  R34: { id: 'R34', name: 'Ongoing task books someone full-time', severity: 'low', scope: 'task' },
  R35: { id: 'R35', name: 'Heading over a single task', severity: 'low', scope: 'task' },
  R36: { id: 'R36', name: 'Heading with too many tasks directly under it', severity: 'low', scope: 'task' },
  R37: { id: 'R37', name: 'Work starting soon with no one named', severity: 'medium', scope: 'task' },
  R38: { id: 'R38', name: 'Bottleneck task', severity: 'info', scope: 'task' },
  R40: { id: 'R40', name: 'Sprint left open after its end', severity: 'low', scope: 'schedule' },
  R41: { id: 'R41', name: "Dates don't follow a link", severity: 'high', scope: 'task' },
  R42: { id: 'R42', name: 'Tasks longer than one reporting period', severity: 'medium', scope: 'task' },
};

const MAX_DEDUCTION: Record<Severity, number> = { critical: 25, high: 12, medium: 6, low: 2, info: 0 };
/** Full deduction once this fraction of leaf tasks is affected; linear below. */
const FULL_DEDUCTION_FRACTION = 0.2;

/** Strong milestone signals: the word itself, or a numbered gate. */
const MILESTONE_NAME = /\bmilestone\b|\bgate\s*-?\s*\d/i;
/** A past-participle outcome (or an event that is itself a state) — what a milestone name should state */
const MILESTONE_OUTCOME = /\b(approved|accepted|signed[\s-]?off|completed?|done|delivered|awarded|received|issued|passed|closed|started|kicked[\s-]?off|launched|live|achieved|reached|ready|agreed|confirmed|handed[\s-]?over|released|deployed|submitted|finished|opened|decided)\b/i;
/** Weaker signals that only count when the task is not also described as work. */
const MILESTONE_EVENT = /\b(sign[\s-]?off|acceptance|go[\s-]?live|approval)\b/i;
const WORK_VERB = /\b(review|test|testing|execution|cutover|preparation|remediation|configuration|migration|training|support|development|build)\b/i;
export const BUFFER_NAME = /\b(buffer|reserve|contingency|float)\b/i;
/** A name that begins as slack ("Buffer before …") or as a work verb ("Approve …", "Review …") */
const SLACK_OR_WORK_FIRST = /^\s*(buffer|reserve|contingency|float|approve|review|prepare|draft|submit)\b/i;
/** The baseline Propose fixes saves before applying, so Undo can restore dates. It is the review's
 *  own safety copy, not the PM's: it never counts as "a baseline is saved" (R18) or as the plan to
 *  measure drift against (R19) — that made the review flag the moves its own fixes made (UAT 2026-10-17). */
export const PRE_REVIEW_BASELINE_NAME = 'Pre-review baseline';
/** Level-of-effort work that runs alongside the plan (DCMA treats it separately): never "too long". */
const LEVEL_OF_EFFORT = /\b(status report|project management|pmo|governance|recurring|weekly|meetings?|stand-?ups?|hypercare|warranty)\b/i;
const LEGEND_WORDS = new Set(['delayed', 'ahead', 'completed', 'complete', 'not started', 'on track', 'in progress', 'pending', 'done', 'status', 'legend']);
const CELL_REF = /\b[A-Z]{1,3}\d{1,5}(:[A-Z]{1,3}\d{1,5})?\b/;
const PHASE_CODE = /^[A-Za-z]{1,3}\d{0,3}$/;
/** A heading named only by a 2–3 capital-letter code ("PG") is a spreadsheet leftover (R22, 1.10) */
const HEADING_CODE = /^[A-Z]{2,3}$/;
/** …unless the code is a real phase name people use (user, 2026-10-17): these are never flagged */
const PHASE_ACRONYMS = new Set([
  'UAT', 'SIT', 'QA', 'QC', 'PMO', 'PM', 'IT', 'HR', 'BA', 'DR', 'GO', 'ERP', 'CRM', 'API', 'SAP', 'CRP',
  'POC', 'MVP', 'BAU', 'UX', 'UI', 'DEV', 'OPS', 'SOW', 'RFP', 'CAB', 'OAT', 'ORT', 'PIR', 'ETL', 'BI',
  'AI', 'ML', 'SEO', 'FAT', 'SAT', 'IQ', 'OQ', 'PQ', 'KYC', 'AML',
  'OCM', 'KPI', 'SLA', 'NFR', 'CI', 'CD', 'DBA', 'HSE', 'EHS', 'GIS', 'FIN',
]);
const HARD_CONSTRAINTS = new Set(['MSO', 'MFO', 'SNLT', 'FNLT']);
const DONE_STATUSES = new Set(['completed', 'cancelled']);

const DAY_MS = 86_400_000;
const LONG_TASK_WORKING_DAYS = 44;
const EXCESSIVE_FLOAT_DAYS = 44;
const LONG_LAG_DAYS = 10;
const STALE_DAYS = 14;
const DRIFT_DAYS = 5;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function ymd(s?: string | null): string | null {
  if (!s) return null;
  const m = String(s).match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : null;
}

function toDate(s?: string | null): Date | null {
  const d = ymd(s);
  return d ? new Date(`${d}T00:00:00Z`) : null;
}

function todayYmd(today: Date): string {
  return today.toISOString().slice(0, 10);
}

/** Calendar days between two YYYY-MM-DD strings, inclusive of the end day (a one-day task spans 1). */
export function calendarDaySpan(start: string, end: string): number {
  const a = toDate(start)!.getTime();
  const b = toDate(end)!.getTime();
  return Math.max(1, Math.round((b - a) / DAY_MS) + 1);
}

/** Working days between two YYYY-MM-DD strings, both counted (Mon–Fri unless a calendar is given). */
export function workingDaySpan(start: string, end: string, isWorking: IsWorking = weekdaysOnly): number {
  const a = toDate(start)!;
  const b = toDate(end)!;
  if (b < a) return 0;
  return workingDaysAfter(a, b, isWorking) + (isWorking(a) ? 1 : 0);
}

function norm(s?: string | null): string {
  return (s || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function nameSaysMilestone(name?: string | null): boolean {
  const n = name || '';
  // Slack in front of a gate ("Buffer before Gate 1 Approved") and the work a split makes ("Approve
  // Gate 3 Deliverables") are not the gate: read as milestones they drew a buffer and a split of their
  // own on every Apply (UAT 2026-10-17: "Buffer before Buffer before …"). Only a name that STARTS
  // that way — "Contingency plan approved" is still a milestone.
  if (SLACK_OR_WORK_FIRST.test(n)) return false;
  if (MILESTONE_NAME.test(n)) return true;
  return MILESTONE_EVENT.test(n) && !WORK_VERB.test(n);
}

export function isMilestoneLike(t: ReviewTask): boolean {
  return !!t.isMilestone || nameSaysMilestone(t.name);
}

function pct(n: number, total: number): string {
  return total === 0 ? '0' : String(Math.round((n / total) * 100));
}

/** The verb (or phrase) that agrees with a count: agree(1, 'feeds', 'feed') → 'feeds' */
function agree(n: number, one: string, many: string): string { return n === 1 ? one : many; }

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

function listNames(tasks: ReviewTask[], max = 3): string {
  const names = tasks.slice(0, max).map(t => `'${t.name}'`);
  const rest = tasks.length - names.length;
  return rest > 0 ? `${names.join(', ')} and ${rest} more` : names.join(', ');
}

interface Graph {
  all: ReviewTask[];
  leaves: ReviewTask[];
  summaries: ReviewTask[];
  byId: Map<string, ReviewTask>;
  childrenOf: Map<string, ReviewTask[]>;
  successorsOf: Map<string, string[]>;
  dependencyCount: number;
  leafIds: Set<string>;
}

function buildGraph(tasks: ReviewTask[]): Graph {
  const byId = new Map<string, ReviewTask>();
  const childrenOf = new Map<string, ReviewTask[]>();
  const successorsOf = new Map<string, string[]>();
  let dependencyCount = 0;

  for (const t of tasks) byId.set(t.id, t);
  for (const t of tasks) {
    if (t.parentTaskId && byId.has(t.parentTaskId)) {
      if (!childrenOf.has(t.parentTaskId)) childrenOf.set(t.parentTaskId, []);
      childrenOf.get(t.parentTaskId)!.push(t);
    }
    for (const d of t.dependencies || []) {
      if (!byId.has(d.dependencyId)) continue;
      dependencyCount++;
      if (!successorsOf.has(d.dependencyId)) successorsOf.set(d.dependencyId, []);
      successorsOf.get(d.dependencyId)!.push(t.id);
    }
  }

  const summaries = tasks.filter(t => t.isSummary || childrenOf.has(t.id));
  const summaryIds = new Set(summaries.map(t => t.id));
  const leaves = tasks.filter(t => !summaryIds.has(t.id) && !t.isRecurrenceTemplate);
  return {
    all: tasks, leaves, summaries, byId, childrenOf, successorsOf, dependencyCount,
    leafIds: new Set(leaves.map(t => t.id)),
  };
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

type RawFinding = Omit<Finding, 'pointsDeducted'>;

function make(ruleId: string, taskIds: string[], message: string): RawFinding {
  const meta = RULES[ruleId];
  return { ruleId, rule: meta.name, severity: meta.severity, taskIds, message };
}

export function evaluateRules(input: ReviewInput): { findings: RawFinding[]; skipped: SkippedRule[]; leafTaskCount: number } {
  const g = buildGraph(input.tasks);
  const findings: RawFinding[] = [];
  const skipped: SkippedRule[] = [];
  const today = todayYmd(input.today);
  const leaves = g.leaves;
  const n = leaves.length;

  const noLogic = g.dependencyCount === 0 && n >= 2;
  const profile = profileFor(input.project?.projectType, input.project?.methodology);
  const hasFloat = !!input.floatByTask && input.floatByTask.size > 0 && !noLogic;
  const isWorking = input.isWorking ?? weekdaysOnly;
  /** Working days a task's dates cover, start day counted — what the Duration column shows */
  const span = (s: string, e: string) => workingDaySpan(s, e, isWorking);

  // R03 — No logic at all
  if (noLogic) {
    findings.push(make('R03', [], `None of the ${n} tasks are linked. Critical path, float and delay forecasting are unavailable until predecessors exist.`));
    skipped.push({ ruleId: 'R01', rule: RULES.R01.name, reason: 'covered_by_R03' });
    skipped.push({ ruleId: 'R02', rule: RULES.R02.name, reason: 'covered_by_R03' });
  } else if (n >= 2) {
    // R01 — Missing predecessor (exclude the earliest-starting leaf)
    const earliest = [...leaves].sort((a, b) => (ymd(a.startDate) || '9999').localeCompare(ymd(b.startDate) || '9999') || (a.sortOrder ?? 0) - (b.sortOrder ?? 0))[0];
    // eslint-disable-next-line no-restricted-syntax -- small: one task's own links (each read once), checked against a Map
    const noPred = leaves.filter(t => t.id !== earliest?.id && (t.dependencies || []).filter(d => g.byId.has(d.dependencyId)).length === 0);
    if (noPred.length > 0 && noPred.length / n > 0.05) {
      findings.push(make('R01', noPred.map(t => t.id), `${plural(noPred.length, 'task')} (${pct(noPred.length, n)}%) ${agree(noPred.length, 'has', 'have')} no predecessor: ${listNames(noPred)}. Nothing tells the schedule what must finish first.`));
    }
    // R02 — Missing successor (exclude latest-finishing leaf and milestones)
    const latest = [...leaves].sort((a, b) => (ymd(b.endDate) || '0000').localeCompare(ymd(a.endDate) || '0000'))[0];
    const noSucc = leaves.filter(t => t.id !== latest?.id && !isMilestoneLike(t) && !(g.successorsOf.get(t.id) || []).length);
    if (noSucc.length > 0 && noSucc.length / n > 0.05) {
      findings.push(make('R02', noSucc.map(t => t.id), `${plural(noSucc.length, 'task')} ${agree(noSucc.length, 'feeds', 'feed')} nothing: ${listNames(noSucc)}. If they slip, no downstream task moves.`));
    }
  }

  // R04 — Milestone with duration
  const msWithDuration = g.all.filter(t => isMilestoneLike(t) && ymd(t.startDate) && ymd(t.endDate) && ymd(t.startDate) !== ymd(t.endDate) && !t.isSummary);
  for (const t of msWithDuration) {
    const days = Math.max(1, span(ymd(t.startDate)!, ymd(t.endDate)!));
    findings.push(make('R04', [t.id], `'${t.name}' spans ${plural(days, 'working day')}. A milestone takes zero days: it marks the point when something becomes true. Split it into the work (e.g. 'Review …', 'Approve …') and the milestone ('… Approved').`));
  }

  // R05 — Milestone not flagged
  const msUnflagged = g.all.filter(t => !t.isMilestone && nameSaysMilestone(t.name) && !t.isSummary);
  if (msUnflagged.length > 0) {
    findings.push(make('R05', msUnflagged.map(t => t.id), `${plural(msUnflagged.length, 'task')} ${agree(msUnflagged.length, 'is named as a milestone', 'are named as milestones')} but not marked as one: ${listNames(msUnflagged)}. They will not appear on the milestone timeline.`));
  }

  // R06 — Dates outside project window
  const winStart = ymd(input.project?.startDate) || ymd(input.schedule.startDate);
  const winEnd = ymd(input.project?.endDate) || ymd(input.schedule.endDate);
  if (winStart || winEnd) {
    const outside = leaves.filter(t => {
      const s = ymd(t.startDate); const e = ymd(t.endDate);
      return (winStart && s && s < winStart) || (winEnd && e && e > winEnd);
    });
    for (const t of outside) {
      const s = ymd(t.startDate); const e = ymd(t.endDate);
      const which = winStart && s && s < winStart ? `starts ${s}, project starts ${winStart}` : `ends ${e}, project ends ${winEnd}`;
      findings.push(make('R06', [t.id], `'${t.name}' ${which}.`));
    }
  }

  // R07 — Placeholder dates (3+ leaf tasks with identical start and end)
  const byDates = new Map<string, ReviewTask[]>();
  for (const t of leaves) {
    const s = ymd(t.startDate); const e = ymd(t.endDate);
    if (!s || !e || isMilestoneLike(t)) continue;
    const k = `${s}|${e}`;
    if (!byDates.has(k)) byDates.set(k, []);
    byDates.get(k)!.push(t);
  }
  for (const [k, group] of byDates) {
    if (group.length >= 3) {
      const [s, e] = k.split('|');
      findings.push(make('R07', group.map(t => t.id), `${plural(group.length, 'task')} all run ${s} to ${e}: ${listNames(group)}. These look like placeholders, not plans.`));
    }
  }

  // R08 — Status contradicts progress
  for (const t of leaves) {
    const p = Number(t.progressPercentage ?? 0);
    const st = norm(t.status);
    const e = ymd(t.endDate);
    if (st === 'completed' && p < 100) {
      findings.push(make('R08', [t.id], `'${t.name}' is Completed but shows ${p}%.`));
    } else if (isActiveWork(st) && e && e < today && p === 0) {
      findings.push(make('R08', [t.id], `'${t.name}' is ${TASK_STATUS_LABEL[st]}, ended ${e}, and shows 0%.`));
    } else if (st === 'pending' && p > 0) {
      findings.push(make('R08', [t.id], `'${t.name}' is Pending but shows ${p}%.`));
    }
  }

  // R09 — Overdue and open
  const overdue = leaves.filter(t => { const e = ymd(t.endDate); return e && e < today && !DONE_STATUSES.has(norm(t.status)); });
  for (const t of overdue) {
    findings.push(make('R09', [t.id], `'${t.name}' ended ${ymd(t.endDate)} and is still ${norm(t.status).replace('_', ' ')}.`));
  }

  // R10 — No owner
  const unowned = leaves.filter(t => !(t.assignedTo || '').trim() && !(t.assignments || []).length);
  if (unowned.length > 0) {
    findings.push(make('R10', unowned.map(t => t.id), `${unowned.length} of ${n} tasks have no owner.`));
  }

  // R11 — Owner is not a person
  const resources = input.resources || [];
  // Looked up per task: by id or login first, then by name — each the FIRST person in the list
  // that matches, as the list searches did (2026-10-09: two searches of every person per task)
  const personByIdOrUser = new Map<string, ReviewResource>();
  const personByName = new Map<string, ReviewResource>();
  for (const r of resources) {
    for (const key of [r.id, r.userId]) if (key && !personByIdOrUser.has(key)) personByIdOrUser.set(key, r);
    const name = r.name.trim().toLowerCase();
    if (!personByName.has(name)) personByName.set(name, r);
  }
  const resolveResource = (value?: string | null): ReviewResource | undefined => {
    const v = (value || '').trim();
    if (!v) return undefined;
    return personByIdOrUser.get(v) || personByName.get(v.toLowerCase());
  };
  // A generic role is a deliberate stand-in (R37 covers it); a placeholder email is no email
  const orgOwned = leaves.filter(t => { const r = resolveResource(t.assignedTo); return r && !r.isGeneric && (!r.email || isPlaceholderEmail(r.email)) && !r.userId; });
  if (orgOwned.length > 0) {
    const orgNames = [...new Set(orgOwned.map(t => resolveResource(t.assignedTo)!.name))];
    const which = orgOwned.length === 1 ? 'this task' : `these ${orgOwned.length} tasks`;
    findings.push(make('R11', orgOwned.map(t => t.id), `${orgNames.join(', ')} ${orgNames.length === 1 ? 'is' : 'are'} not linked to a person. Name who will update ${which}.`));
  }

  // R12 — Duration fields disagree
  const disagree: ReviewTask[] = [];
  let hoursLookLikeDays = 0;
  for (const t of leaves) {
    const s = ymd(t.startDate); const e = ymd(t.endDate);
    if (!s || !e) continue;
    const work = span(s, e);
    if (work < 2) continue;
    const days = Number(t.estimatedDays ?? 0);
    // with people on the task its hours are worked out from its dates, so they cannot disagree with them (this rule is about typed estimates)
    const hours = t.assignedTo || t.assignments?.length ? 0 : Number(t.estimatedDurationHours ?? 0);
    // Imports put days in the hours field as either working or calendar days
    const cal = calendarDaySpan(s, e);
    const near = (n: number) => Math.abs(hours - n) <= Math.max(1, 0.1 * n);
    let bad = false;
    if (days > 0 && Math.abs(days - work) / work > 0.5) bad = true;
    if (hours > 0 && (near(work) || near(cal))) { bad = true; hoursLookLikeDays++; }
    if (bad) disagree.push(t);
  }
  if (disagree.length > 0) {
    const hint = hoursLookLikeDays > 0 ? ` On ${hoursLookLikeDays} of them the hours field matches the calendar span, so hours probably hold days.` : '';
    findings.push(make('R12', disagree.map(t => t.id), `${plural(disagree.length, 'task')} ${agree(disagree.length, 'has an estimate', 'have estimates')} that disagree with their dates: ${listNames(disagree)}.${hint}`));
  }

  // R13 — Very long task (limit depends on the kind of project; DCMA's 44 otherwise)
  const longLimit = profile?.longTaskWorkingDays ?? LONG_TASK_WORKING_DAYS;
  const longTasks = leaves.filter(t => { const s = ymd(t.startDate); const e = ymd(t.endDate); return s && e && !isMilestoneLike(t) && !LEVEL_OF_EFFORT.test(t.name || '') && !t.recurrenceParentId && span(s, e) > longLimit; });
  if (longTasks.length > 0 && longTasks.length / Math.max(1, n) > 0.05) {
    const why = profile ? ` For ${profile.description}, work longer than ${longLimit} working days is usually broken down.` : '';
    findings.push(make('R13', longTasks.map(t => t.id), `${plural(longTasks.length, 'task')} ${agree(longTasks.length, 'runs', 'run')} longer than ${longLimit} working days as one task: ${listNames(longTasks)}.${why} Split them so progress can be measured.`));
  }

  // R14 — Hard constraints
  const hard = leaves.filter(t => t.constraintType && HARD_CONSTRAINTS.has(String(t.constraintType).toUpperCase()));
  if (hard.length > 0 && hard.length / Math.max(1, n) > 0.05) {
    findings.push(make('R14', hard.map(t => t.id), `${plural(hard.length, 'task')} ${agree(hard.length, 'has a hard date constraint', 'have hard date constraints')} that will fight the logic: ${listNames(hard)}.`));
  }

  // R15 / R16 — Float rules (need logic)
  if (hasFloat) {
    const negative = leaves.filter(t => (input.floatByTask!.get(t.id) ?? 0) < 0);
    for (const t of negative) {
      findings.push(make('R15', [t.id], `'${t.name}' has ${input.floatByTask!.get(t.id)} working days of float. The finish date is already unachievable.`));
    }
    const excessive = leaves.filter(t => (input.floatByTask!.get(t.id) ?? 0) > EXCESSIVE_FLOAT_DAYS && !isMilestoneLike(t));
    if (excessive.length > 0 && excessive.length / Math.max(1, n) > 0.05) {
      findings.push(make('R16', excessive.map(t => t.id), `${plural(excessive.length, 'task')} ${agree(excessive.length, 'has', 'have')} more than ${EXCESSIVE_FLOAT_DAYS} working days of float: ${listNames(excessive)}. Either they are unlinked or the dates are loose.`));
    }
  } else {
    skipped.push({ ruleId: 'R15', rule: RULES.R15.name, reason: 'needs_logic' });
    skipped.push({ ruleId: 'R16', rule: RULES.R16.name, reason: 'needs_logic' });
  }

  // R17 — Leads and long lags
  const laggy = g.all.filter(t => (t.dependencies || []).some(d => (d.lagDays ?? 0) < 0 || (d.lagDays ?? 0) > LONG_LAG_DAYS));
  if (laggy.length > 0) {
    findings.push(make('R17', laggy.map(t => t.id), `${plural(laggy.length, 'task')} ${agree(laggy.length, 'uses', 'use')} a lead or a lag over ${LONG_LAG_DAYS} working days: ${listNames(laggy)}. Make the wait a task so it can be tracked.`));
  }

  // R18 — No baseline
  if (input.baselineCount === 0 && n > 0) {
    findings.push(make('R18', [], 'No baseline saved. Slippage cannot be measured.'));
  }

  // R19 — Baseline drift
  if (input.baselineCount > 0 && input.latestBaselineTasks && input.latestBaselineTasks.length > 0) {
    const base = new Map(input.latestBaselineTasks.map(b => [b.taskId, b]));
    const moved = leaves.filter(t => {
      const b = base.get(t.id); const s = ymd(t.startDate); const e = ymd(t.endDate);
      const bs = ymd(b?.startDate); const be = ymd(b?.endDate);
      if (!b || !s || !e || !bs || !be) return false;
      const ds = Math.abs(workingDaysAfter(toDate(bs)!, toDate(s)!, isWorking));
      const de = Math.abs(workingDaysAfter(toDate(be)!, toDate(e)!, isWorking));
      return ds > DRIFT_DAYS || de > DRIFT_DAYS;
    });
    if (moved.length > 0 && moved.length / Math.max(1, n) > 0.2) {
      findings.push(make('R19', moved.map(t => t.id), `${moved.length} tasks have moved more than ${DRIFT_DAYS} working days from the baseline.`));
    }
  }

  // R20 — No buffer before gate (needs logic and float)
  if (hasFloat) {
    const gates = g.all.filter(t => isMilestoneLike(t) && !t.isSummary);
    const unprotected = gates.filter(gate => {
      // eslint-disable-next-line no-restricted-syntax -- small: one gate's own links (each read once)
      const preds = (gate.dependencies || []).map(d => g.byId.get(d.dependencyId)).filter(Boolean) as ReviewTask[];
      if (preds.length === 0) return false;
      // a gate right after another milestone ("X Approved" → "Gate 1 Approved") is protected by
      // whatever protects that one: a second buffer between two milestones protects nothing
      if (preds.every(p => isMilestoneLike(p))) return false;
      // a finished task has no float entry: it needs no buffer
      const allZero = preds.every(p => { const f = input.floatByTask!.get(p.id); return f !== undefined && f <= 0; });
      const hasBuffer = preds.some(p => BUFFER_NAME.test(p.name || ''));
      return allZero && !hasBuffer;
    });
    for (const gate of unprotected) {
      findings.push(make('R20', [gate.id], `Nothing protects '${gate.name}'. Every task feeding it has zero float.`));
    }
  } else {
    skipped.push({ ruleId: 'R20', rule: RULES.R20.name, reason: 'needs_logic' });
  }

  // R21 — Over-allocated owner
  if (input.overAllocations && input.overAllocations.length > 0) {
    const byResource = new Map<string, { dates: string[]; peak: number; capacity: number }>();
    for (const o of input.overAllocations) {
      if (!byResource.has(o.resourceName)) byResource.set(o.resourceName, { dates: [], peak: 0, capacity: o.capacity });
      const r = byResource.get(o.resourceName)!;
      r.dates.push(o.date);
      r.peak = Math.max(r.peak, o.demand);
    }
    // Looked up once, not per person (2026-10-09): people by name (the first with that name, as a
    // .find would), and the tasks by who they are assigned to (as written, and lower-cased)
    const resourceByName = new Map<string, ReviewResource>();
    for (const r of resources) {
      const k = r.name.trim().toLowerCase();
      if (!resourceByName.has(k)) resourceByName.set(k, r);
    }
    const assigned = leaves.filter(t => (t.assignedTo || '').trim());
    const leavesByAssignee = groupBy(assigned, t => (t.assignedTo || '').trim());
    const leavesByAssigneeLower = groupBy(assigned, t => (t.assignedTo || '').trim().toLowerCase());
    const leafOrder = new Map(leaves.map((t, i) => [t, i]));
    for (const [name, info] of byResource) {
      const lower = name.trim().toLowerCase();
      const res = resourceByName.get(lower);
      // assigned by name, or by the person's id or login — each task once, in plan order
      const hits = new Set(leavesByAssigneeLower.get(lower) ?? []);
      if (res) {
        for (const t of leavesByAssignee.get(res.id) ?? []) hits.add(t);
        if (res.userId) for (const t of leavesByAssignee.get(res.userId) ?? []) hits.add(t);
      }
      // eslint-disable-next-line no-restricted-syntax -- this person's own tasks put back in plan order (a different list per person)
      const owned = [...hits].sort((x, y) => leafOrder.get(x)! - leafOrder.get(y)!);
      // eslint-disable-next-line no-restricted-syntax -- this person's own over-capacity dates (a different list per person)
      const dates = info.dates.sort();
      const pctLoad = info.capacity > 0 ? Math.round((info.peak / info.capacity) * 100) : 0;
      findings.push(make('R21', owned.map(t => t.id), `${name} peaks at ${pctLoad}% between ${dates[0]} and ${dates[dates.length - 1]} across ${plural(owned.length, 'overlapping task')}.`));
    }
  }

  // R22 — Suspicious names (tasks) + resource artefacts in the message
  const suspiciousTasks = g.all.filter(t => {
    const nm = (t.name || '').trim();
    if (!nm || /^\d+$/.test(nm) || LEGEND_WORDS.has(nm.toLowerCase()) || CELL_REF.test(nm)) return true;
    // a heading called just "PG" (leaves keep the checks above only)
    const isHeading = !!t.isSummary || (g.childrenOf.get(t.id) || []).length > 0;
    return isHeading && HEADING_CODE.test(nm) && !PHASE_ACRONYMS.has(nm);
  });
  // only people on this plan: someone else's leftover in the company list is not this plan's finding (2026-12-12)
  const onThisPlan = new Set<string>();
  for (const t of g.all) {
    const named = resolveResource(t.assignedTo);
    if (named) onThisPlan.add(named.id);
    for (const a of t.assignments || []) onThisPlan.add(a.resourceId);
  }
  const suspiciousResources = resources.filter(r => onThisPlan.has(r.id) && (cleanAssignee(r.name) !== r.name.trim() || isNotAPerson(r.name)));
  if (suspiciousTasks.length > 0 || suspiciousResources.length > 0) {
    const parts: string[] = [];
    if (suspiciousTasks.length) parts.push(`${plural(suspiciousTasks.length, 'task')} (${listNames(suspiciousTasks)})`);
    if (suspiciousResources.length) parts.push(`${plural(suspiciousResources.length, 'resource')} (${suspiciousResources.slice(0, 3).map(r => `'${r.name}'`).join(', ')})`);
    findings.push(make('R22', suspiciousTasks.map(t => t.id), `${parts.join(' and ')} look like spreadsheet leftovers: status or placeholder words, or cell references.`));
  }

  // R23 — Flat hierarchy
  if (n > 8 && g.summaries.length === 0) {
    findings.push(make('R23', [], `${n} tasks with no phases. Group them under summary tasks so the plan can be read at a glance.`));
  }

  // R24 — Stale task
  const staleCutoff = new Date(input.today.getTime() - STALE_DAYS * DAY_MS);
  const stale = leaves.filter(t => isActiveWork(norm(t.status)) && t.updatedAt && new Date(t.updatedAt) < staleCutoff);
  if (stale.length > 0) {
    findings.push(make('R24', stale.map(t => t.id), `${plural(stale.length, 'task')} in progress ${agree(stale.length, 'has', 'have')} not been touched in ${STALE_DAYS} days: ${listNames(stale)}.`));
  }

  // R25 — Phase without children
  const emptyPhases = g.all.filter(t => t.isSummary && !(g.childrenOf.get(t.id) || []).length);
  for (const t of emptyPhases) {
    findings.push(make('R25', [t.id], `Phase '${t.name}' has no tasks under it. Either add them or remove the phase.`));
  }

  // R26 — Duplicate task name (exclude recurring instances)
  const byName = new Map<string, ReviewTask[]>();
  for (const t of g.all) {
    if (t.recurrenceParentId) continue;
    const k = norm(t.name);
    if (!k) continue;
    if (!byName.has(k)) byName.set(k, []);
    byName.get(k)!.push(t);
  }
  for (const [, group] of byName) {
    if (group.length >= 2) {
      findings.push(make('R26', group.map(t => t.id), `${group.length} tasks are named '${group[0].name}'. Copy-paste rows or missing detail usually cause this. Rename so each is distinct.`));
    }
  }

  // R27 — No description
  const noDesc = leaves.filter(t => { const d = (t.description || '').trim(); return !d || PHASE_CODE.test(d); });
  if (noDesc.length > 0) {
    findings.push(make('R27', noDesc.map(t => t.id), `${noDesc.length} of ${n} tasks have no description. An owner picking one up cold will not know what done looks like.`));
  }

  // R28 — Sub-day duration over multiple days
  const subDay = leaves.filter(t => { const s = ymd(t.startDate); const e = ymd(t.endDate); const d = Number(t.estimatedDays ?? 0); return s && e && d > 0 && d < 1 && span(s, e) >= 2; });
  for (const t of subDay) {
    findings.push(make('R28', [t.id], `'${t.name}' is estimated at ${t.estimatedDays} days but runs ${ymd(t.startDate)} to ${ymd(t.endDate)}. Hours and days were probably swapped on import.`));
  }

  // R29 — Summary task has its own links. Links belong on the work inside a phase; a link
  // on the phase itself hides which task really drives the dates.
  const linkedSummaries = g.summaries.filter(t => (t.dependencies || []).some(d => g.byId.has(d.dependencyId)) || (g.successorsOf.get(t.id) || []).length > 0);
  for (const t of linkedSummaries) {
    findings.push(make('R29', [t.id], `Summary task '${t.name}' has its own predecessor or successor. Put the link on the task inside it that actually drives the date, so the critical path stays accurate.`));
  }

  // R30 — Summary dates don't cover its tasks
  for (const s of g.summaries) {
    const ss = ymd(s.startDate); const se = ymd(s.endDate);
    if (!ss || !se) continue;
    // eslint-disable-next-line no-restricted-syntax -- this summary's own children (each task sits under one summary, so all summaries together read the plan once)
    const kids = (g.childrenOf.get(s.id) || []).filter(c => ymd(c.startDate) && ymd(c.endDate));
    if (kids.length === 0) continue;
    // earliest start and latest finish (plain string order, as a default sort gives)
    const minStart = kids.reduce((m, c) => { const d = ymd(c.startDate)!; return d < m ? d : m; }, ymd(kids[0].startDate)!);
    const maxEnd = kids.reduce((m, c) => { const d = ymd(c.endDate)!; return d > m ? d : m; }, ymd(kids[0].endDate)!);
    if (minStart < ss || maxEnd > se) {
      findings.push(make('R30', [s.id], `Summary task '${s.name}' runs ${ss} to ${se}, but the tasks under it run ${minStart} to ${maxEnd}. A summary should span exactly its tasks.`));
    }
  }

  // R31 / R32 — Standard phases and key milestones for this kind of project. Matched on task
  // names, deterministic. Skipped for tiny plans and for types without a profile yet.
  if (profile && n >= 5) {
    const missingPhases = findMissingPhases(g.all, profile, input.sprintCount ?? 0);
    if (missingPhases.length > 0) {
      findings.push(make('R31', [], `For ${profile.description}, a plan usually covers ${profile.phases.map(p => p.label).join(', ')}. No task looks like ${missingPhases.join(', ')}. Add ${missingPhases.length === 1 ? 'it' : 'them'} as phases, or rename tasks so the plan says where that work happens.`));
    }
    const missingMilestones = findMissingMilestones(g.all, profile);
    if (missingMilestones.length > 0) {
      findings.push(make('R32', [], `For ${profile.description}, expected milestones include ${profile.milestones.map(m => m.label).join(', ')}. None found for ${missingMilestones.join(', ')}. Add ${missingMilestones.length === 1 ? 'it as a milestone' : 'them as milestones'} (zero days, named as the outcome — e.g. 'Design Approved').`));
    }
  }

  // R33 — A milestone's name should say what becomes true ("Inception Report Approved"), not an
  // activity or a label ("Acceptance", "Gate 1", "Sign-off"). Tasks are verb + object; milestones
  // are object + past participle (user's rule, 2026-09-29).
  const vague = g.all.filter(t => !t.isSummary && !!t.isMilestone && !MILESTONE_OUTCOME.test(t.name || ''));
  if (vague.length > 0) {
    findings.push(make('R33', vague.map(t => t.id), `${plural(vague.length, 'milestone')} ${vague.length === 1 ? "doesn't" : "don't"} say what becomes true: ${listNames(vague)}. Name a milestone as the outcome — '<thing> Approved', '<thing> Accepted', 'Go-Live Complete'.`));
  }

  // R34 — Reporting, meetings and oversight that run for a month or more rarely take someone's
  // whole week, but with no % on the person they count as 100% in workload and the Gantt's
  // Conflicts (NSWMA: "Weekly status report and RAID review" kept the PM at 100%+ for 20 weeks).
  const fullTimeOverhead = g.leaves.filter(t => {
    if (t.isMilestone) return false;
    const s = ymd(t.startDate);
    const e = ymd(t.endDate);
    if (!s || !e || span(s, e) < ONGOING_MIN_DAYS || !ONGOING_WORK.test(t.name || '')) return false;
    const people = t.assignments || [];
    if (people.length > 0) return people.some(a => (a.allocationPct ?? 100) >= 100);
    return !!(t.assignedTo || '').trim();
  });
  if (fullTimeOverhead.length > 0) {
    findings.push(make('R34', fullTimeOverhead.map(t => t.id), `${plural(fullTimeOverhead.length, 'ongoing task')} ${fullTimeOverhead.length === 1 ? 'books' : 'book'} someone full-time for a month or more: ${listNames(fullTimeOverhead)}. Reporting, meetings and oversight take part of a week — add the person on the task with a % (e.g. 10–20%) so workload and Conflicts show their real load.`));
  }

  // R35 / R36 — How much sits directly under a heading. No standard sets a number, but a heading
  // over one task adds nothing, and more than ~15 lines under one heading is hard to read — the
  // usual guidance is about 3–10 (user discussion, 2026-09-29).
  const single = g.summaries.filter(s => (g.childrenOf.get(s.id) || []).length === 1);
  if (single.length > 0) {
    findings.push(make('R35', single.map(t => t.id), `${plural(single.length, 'heading')} ${single.length === 1 ? 'has' : 'have'} only one task under ${single.length === 1 ? 'it' : 'them'}: ${listNames(single)}. A heading over one task adds nothing — move the task up a level and remove the heading, or group more of the related work under it.`));
  }
  const crowded = g.summaries.filter(s => (g.childrenOf.get(s.id) || []).length > MAX_DIRECT_CHILDREN);
  if (crowded.length > 0) {
    findings.push(make('R36', crowded.map(t => t.id), `${plural(crowded.length, 'heading')} ${crowded.length === 1 ? 'has' : 'have'} more than ${MAX_DIRECT_CHILDREN} tasks directly under ${crowded.length === 1 ? 'it' : 'them'}: ${crowded.slice(0, 3).map(s => `'${s.name}' (${(g.childrenOf.get(s.id) || []).length})`).join(', ')}${crowded.length > 3 ? ` and ${crowded.length - 3} more` : ''}. Split the work into sub-phases (about 3–10 tasks each) so the plan can be read at a glance — select the tasks and use Group.`));
  }

  // R37 — Work about to start (or already started) that is still on a generic role: someone
  // has to be named before it begins (user's rule, 2026-10-01: two weeks' notice).
  const genericIds = new Set((input.resources || []).filter(r => r.isGeneric).map(r => r.id));
  if (genericIds.size > 0) {
    const soon = new Date(input.today.getTime() + GENERIC_NOTICE_DAYS * DAY_MS).toISOString().slice(0, 10);
    const unstaffed = g.leaves.filter(t => {
      const s = ymd(t.startDate);
      if (!s || s > soon || DONE_STATUSES.has(norm(t.status))) return false;
      return genericIds.has((t.assignedTo || '').trim()) || (t.assignments || []).some(a => genericIds.has(a.resourceId));
    });
    if (unstaffed.length > 0) {
      findings.push(make('R37', unstaffed.map(t => t.id), `${plural(unstaffed.length, 'task')} ${unstaffed.length === 1 ? 'starts' : 'start'} within ${GENERIC_NOTICE_DAYS / 7} weeks and ${unstaffed.length === 1 ? 'is' : 'are'} still on a generic role: ${listNames(unstaffed)}. Name the person who will do the work — Team tab › Unfilled demand › Replace.`));
    }
  }

  // R38 — Bottleneck: an open task that many open tasks wait on directly. If it slips, they all do.
  const isOpen = (t?: ReviewTask) => !!t && !DONE_STATUSES.has(norm(t.status)) && g.leafIds.has(t.id);
  const waitingOn = (id: string) => (g.successorsOf.get(id) || []).filter(sid => isOpen(g.byId.get(sid)));
  const bottlenecks = g.leaves
    .filter(t => isOpen(t) && waitingOn(t.id).length >= BOTTLENECK_SUCCESSORS)
    .sort((a, b) => waitingOn(b.id).length - waitingOn(a.id).length);
  if (bottlenecks.length > 0) {
    findings.push(make('R38', bottlenecks.map(t => t.id), `${plural(bottlenecks.length, 'task')} ${bottlenecks.length === 1 ? 'has' : 'have'} ${BOTTLENECK_SUCCESSORS} or more tasks waiting directly on ${bottlenecks.length === 1 ? 'it' : 'them'}: ${bottlenecks.slice(0, 3).map(t => `'${t.name}' (${waitingOn(t.id).length} waiting)`).join(', ')}${bottlenecks.length > 3 ? ` and ${bottlenecks.length - 3} more` : ''}. If one slips, everything after it slips — start it early, put your strongest people on it, or protect it with a buffer.`));
  }

  // R40 — A sprint still open more than five working days after it ended
  const staleSprints = (input.sprints || []).filter(sp => {
    const end = ymd(sp.endDate);
    if (!end || end >= today || ['completed', 'cancelled', 'closed'].includes(norm(sp.status))) return false;
    return workingDaySpan(end, today, isWorking) - 1 > SPRINT_GRACE_WORKING_DAYS;
  });
  if (staleSprints.length > 0) {
    findings.push(make('R40', [], `${plural(staleSprints.length, 'sprint')} ended more than ${SPRINT_GRACE_WORKING_DAYS} working days ago but ${staleSprints.length === 1 ? 'is' : 'are'} still open: ${staleSprints.slice(0, 3).map(sp => `'${sp.name}'`).join(', ')}${staleSprints.length > 3 ? ` and ${staleSprints.length - 3} more` : ''}. Complete ${staleSprints.length === 1 ? 'it' : 'them'} (Sprints tab) so unfinished work moves on and velocity stays accurate.`));
  }

  // R41 — A task's dates break a link it has (it starts before what it waits for has finished).
  // Fixing anything that re-flows the plan makes the dates follow these links, which can move a
  // lot (U61, 2026-10-20: 4 new links moved 21 tasks up to 89 days).
  const broken = linksDatesBreak(g.all);
  if (broken.length > 0) {
    const tasksAffected = [...new Map(broken.map(b => [b.task.id, b.task])).values()];
    const ex = broken[0];
    findings.push(make('R41', tasksAffected.map(t => t.id), `${plural(broken.length, 'link')} ${agree(broken.length, "isn't", "aren't")} followed by the dates, for example '${ex.task.name}' starts before '${ex.waitsFor.name}' finishes. Any fix that re-plans the dates will move these tasks; check the links or the dates first.`));
  }

  if (input.periodRule) findings.push(...periodRuleFindings(leaves, input.periodRule, span));

  return { findings, skipped, leafTaskCount: n };
}

/** Planned effort: the hours of the people on the task (Duration × Units × hours per day, worked out when the plan is read), else the task's Work (the total of its one main person, or a typed note when nobody is on it) */
function plannedEffortHours(t: ReviewTask): number {
  const listed = (t.assignments || []).reduce((sum, a) => sum + Number(a.hoursPlanned ?? 0), 0);
  return listed > 0 ? listed : Number(t.estimatedDurationHours ?? 0);
}

/** People the effort is shared between (one when no one is booked): the hours limit is what ONE person can do in a period */
function peopleOn(t: ReviewTask): number {
  return Math.max(1, (t.assignments || []).length);
}

/**
 * R42 — one finding per task longer than a reporting period, by working days OR planned effort hours.
 * Left out: phases and templates (not leaves), milestones, zero-length rows, finished tasks, recurring and
 * level-of-effort work (the same exemptions as R13), and tasks the PM marked "Cannot be split".
 */
function periodRuleFindings(leaves: ReviewTask[], rule: PeriodRuleInput, span: (s: string, e: string) => number): RawFinding[] {
  const accepted = new Set(rule.exceptionTaskIds);
  const out: RawFinding[] = [];
  for (const t of leaves) {
    if (accepted.has(t.id) || isMilestoneLike(t) || DONE_STATUSES.has(norm(t.status)) || t.recurrenceParentId || LEVEL_OF_EFFORT.test(t.name || '')) continue;
    const s = ymd(t.startDate);
    const e = ymd(t.endDate);
    const days = s && e ? span(s, e) : Number(t.estimatedDays ?? 0);
    const hours = plannedEffortHours(t);
    const people = peopleOn(t);
    const each = Math.round((hours / people) * 10) / 10;
    const tooLong = days > rule.limitDays;
    const tooMuch = each > rule.limitHours;
    if (!tooLong && !tooMuch) continue;
    const parts: string[] = [];
    if (tooLong) parts.push(`it runs ${plural(days, 'working day')}, and one reporting period (${rule.periodLabel}) allows ${plural(rule.limitDays, 'working day')}`);
    if (tooMuch) parts.push(`its planned effort is ${hours} hours${people > 1 ? ` for ${people} people (${each} each)` : ''}, and one reporting period allows ${rule.limitHours} hours per person`);
    const fix = tooMuch && !tooLong ? (people > 1 ? 'Split the work by deliverable.' : 'Add people or split the work by deliverable.') : 'Split it by deliverable, so each piece can finish and be reported inside one period.';
    out.push(make('R42', [t.id], `'${t.name}': ${parts.join('; ')}. ${fix}`));
  }
  return out;
}

/** The re-plan keeps these where they are (ScheduleRecomputeService: completed, started or finished, a fixed date) */
function stays(t: ReviewTask): boolean {
  const c = String(t.constraintType || '').toUpperCase();
  return norm(t.status) === 'completed' || norm(t.status) === 'cancelled' || !!t.actualStartDate || !!t.actualEndDate
    || ((c === 'MSO' || c === 'MFO') && !!t.constraintDate);
}

/**
 * Links the plan's own dates don't follow AND the re-plan would enforce: finish-to-start where the
 * task starts on or before the day what it waits for finishes, start-to-start before it starts,
 * finish-to-finish before it finishes — between tasks (not summary rows, which the re-plan doesn't
 * schedule), for a task the re-plan would move. Links with a lead or lag are left out (R17).
 */
export function linksDatesBreak(tasks: ReviewTask[]): Array<{ task: ReviewTask; waitsFor: ReviewTask; type: string }> {
  const byId = new Map(tasks.map(t => [t.id, t]));
  const parents = new Set(tasks.map(t => t.parentTaskId).filter((p): p is string => !!p));
  const isSummary = (t: ReviewTask) => !!t.isSummary || parents.has(t.id);
  const out: Array<{ task: ReviewTask; waitsFor: ReviewTask; type: string }> = [];
  for (const t of tasks) {
    if (isSummary(t) || stays(t)) continue;
    for (const d of t.dependencies || []) {
      const p = byId.get(d.dependencyId);
      if (!p || isSummary(p) || (d.lagDays ?? 0) !== 0) continue;
      const type = (d.dependencyType || 'FS').toUpperCase();
      if (datesBreak(type, t, p)) out.push({ task: t, waitsFor: p, type });
    }
  }
  return out;
}

/** One link's own test: does the task's date come too early for what it waits for? */
function datesBreak(type: string, t: ReviewTask, p: ReviewTask): boolean {
  const ts = ymd(t.startDate); const te = ymd(t.endDate); const ps = ymd(p.startDate); const pe = ymd(p.endDate);
  if (type === 'SS') return !!(ts && ps && ts < ps);
  if (type === 'FF') return !!(te && pe && te < pe);
  if (type === 'FS') return !!(ts && pe && ts <= pe);
  return false;
}

/** R38: this many open tasks waiting directly on one task */
const BOTTLENECK_SUCCESSORS = 4;
/** R40: a sprint may stay open this many working days after its end */
const SPRINT_GRACE_WORKING_DAYS = 5;

/** R37: name a real person this many calendar days before a task starts */
const GENERIC_NOTICE_DAYS = 14;

/** R36: more than this many tasks directly under one heading */
const MAX_DIRECT_CHILDREN = 15;

/** R34: a task this long that sounds like reporting, meetings or oversight */
/** "A month or more", in working days */
const ONGOING_MIN_DAYS = 20;
const ONGOING_WORK = /\b(status (reports?|updates?|meetings?)|raid|stand-?ups?|check-?ins?|governance|steering|project management|pmo|recurring|weekly|fortnightly|bi-?weekly|monthly|progress (reports?|meetings?)|reporting|coordination|oversight)\b/i;

/**
 * Standard phases of the profile that no task covers. Phases are work, so only
 * non-milestone tasks count — a "UAT sign-off" milestone doesn't mean the testing itself
 * is planned. Sprints set up on the project count as the Sprints phase. Shared by R31 and
 * the fix proposer, so the review and its suggestions always agree.
 */
export function findMissingPhases(tasks: ReviewTask[], profile: DomainProfile, sprintCount = 0): string[] {
  const names = tasks.filter(t => !isMilestoneLike(t)).map(t => t.name || '');
  return profile.phases
    .filter(p => !(p.label === 'Sprints' && sprintCount > 0))
    .filter(p => !names.some(nm => matchesAny(nm, p.patterns)))
    .map(p => p.label);
}

/** Key milestones of the profile that no milestone-like task covers (R32). */
export function findMissingMilestones(tasks: ReviewTask[], profile: DomainProfile): string[] {
  const names = tasks.filter(t => isMilestoneLike(t)).map(t => t.name || '');
  return profile.milestones
    .filter(m => !names.some(nm => matchesAny(nm, m.patterns)))
    .map(m => m.label);
}

// ---------------------------------------------------------------------------
// Score
// ---------------------------------------------------------------------------

export function bandFor(score: number): Band {
  if (score >= 90) return 'fit_for_control';
  if (score >= 70) return 'controllable';
  if (score >= 40) return 'needs_work';
  return 'tracking_sheet';
}

export const BAND_LABELS: Record<Band, string> = {
  tracking_sheet: 'Tracking sheet',
  needs_work: 'Needs work',
  controllable: 'Controllable',
  fit_for_control: 'Fit for control',
};

/**
 * Deduct per rule (not per finding): findings of one rule are pooled, the affected
 * fraction of leaf tasks scales the deduction, and each rule is capped at its maximum.
 */
export function scoreFindings(raw: RawFinding[], leafTaskCount: number): { score: number; findings: Finding[] } {
  const byRule = new Map<string, RawFinding[]>();
  for (const f of raw) {
    if (!byRule.has(f.ruleId)) byRule.set(f.ruleId, []);
    byRule.get(f.ruleId)!.push(f);
  }

  let total = 0;
  const deductions = new Map<string, number>();
  for (const [ruleId, group] of byRule) {
    const meta = RULES[ruleId];
    const max = MAX_DEDUCTION[meta.severity];
    if (max === 0) { deductions.set(ruleId, 0); continue; }
    let d: number;
    if (meta.scope === 'schedule') {
      d = max;
    } else {
      const affected = new Set(group.flatMap(f => f.taskIds)).size;
      const fraction = leafTaskCount > 0 ? affected / leafTaskCount : 0;
      d = Math.min(max, max * (fraction / FULL_DEDUCTION_FRACTION));
    }
    d = Math.round(d * 10) / 10;
    deductions.set(ruleId, d);
    total += d;
  }

  const score = Math.max(0, Math.min(100, Math.round(100 - total)));

  // Attribute a rule's deduction to its findings proportionally by task count (or evenly).
  const findings: Finding[] = raw.map(f => {
    const group = byRule.get(f.ruleId)!;
    const ruleDeduction = deductions.get(f.ruleId) ?? 0;
    const groupTasks = group.reduce((s, x) => s + Math.max(1, x.taskIds.length), 0);
    const share = groupTasks > 0 ? (Math.max(1, f.taskIds.length) / groupTasks) * ruleDeduction : ruleDeduction / group.length;
    return { ...f, pointsDeducted: Math.round(share * 10) / 10 };
  });

  return { score, findings };
}

const SEVERITY_ORDER: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };

export function reviewSchedule(input: ReviewInput): ReviewResult {
  const { findings: raw, skipped, leafTaskCount } = evaluateRules(input);
  const { score, findings } = scoreFindings(raw, leafTaskCount);
  findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || b.pointsDeducted - a.pointsDeducted || a.ruleId.localeCompare(b.ruleId));
  const counts: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (const f of findings) counts[f.severity]++;
  return { rulesVersion: RULES_VERSION, score, band: bandFor(score), findings, skippedRules: skipped, counts, leafTaskCount };
}
