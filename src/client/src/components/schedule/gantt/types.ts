import { PICKABLE_STATUSES, STATUS_LABEL } from '../../../utils/taskStatus';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TaskDependencyRef {
  dependencyId: string;
  dependencyType: string;
  lagDays: number;
}

export interface GanttTask {
  id: string;
  name: string;
  description?: string;
  status: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  progressPercentage?: number;
  /** @deprecated Use dependencies[] */
  dependency?: string;
  /** @deprecated Use dependencies[] */
  dependencyType?: string;
  /** @deprecated Use dependencies[] */
  dependencyLagDays?: number;
  taskType?: string;
  epicId?: string;
  acceptanceCriteria?: string;
  parentTaskId?: string;
  assignedTo?: string;
  estimatedDays?: number;
  estimatedDurationHours?: number;
  recurrenceRule?: string;
  recurrenceParentId?: string;
  isRecurrenceTemplate?: boolean;
  isMilestone?: boolean;
  sortOrder?: number;
  dependencies?: TaskDependencyRef[];
  budgetAllocated?: number;
  actualCost?: number;
  isSummary?: boolean;
  constraintType?: string;
  constraintDate?: string;
  assignments?: Array<{ id: string; resourceId: string; allocationPct: number; roleOnTask?: string; hoursPlanned?: number }>;
  /** The server's answer: % complete comes from approved hours (see utils/progressFromHours.ts) */
  progressFromHours?: boolean;
}

export interface FlatRow {
  task: GanttTask;
  level: number;
  wbs: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export const DAY_MS = 86_400_000;

export function toDate(s?: string): Date | null {
  if (!s) return null;
  // Parse YYYY-MM-DD as local date to avoid UTC timezone shift (off-by-one day)
  const parts = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (parts) {
    const d = new Date(parseInt(parts[1]), parseInt(parts[2]) - 1, parseInt(parts[3]));
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

export function daysBetween(a: Date, b: Date): number {
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / DAY_MS));
}

export function formatShortDate(d: Date, referenceYear?: number): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  if (referenceYear != null && d.getFullYear() !== referenceYear) {
    opts.year = '2-digit';
  }
  return d.toLocaleDateString(undefined, opts);
}

/**
 * Sibling order in the plan itself: sortOrder, then start date, then creation time, then
 * id — fully deterministic, so two loads of the same data can never number rows
 * differently. sortOrder is normally unique (T054); the rest only breaks legacy ties.
 * Same order as src/server/utils/scheduleRowNumbers.ts and tenant migration T054 —
 * src/server/__tests__/utils/rulesParity.test.ts feeds both the same plans: change one and
 * that test fails until both match. Undated sorts before any date (as on the server).
 */
