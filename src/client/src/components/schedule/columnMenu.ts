/**
 * The lines of a column heading's menu, shared by the Table and the Gantt grid.
 * Pure: it only says which lines a column gets and how they read; the two headers do the acting.
 */

export type ColumnMenuAction =
  | 'sort-asc' | 'sort-desc' | 'filter' | 'group' | 'fit' | 'move-left' | 'move-right' | 'hide';

export interface ColumnMenuLine {
  action: ColumnMenuAction;
  label: string;
  /** This line is how the column is sorted right now */
  current?: boolean;
  /** A rule is drawn above this line */
  dividerBefore?: boolean;
}

type SortKind = 'text' | 'date' | 'number';

const NUMBER_FIELDS = new Set([
  'duration', 'estimatedDurationHours', 'progressPercentage', 'dependency', 'successor',
  'totalFloat', 'freeFloat', 'startVariance', 'endVariance', 'baselineDuration', 'baselineCost',
  'budgetAllocated', 'actualCost', 'budgetVariance',
]);

/** What a column holds, for the wording of its sort lines (a sort field, as the Table and Gantt both name them) */
export function sortKindOf(field: string | null | undefined): SortKind {
  if (!field) return 'text';
  if (NUMBER_FIELDS.has(field)) return 'number';
  if (/(date|start|finish|end)$/i.test(field)) return 'date'; // startDate, actualEndDate, earlyFinish, baselineEnd …
  return 'text';
}

const SORT_WORDS: Record<SortKind, { asc: string; desc: string }> = {
  text: { asc: 'Sort A to Z', desc: 'Sort Z to A' },
  date: { asc: 'Sort earliest to latest', desc: 'Sort latest to earliest' },
  number: { asc: 'Sort smallest to largest', desc: 'Sort largest to smallest' },
};

export type MenuView = 'table' | 'gantt';

/**
 * The two sort lines of a column. Priority and the Gantt's Status sort by rank, not by spelling, and the two
 * views run Priority in opposite directions (Table: urgent first when ascending; Gantt: low first), so
 * those say what they do instead of "A to Z".
 */
function sortWords(field: string, view: MenuView): { asc: string; desc: string } {
  if (field === 'priority') {
    return view === 'table'
      ? { asc: 'Sort highest priority first', desc: 'Sort lowest priority first' }
      : { asc: 'Sort lowest priority first', desc: 'Sort highest priority first' };
  }
  if (field === 'status' && view === 'gantt') return { asc: 'Sort by stage, not started first', desc: 'Sort by stage, finished first' };
  return SORT_WORDS[sortKindOf(field)];
}

/** The columns the toolbar can filter by, and the toolbar box each one opens */
export type FilterKind = 'status' | 'priority' | 'assignee';

export interface ColumnMenuSpec {
  /** The column's name, for the lines that name it */
  label: string;
  /** Which grid the heading is in (the two sort Priority and Status differently) */
  view: MenuView;
  /** The field this column sorts by; null when it can't sort */
  sortField: string | null;
  /** How the table is sorted by this column right now (null when another column, or none, is) */
  sortDir: 'asc' | 'desc' | null;
  /** The toolbar filter this column maps to; null when it has none */
  filterKind: FilterKind | null;
  /** The group-by this column maps to (Table only); false when it has none */
  canGroup: boolean;
  canFit: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  canHide: boolean;
}

export function columnMenuLines(spec: ColumnMenuSpec): ColumnMenuLine[] {
  const lines: ColumnMenuLine[] = [];
  if (spec.sortField) {
    const words = sortWords(spec.sortField, spec.view);
    lines.push({ action: 'sort-asc', label: words.asc, current: spec.sortDir === 'asc' });
    lines.push({ action: 'sort-desc', label: words.desc, current: spec.sortDir === 'desc' });
  }
  const find: ColumnMenuLine[] = [];
  if (spec.filterKind) find.push({ action: 'filter', label: `Filter by ${spec.label}…` });
  if (spec.canGroup) find.push({ action: 'group', label: `Group by ${spec.label}` });
  const shape: ColumnMenuLine[] = [];
  if (spec.canFit) shape.push({ action: 'fit', label: 'Fit width' });
  if (spec.canMoveLeft) shape.push({ action: 'move-left', label: 'Move left' });
  if (spec.canMoveRight) shape.push({ action: 'move-right', label: 'Move right' });
  const hide: ColumnMenuLine[] = spec.canHide ? [{ action: 'hide', label: 'Hide column' }] : [];
  for (const block of [find, shape, hide]) {
    block.forEach((line, i) => lines.push(i === 0 && lines.length > 0 ? { ...line, dividerBefore: true } : line));
  }
  return lines;
}

/** The toolbar filter and group-by a Table column key maps to (Gantt keys: see GANTT_FILTER_KEY) */
export const TABLE_FILTER_KIND: Readonly<Record<string, FilterKind>> = {
  status: 'status', priority: 'priority', assignedTo: 'assignee',
};
export const GANTT_FILTER_KIND: Readonly<Record<string, FilterKind>> = {
  status: 'status', priority: 'priority', assigned: 'assignee',
};
