import { describe, it, expect } from 'vitest';
import { columnMenuLines, sortKindOf, type ColumnMenuSpec } from '../../components/schedule/columnMenu';

const spec = (over: Partial<ColumnMenuSpec> = {}): ColumnMenuSpec => ({
  label: 'Status', view: 'table', sortField: 'status', sortDir: null, filterKind: 'status', canGroup: true,
  canFit: true, canMoveLeft: true, canMoveRight: true, canHide: true, ...over,
});
const labels = (s: ColumnMenuSpec) => columnMenuLines(s).map(l => l.label);

describe('column heading menu lines', () => {
  it('words the sort lines for what the column holds', () => {
    expect(sortKindOf('name')).toBe('text');
    expect(sortKindOf('startDate')).toBe('date');
    expect(sortKindOf('actualEndDate')).toBe('date');
    expect(sortKindOf('earlyFinish')).toBe('date');
    expect(sortKindOf('duration')).toBe('number');
    expect(sortKindOf('progressPercentage')).toBe('number');
    expect(sortKindOf('assignedTo')).toBe('text');
    expect(sortKindOf(null)).toBe('text');
    expect(labels(spec({ sortField: 'startDate', filterKind: null, canGroup: false }))).toContain('Sort earliest to latest');
    expect(labels(spec({ sortField: 'duration', filterKind: null, canGroup: false }))).toContain('Sort largest to smallest');
  });

  it('Priority and the Gantt Status say what they do, since they sort by rank (and the views differ)', () => {
    expect(labels(spec({ sortField: 'priority', filterKind: null, canGroup: false }))).toContain('Sort highest priority first'); // Table: urgent first when ascending
    expect(columnMenuLines(spec({ view: 'gantt', sortField: 'priority', filterKind: null, canGroup: false }))[0].label).toBe('Sort lowest priority first'); // Gantt: low first when ascending
    expect(columnMenuLines(spec({ view: 'gantt', sortField: 'status', filterKind: null, canGroup: false }))[0].label).toBe('Sort by stage, not started first');
    expect(columnMenuLines(spec({ view: 'table', filterKind: null, canGroup: false }))[0].label).toBe('Sort A to Z'); // the Table sorts Status by its name
  });

  it('a column with every option gets all of them, in four blocks', () => {
    const lines = columnMenuLines(spec());
    expect(lines.map(l => l.label)).toEqual(['Sort A to Z', 'Sort Z to A', 'Filter by Status…', 'Group by Status', 'Fit width', 'Move left', 'Move right', 'Hide column']);
    expect(lines.filter(l => l.dividerBefore).map(l => l.label)).toEqual(['Filter by Status…', 'Fit width', 'Hide column']);
  });

  it('leaves out what a column cannot do (no filter or group, no sort, no hide, at an edge)', () => {
    expect(labels(spec({ filterKind: null, canGroup: false }))).toEqual(['Sort A to Z', 'Sort Z to A', 'Fit width', 'Move left', 'Move right', 'Hide column']);
    expect(labels(spec({ sortField: null, filterKind: null, canGroup: false, canMoveLeft: false, canHide: false }))).toEqual(['Fit width', 'Move right']);
    expect(columnMenuLines(spec({ sortField: null, filterKind: null, canGroup: false, canFit: false, canMoveLeft: false, canMoveRight: false, canHide: false }))).toEqual([]);
  });

  it('never starts with a rule, and marks the sort that is on', () => {
    const lines = columnMenuLines(spec({ sortField: null }));
    expect(lines[0].dividerBefore).toBeUndefined();
    const on = columnMenuLines(spec({ sortDir: 'desc' }));
    expect(on.filter(l => l.current).map(l => l.action)).toEqual(['sort-desc']);
  });
});