export function compareOutlineOrder(a: GanttTask, b: GanttTask): number {
  const sa = a.sortOrder ?? 0;
  const sb = b.sortOrder ?? 0;
  if (sa !== sb) return sa - sb;
  const da = toDate(a.startDate)?.getTime() ?? -Infinity;
  const db = toDate(b.startDate)?.getTime() ?? -Infinity;
  if (da !== db) return da - db;
  const ca = String((a as { createdAt?: string }).createdAt ?? '');
  const cb = String((b as { createdAt?: string }).createdAt ?? '');
  if (ca !== cb) return ca < cb ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * Fixed row numbers, like MS Project's ID column: a task's position in the full plan
 * (everything expanded, nothing filtered, no column sort). Sorting, filtering and
 * collapsing change what is shown, never the number — so "8FS" always means the same
 * task. Pass the schedule's COMPLETE task list, not a filtered one.
 *
 * The Morning Briefing computes the same numbers server-side in
 * src/server/utils/scheduleRowNumbers.ts — if this ordering changes, change that too
 * (src/server/__tests__/utils/rulesParity.test.ts fails until both match).
 */
export function buildRowNumberMap(tasks: GanttTask[]): Map<string, number> {
  const map = new Map<string, number>();
  buildFlatRows(tasks).forEach(({ task }, idx) => map.set(task.id, idx + 1));
  return map;
}

/** Build a flat, sorted list of tasks with WBS numbers & hierarchy levels.
 *  Collapsed parents have their children omitted from the result. */
export function buildFlatRows(tasks: GanttTask[], collapsedIds?: Set<string>): FlatRow[] {
  const rows: FlatRow[] = [];
  const taskIds = new Set(tasks.map((t) => t.id));

  // Pre-build childrenOf map to avoid O(n) filter per parent
  const childrenOf = new Map<string | null, GanttTask[]>();
  for (const t of tasks) {
    const parent = (t.parentTaskId && taskIds.has(t.parentTaskId)) ? t.parentTaskId : null;
    if (!childrenOf.has(parent)) childrenOf.set(parent, []);
    childrenOf.get(parent)!.push(t);
  }

  const sortTasks = (list: GanttTask[]) => list.sort(compareOutlineOrder);

  const topLevel = sortTasks(childrenOf.get(null) || []);

  function addChildren(parentId: string, level: number, parentWbs: string) {
    if (collapsedIds?.has(parentId)) return;
    const children = sortTasks(childrenOf.get(parentId) || []);
    children.forEach((child, idx) => {
      const wbs = `${parentWbs}.${idx + 1}`;
      rows.push({ task: child, level, wbs });
      addChildren(child.id, level + 1, wbs);
    });
  }

  topLevel.forEach((task, idx) => {
    const wbs = `${idx + 1}`;
    rows.push({ task, level: 0, wbs });
    addChildren(task.id, 1, wbs);
  });

  return rows;
}

// ---------------------------------------------------------------------------
// Status / priority colors
// ---------------------------------------------------------------------------

// Bar colours derived from the status.* tokens in tailwind.config.js
// complete=#059669, active=#2563eb, not-started=#78716c (stone-500),
// cancelled=#a8a29e (stone-400), overdue=#dc2626
// bg = the pale tint behind a status label (grid pill, Excel cell); bar = the chart bar itself, a
// solid mid tone so a bar stands out on the white chart (2026-12-13); fill = the done part of the
// bar; text is dark enough to read on bar + fill (WCAG AA), also on a parent bar's stronger fill.
export const barColors: Record<string, { bg: string; bar: string; fill: string; text: string }> = {
  completed: { bg: '#dbeafe', bar: '#93c5fd', fill: '#2563eb', text: '#0b1020' },
  done: { bg: '#dbeafe', bar: '#93c5fd', fill: '#2563eb', text: '#0b1020' },
  in_progress: { bg: '#dcfce7', bar: '#86efac', fill: '#16a34a', text: '#052e16' },
  in_review: { bg: '#dcfce7', bar: '#86efac', fill: '#16a34a', text: '#052e16' },
  testing: { bg: '#dcfce7', bar: '#86efac', fill: '#16a34a', text: '#052e16' },
  late: { bg: '#fef3c7', bar: '#fcd34d', fill: '#d97706', text: '#451a03' },
  pending: { bg: '#f5f5f4', bar: '#bdb8b3', fill: '#78716c', text: '#1c1917' },
  not_started: { bg: '#f5f5f4', bar: '#bdb8b3', fill: '#78716c', text: '#1c1917' },
  blocked: { bg: '#fee2e2', bar: '#fca5a5', fill: '#dc2626', text: '#1a0404' },
  cancelled: { bg: '#f5f5f4', bar: '#e7e5e4', fill: '#a8a29e', text: '#44403c' },
};

/** A bar on the critical path while "Critical path" is switched on: red, whatever its status */
export const criticalBarColors = { bg: '#fef2f2', bar: '#fca5a5', fill: '#dc2626', text: '#1a0404' };

/** The task statuses a person can pick, once each, in order — the colour key and the status filter.
 *  (In Review, Testing and Cancelled are no longer offered; tasks that still have them show as On Track / Cancelled.) */
export const TASK_STATUSES = PICKABLE_STATUSES;

export const statusLabels = STATUS_LABEL;

// Priority dot colours mapped to risk.* design tokens from tailwind.config.js
export const priorityDot: Record<string, string> = {
  urgent: 'bg-risk-critical',
  high: 'bg-risk-high',
  medium: 'bg-risk-medium',
  low: 'bg-risk-low',
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const ROW_H = 36;
export const HEADER_H = 52;
export const VIRTUALIZE_THRESHOLD = 100;
export const OVERSCAN = 15;
export const TABLE_DEFAULT_W = 720;
export const TABLE_MIN_W = 200;
export const TABLE_MAX_W = 1100;

// ---------------------------------------------------------------------------
// Gantt left-panel column definitions (for resizable columns)
// ---------------------------------------------------------------------------

export interface GanttColDef {
  key: string;
  label: string;
  defaultWidth: number;
  minWidth: number;
  resizable: boolean;
  /** Fixed columns cannot be resized and ignore width state */
  fixed?: boolean;
  /** If true, column cannot be hidden via column picker */
  alwaysVisible?: boolean;
  /** Shown only on a project schedule (shared Table column state) and only when ticked: needs the plan's critical path / baseline / cost data */
  planOnly?: boolean;
}

export const GANTT_COLUMNS: GanttColDef[] = [
  { key: 'rowNum',    label: '#',        defaultWidth: 68,  minWidth: 30,  resizable: false, fixed: true, alwaysVisible: true },
  { key: 'name',      label: 'Task Name',defaultWidth: 250, minWidth: 120, resizable: true, alwaysVisible: true },
  { key: 'pred',      label: 'Pred',     defaultWidth: 72,  minWidth: 40,  resizable: true },
  { key: 'succ',      label: 'Succ',     defaultWidth: 72,  minWidth: 40,  resizable: true },
  // Total slack (float) in working days, from the critical-path calculation (U69)
  { key: 'slack',     label: 'Slack',    defaultWidth: 72,  minWidth: 40,  resizable: true },
  { key: 'start',     label: 'Start',    defaultWidth: 80,  minWidth: 60,  resizable: true },
  { key: 'end',       label: 'End',      defaultWidth: 80,  minWidth: 60,  resizable: true },
  { key: 'dur',       label: 'Dur',      defaultWidth: 64,  minWidth: 36,  resizable: true },
  { key: 'work',      label: 'Work',     defaultWidth: 72,  minWidth: 40,  resizable: true },
  { key: 'pct',       label: '%',        defaultWidth: 64,  minWidth: 36,  resizable: true },
  { key: 'priority',  label: 'Priority', defaultWidth: 88,  minWidth: 50,  resizable: true },
  { key: 'assigned',  label: 'Assigned', defaultWidth: 96,  minWidth: 60,  resizable: true },
  { key: 'status',    label: 'Status',   defaultWidth: 84,  minWidth: 50,  resizable: true },
  { key: 'notes',     label: 'Notes',    defaultWidth: 120, minWidth: 60,  resizable: true },
  // Columns that used to exist only in the Table (extraColumns.ts): off until ticked in the Columns menu
  { key: 'actualStartDate', label: 'Act Start', defaultWidth: 80, minWidth: 60, resizable: true, planOnly: true },
  { key: 'actualEndDate', label: 'Act Finish', defaultWidth: 80, minWidth: 60, resizable: true, planOnly: true },
  { key: 'earlyStart', label: 'Early Start', defaultWidth: 84, minWidth: 60, resizable: true, planOnly: true },
  { key: 'earlyFinish', label: 'Early Finish', defaultWidth: 84, minWidth: 60, resizable: true, planOnly: true },
  { key: 'lateStart', label: 'Late Start', defaultWidth: 84, minWidth: 60, resizable: true, planOnly: true },
  { key: 'lateFinish', label: 'Late Finish', defaultWidth: 84, minWidth: 60, resizable: true, planOnly: true },
  { key: 'freeFloat', label: 'Free Slack', defaultWidth: 64, minWidth: 44, resizable: true, planOnly: true },
  { key: 'critical', label: 'Critical', defaultWidth: 60, minWidth: 44, resizable: true, planOnly: true },
  { key: 'constraintType', label: 'Constraint', defaultWidth: 84, minWidth: 60, resizable: true, planOnly: true },
  { key: 'constraintDate', label: 'Constr Date', defaultWidth: 84, minWidth: 60, resizable: true, planOnly: true },
  { key: 'baselineStart', label: 'Base Start', defaultWidth: 84, minWidth: 60, resizable: true, planOnly: true },
  { key: 'baselineEnd', label: 'Base End', defaultWidth: 84, minWidth: 60, resizable: true, planOnly: true },
  { key: 'startVariance', label: 'Start Var', defaultWidth: 68, minWidth: 48, resizable: true, planOnly: true },
  { key: 'endVariance', label: 'End Var', defaultWidth: 68, minWidth: 48, resizable: true, planOnly: true },
  { key: 'baselineDuration', label: 'Base Dur', defaultWidth: 64, minWidth: 44, resizable: true, planOnly: true },
  { key: 'baselineCost', label: 'Base Cost', defaultWidth: 84, minWidth: 56, resizable: true, planOnly: true },
  { key: 'budgetAllocated', label: 'Budget', defaultWidth: 84, minWidth: 56, resizable: true, planOnly: true },
  { key: 'actualCost', label: 'Actual Cost', defaultWidth: 84, minWidth: 56, resizable: true, planOnly: true },
  { key: 'budgetVariance', label: 'Cost Var', defaultWidth: 84, minWidth: 56, resizable: true, planOnly: true },
  { key: 'wbs', label: 'WBS', defaultWidth: 64, minWidth: 44, resizable: true, planOnly: true },
  { key: 'editIcon',  label: '',         defaultWidth: 72,  minWidth: 72,  resizable: false, fixed: true, alwaysVisible: true },
];

/** Default visible columns -- show only essential columns so the name column isn't squeezed */
/** Default view of a Gantt with no Table column state (e.g. the portfolio Gantt): Duration, Start, End,
 *  Predecessor, Assigned, Status. On a project schedule the Gantt follows tableColumns.ts, whose
 *  defaults also show Successors and Total slack (Slack). */
export const DEFAULT_VISIBLE_COLS = new Set(['dur', 'start', 'end', 'pred', 'assigned', 'status']);

/** Default column order — the default view first, then the rest in their usual order */
const DEFAULT_LEAD_COLS = ['rowNum', 'name', 'dur', 'start', 'end', 'pred', 'assigned', 'status'];
export const DEFAULT_COL_ORDER = [
  ...DEFAULT_LEAD_COLS,
  ...GANTT_COLUMNS.map(c => c.key).filter(k => !DEFAULT_LEAD_COLS.includes(k)),
];

/** Auto-scroll edge zone width (px) and speed */
export const AUTO_SCROLL_EDGE = 60;
export const AUTO_SCROLL_SPEED = 12;

// ---------------------------------------------------------------------------
// Zoom / Timescale
// ---------------------------------------------------------------------------

export type ZoomLevel = 'day' | 'week' | 'month' | 'quarter' | 'year';
export type TierUnit = 'day' | 'week' | 'month' | 'quarter' | 'year';

export const ZOOM_CONFIGS: Record<ZoomLevel, { dayPx: number; lower: TierUnit; upper: TierUnit | null }> = {
  day:     { dayPx: 32,   lower: 'day',     upper: 'month' },
  week:    { dayPx: 10,   lower: 'week',    upper: 'month' },
  month:   { dayPx: 3.2,  lower: 'month',   upper: 'year' },
  quarter: { dayPx: 1.2,  lower: 'quarter', upper: 'year' },
  year:    { dayPx: 0.27, lower: 'year',    upper: null },
};

export const ZOOM_LEVELS: ZoomLevel[] = ['day', 'week', 'month', 'quarter', 'year'];
export const ZOOM_LABELS: Record<ZoomLevel, string> = { day: 'D', week: 'W', month: 'M', quarter: 'Q', year: 'Y' };

export interface TimescaleBand { label: string; left: number; width: number }
export interface Timescale { upper: TimescaleBand[]; lower: TimescaleBand[] }

export function daysBetweenRaw(a: Date, b: Date): number {
  return (b.getTime() - a.getTime()) / DAY_MS;
}

export function snapToUnitStart(d: Date, unit: TierUnit): Date {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  switch (unit) {
    case 'day':
      break;
    case 'week': {
      // ISO week: Monday
      const day = r.getDay();
      const diff = day === 0 ? -6 : 1 - day;
      r.setDate(r.getDate() + diff);
      break;
    }
    case 'month':
      r.setDate(1);
      break;
    case 'quarter':
      r.setDate(1);
      r.setMonth(Math.floor(r.getMonth() / 3) * 3);
      break;
    case 'year':
      r.setMonth(0, 1);
      break;
  }
  return r;
}

export function advanceByUnit(d: Date, unit: TierUnit): Date {
  const r = new Date(d);
  switch (unit) {
    case 'day': r.setDate(r.getDate() + 1); break;
    case 'week': r.setDate(r.getDate() + 7); break;
    case 'month': r.setMonth(r.getMonth() + 1); break;
    case 'quarter': r.setMonth(r.getMonth() + 3); break;
    case 'year': r.setFullYear(r.getFullYear() + 1); break;
  }
  return r;
}

export function getISOWeek(d: Date): number {
  const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  tmp.setUTCDate(tmp.getUTCDate() + 4 - (tmp.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  return Math.ceil(((tmp.getTime() - yearStart.getTime()) / DAY_MS + 1) / 7);
}

export function formatTierLabel(d: Date, unit: TierUnit): string {
  switch (unit) {
    case 'day': return String(d.getDate());
    case 'week': return `W${getISOWeek(d)}`;
    case 'month': return d.toLocaleDateString('en-US', { month: 'short' });
    case 'quarter': return `Q${Math.floor(d.getMonth() / 3) + 1}`;
    case 'year': return String(d.getFullYear());
  }
}

export function formatUpperLabel(d: Date, unit: TierUnit): string {
  switch (unit) {
    case 'month': return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    case 'year': return String(d.getFullYear());
    default: return formatTierLabel(d, unit);
  }
}

export function buildTier(unit: TierUnit, minDate: Date, maxDate: Date, dayPx: number, isUpper: boolean): TimescaleBand[] {
  const bands: TimescaleBand[] = [];
  let cursor = snapToUnitStart(new Date(minDate), unit);

  while (cursor <= maxDate) {
    const unitStart = new Date(Math.max(cursor.getTime(), minDate.getTime()));
    const nextUnit = advanceByUnit(new Date(cursor), unit);
    const unitEnd = new Date(Math.min(nextUnit.getTime(), maxDate.getTime()));

    const left = daysBetweenRaw(minDate, unitStart) * dayPx;
    const width = Math.max(daysBetweenRaw(unitStart, unitEnd) * dayPx, 1);

    bands.push({ label: isUpper ? formatUpperLabel(cursor, unit) : formatTierLabel(cursor, unit), left, width });
    cursor = nextUnit;
  }
  return bands;
}

export function buildTimescale(zoom: ZoomLevel, minDate: Date, maxDate: Date, dayPx: number): Timescale {
  const cfg = ZOOM_CONFIGS[zoom];
  const lower = buildTier(cfg.lower, minDate, maxDate, dayPx, false);
  const upper = cfg.upper ? buildTier(cfg.upper, minDate, maxDate, dayPx, true) : [];
  return { upper, lower };
}

// ---------------------------------------------------------------------------
// Inline editing types & constants
// ---------------------------------------------------------------------------

export type EditableField = 'name' | 'dependency' | 'startDate' | 'endDate' | 'duration' | 'estimatedDurationHours' | 'progressPercentage' | 'priority' | 'assignedTo' | 'status';
export const FIELD_ORDER: EditableField[] = ['name', 'dependency', 'startDate', 'endDate', 'duration', 'estimatedDurationHours', 'progressPercentage', 'priority', 'assignedTo', 'status'];
export const statusOptions: readonly string[] = PICKABLE_STATUSES;
export const priorityOptions = ['low', 'medium', 'high', 'urgent'];

// ---------------------------------------------------------------------------
// Filter interface
// ---------------------------------------------------------------------------

export interface GanttFilters {
  statuses: Set<string>;
  priorities: Set<string>;
  assignee: string;
  startAfter: string;
  startBefore: string;
  progressMin: number | null;
  progressMax: number | null;
}

// ---------------------------------------------------------------------------
// Health color helper
// ---------------------------------------------------------------------------

// Health colours mapped to confidence.* tokens from tailwind.config.js
export const healthColor = (health: 'satisfied' | 'in_progress' | 'at_risk') =>
  health === 'satisfied' ? '#059669' : health === 'in_progress' ? '#d97706' : '#dc2626';
