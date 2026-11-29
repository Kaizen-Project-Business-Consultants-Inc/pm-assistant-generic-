import type { WorkCalendar } from '../../../utils/workingDays';
import type { OnBulkLink } from '../BulkLinkControls';
import type { OnGroupTasks } from '../BulkGroupControls';
import type { MoveTasksUnder } from '../shared/hooks/useIndentTasks';
import type { GanttTask } from '../GanttChart';
import type { DeleteChildren } from '../../../utils/deleteSummaryChoice';
import type { ColumnKey, ColumnDef } from '../tableColumns';
import type { ColumnState } from '../../../hooks/useColumnState';
import { formatShortDate, toDate } from '../gantt/types';
import { PICKABLE_STATUSES } from '../../../utils/taskStatus';
import { SUMMARY_ROLLUP_FIELD_NAMES } from '../summaryRollup';

export type SortDir = 'asc' | 'desc';
export type GroupByField = '' | 'status' | 'priority' | 'assignedTo';
export type EditableField = 'name' | 'status' | 'priority' | 'startDate' | 'endDate' | 'progressPercentage' | 'assignedTo' | 'dependency' | 'duration' | 'budgetAllocated' | 'actualCost' | 'constraintType' | 'constraintDate' | 'notes' | 'actualStartDate' | 'actualEndDate' | 'estimatedDays' | 'estimatedDurationHours';

export interface CpmTaskData {
  taskId: string;
  ES: number;
  EF: number;
  LS: number;
  LF: number;
  /** Working days, start day counted; 0 for a milestone */
  duration?: number;
  /** Null for a completed task: no slack */
  totalFloat: number | null;
  freeFloat: number | null;
  isCritical: boolean;
}

export interface BaselineTaskVariance {
  taskId: string;
  baselineStart?: string;
  baselineEnd?: string;
  startVarianceDays?: number;
  endVarianceDays?: number;
}

export interface TableViewProps {
  tasks: GanttTask[];
  /** The schedule's complete task list, when `tasks` is filtered — row numbers come from this */
  allTasks?: GanttTask[];
  scheduleId: string;
  /** Names the Excel file; the CSV precedent falls back to 'tasks' */
  scheduleName?: string;
  onTaskClick: (task: GanttTask) => void;
  onTaskSelect?: (task: GanttTask) => void;
  activeTaskId?: string | null;
  onTaskUpdate?: (taskId: string, data: Record<string, unknown>) => void;
  onTaskReorder?: (updates: Array<{ taskId: string; sortOrder: number; parentTaskId?: string | null }>) => void;
  onQuickAdd?: (name: string) => void;
  columnState: ColumnState;
  cpmData?: { tasks: CpmTaskData[]; criticalPathTaskIds: string[]; hasLinks?: boolean };
  baselineData?: { taskVariances: BaselineTaskVariance[] };
  scheduleStartDate?: string;
  onBulkUpdate?: (taskIds: string[], field: string, value: string) => Promise<void>;
  /** Indent / outdent: move these tasks to their new parents in one save, with one Undo message */
  onMoveTasks?: MoveTasksUnder;
  onBulkDelete?: (taskIds: string[], children?: DeleteChildren) => Promise<void>;
  /** Link the selected tasks (chain / all wait on a row / a row waits on all) */
  onBulkLink?: OnBulkLink;
  /** Put the selected tasks under a new summary task */
  onGroupTasks?: OnGroupTasks;
  onDeleteTask?: (taskId: string) => void;
  onInsertAfter?: (afterTaskId: string, parentTaskId?: string) => void;
  onInsertBefore?: (beforeTaskId: string, parentTaskId?: string) => void;
  onInlineInsert?: (name: string, afterTaskId: string, parentTaskId?: string) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  undoDescription?: string;
  redoDescription?: string;
  onUndo?: () => void;
  onRedo?: () => void;
  onDuplicateTasks?: (tasks: GanttTask[]) => void;
  taskRiskMap?: Map<string, import('../../../utils/taskRiskAssessment').TaskRiskLevel>;
  /** taskId → tooltip for rows flagged Critical/High by Schedule Review */
  reviewFlagMap?: Map<string, string>;
  /** Overbooked people (U65): taskId → "Priya 140% (week of 3 Nov)" lines, while the toggle is on */
  overbookedNotes?: Map<string, string[]>;
  /** Task to bring into view and highlight (e.g. opened from the Morning Briefing) */
  focusTaskId?: string | null;
  /** Rows to keep highlighted (amber) — e.g. the tasks a Propose-fixes suggestion changes */
  highlightTaskIds?: Set<string>;
  /** Project calendar, so Duration counts working days */
  workCalendar?: WorkCalendar | null;
  /** A column heading's "Filter by …": show the toolbar filter for that field */
  onFilterColumn?: (kind: import('../columnMenu').FilterKind) => void;
}

const ON_TRACK = { bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-400' };
const NOT_STARTED = { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-600 dark:text-gray-300' };
const COMPLETED = { bg: 'bg-blue-100 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-400' };
export const barColors: Record<string, { bg: string; text: string }> = {
  completed: COMPLETED,
  done: COMPLETED,
  in_progress: ON_TRACK,
  in_review: ON_TRACK,
  testing: ON_TRACK,
  late: { bg: 'bg-amber-100 dark:bg-amber-900/20', text: 'text-amber-800 dark:text-amber-300' },
  pending: NOT_STARTED,
  not_started: NOT_STARTED,
  blocked: { bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-400' },
  cancelled: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-500 dark:text-gray-400' },
};

export const priorityColors: Record<string, string> = {
  urgent: 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400',
  high: 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400',
  medium: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400',
  low: 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400',
};

export const statusOptions: readonly string[] = PICKABLE_STATUSES;
export const priorityOptions = ['low', 'medium', 'high', 'urgent'];

/** The one list lives in ../summaryRollup.ts (the Gantt grid uses it too). */
export const SUMMARY_ROLLUP_FIELDS: Set<EditableField> = new Set<EditableField>(SUMMARY_ROLLUP_FIELD_NAMES);

/** Columns whose cells stay left (or right, for money) aligned; every other column is centred, as in the Gantt */
export const NOT_CENTERED_COLUMNS: ReadonlySet<ColumnKey> = new Set<ColumnKey>(['name', 'assignedTo', 'notes', 'budgetAllocated', 'actualCost', 'budgetVariance']);

/** A calendar date as the Gantt shows it ("Jun 26", with the year only when it is not this year) */
export function formatDate(d?: string): string {
  const date = toDate(d);
  return date ? formatShortDate(date, new Date().getFullYear()) : '-';
}

export type { GanttTask, ColumnKey, ColumnDef, ColumnState };
