import { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import { rowAfterRemoval, refocusGrid } from './shared/gridFocus';
import { useResourceConflicts } from '../../hooks/useResourceConflicts';
import type { ColumnState } from '../../hooks/useColumnState';
import type { PlanToolItem } from './PlanToolsMenu';
import { useGanttColumns, useGanttColumnAutoFit } from './gantt/hooks/useGanttColumns';
import { buildExtraColumnCtx, type ExtraColumnData } from './gantt/extraColumns';
import { useTaskFiltering } from './gantt/hooks/useTaskFiltering';
import { useGanttLayout } from './gantt/hooks/useGanttLayout';
import { useDependencyDraw } from './gantt/hooks/useDependencyDraw';
import { useBarDrag } from './gantt/hooks/useBarDrag';
import { useGridKeyboard } from './gantt/hooks/useGridKeyboard';
import { useInlineCellEdit, GANTT_EDIT_RULES } from './shared/hooks/useInlineCellEdit';
import { useUnmountSafeTimeouts } from './shared/hooks/useUnmountSafeTimeouts';
import type { SavedView } from './SavedViewsDropdown';
import { DeleteTasksModal } from './DeleteTasksModal';
import { summariesNeedingChoice, type DeleteChildren } from '../../utils/deleteSummaryChoice';
// Extracted sub-modules
import {
  type GanttTask,
  type ZoomLevel,
  type EditableField,
  DAY_MS,
  toDate,
  daysBetween,
  daysBetweenRaw,
  ROW_H,
  TABLE_DEFAULT_W,
  TABLE_MIN_W,
  TABLE_MAX_W,
  ZOOM_CONFIGS,
  ZOOM_LEVELS,
  FIELD_ORDER,
} from './gantt/types';
import { GanttLegend } from './gantt/GanttLegend';
import { BulkLinkControls, type OnBulkLink } from './BulkLinkControls';
import { BulkGroupControls, type OnGroupTasks } from './BulkGroupControls';
import { GanttContextMenu } from './gantt/GanttContextMenu';
import { GanttNotesPopup } from './gantt/GanttNotesPopup';
import { GanttTimelineStrip } from './gantt/GanttTimelineStrip';
import { GanttFilterPanel } from './gantt/GanttFilterPanel';
import { GanttBulkActionBar } from './gantt/GanttBulkActionBar';
import { GanttToolbar } from './gantt/GanttToolbar';
import type { PanelMode } from './gantt/GanttToolbar';
import { GanttGridPanel } from './gantt/GanttGridPanel';
import { GanttTimelinePanel } from './gantt/GanttTimelinePanel';
import { workingDaysBetween, type WorkCalendar } from '../../utils/workingDays';
import { isLockedCell } from './summaryRollup';
import { savedViewSortField } from './sortValues';
import { useResourceNameMap } from './shared/hooks/useResourceNameMap';
import { firstByKey } from '../../utils/lookup';
import { useIndentTasks, IndentNotice, type MoveTasksUnder } from './shared/hooks/useIndentTasks';
import { menuTargetIds, indentAvailability, selectionHint } from './shared/indentPlan';

// Re-export types for external consumers
export type { TaskDependencyRef, GanttTask } from './gantt/types';

// ---------------------------------------------------------------------------
// GanttChart component
// ---------------------------------------------------------------------------

/** What a user does to move the timeline themselves (ends the one-time scroll to today) */
const USER_SCROLL_EVENTS = ['wheel', 'pointerdown', 'keydown', 'touchstart'] as const;

export function GanttChart({
  tasks,
  scheduleName,
  scheduleId,
  onTaskClick,
  onTaskSelect,
  activeTaskId,
  onAddTask,
  onQuickAdd,
  onDeleteTask,
  columnState: _columnState,
  criticalPathTaskIds,
  taskFloatMap,
  slackByTask,
  cpmData,
  baselineData,
  baselineTasks,
  onTaskDragEnd,
  onTaskUpdate,
  onTaskReorder,
  onBulkUpdate,
  onMoveTasks,
  onBulkDelete,
  canUndo,
  canRedo,
  undoDescription,
  redoDescription,
  onUndo,
  onRedo,
  onCreateTaskWithDates,
  onInsertAfter,
  onInsertBefore,
  nonWorkingDates,
  onDuplicateTasks,
  taskRiskMap,
  onInlineInsert,
  onInlineInsertBefore,
  showCriticalPath: showCriticalPathProp,
  onCriticalPathChange,
  scheduleOverflowMenu,
  onOpenReview,
  planTools,
  reviewActive,
  reviewFlagMap,
  focusTaskId,
  highlightTaskIds,
  workCalendar,
  onFilterColumn,
  allTasks,
  onBulkLink,
  onGroupTasks,
}: {
  tasks: GanttTask[];
  /** The schedule's complete task list, when `tasks` is filtered — row numbers come from this */
  allTasks?: GanttTask[];
  scheduleName?: string;
  /** Schedule ID for persisting zoom level */
  scheduleId?: string;
  /** Called when a task row is double-clicked (opens edit modal) */
  onTaskClick?: (task: GanttTask) => void;
  /** Called when a task row is single-clicked (selects it) */
  onTaskSelect?: (task: GanttTask) => void;
  /** Currently active/selected task ID */
  activeTaskId?: string | null;
  /** Called when the "Add Task" button is clicked */
  onAddTask?: () => void;
  /** Called when a task name is typed into an inline empty row */
  onQuickAdd?: (name: string) => void;
  /** Called when the delete button is clicked for the active task */
  onDeleteTask?: (taskId: string, children?: DeleteChildren) => void;
  /** Shared column state (for future left-panel column rendering) */
  columnState?: ColumnState;
  /** Task IDs that are on the critical path (rendered in red) */
  criticalPathTaskIds?: string[];
  /** Map of taskId → total float days (from CPM analysis) */
  taskFloatMap?: Record<string, number>;
  /** Each task's total slack in working days, for the Slack column (U69) */
  slackByTask?: ReadonlyMap<string, number | null>;
  /** The critical path and baseline comparison, for the columns once found only in the Table */
  cpmData?: ExtraColumnData['cpmData'];
  baselineData?: ExtraColumnData['baselineData'];
  /** Baseline task data for ghost bars */
  baselineTasks?: Array<{ taskId: string; startDate: string; endDate: string }>;
  /** Called when a task bar is dragged to new dates */
  onTaskDragEnd?: (taskId: string, newStartDate: string, newEndDate: string) => void;
  /** Called when a task field is edited inline in the left panel */
  onTaskUpdate?: (taskId: string, data: Record<string, unknown>) => void;
  /** Called when rows are reordered via drag-and-drop */
  onTaskReorder?: (updates: Array<{ taskId: string; sortOrder: number; parentTaskId?: string | null }>) => void;
  /** Called when bulk field update is applied to selected tasks */
  onBulkUpdate?: (taskIds: string[], field: string, value: string) => Promise<void>;
  /** Indent / outdent: move these tasks to their new parents in one save, with one Undo message */
  onMoveTasks?: MoveTasksUnder;
  /** Called when bulk delete is applied to selected tasks */
  onBulkDelete?: (taskIds: string[], children?: DeleteChildren) => Promise<void>;
  /** Link the selected tasks (chain / all wait on a row / a row waits on all) */
  onBulkLink?: OnBulkLink;
  /** Put the selected tasks under a new summary task */
  onGroupTasks?: OnGroupTasks;
  /** Undo/redo state */
  canUndo?: boolean;
  canRedo?: boolean;
  undoDescription?: string;
  redoDescription?: string;
  onUndo?: () => void;
  onRedo?: () => void;
  /** Called when user drags on empty timeline area to create a task with pre-filled dates */
  onCreateTaskWithDates?: (startDate: string, endDate: string, parentTaskId?: string) => void;
  /** Called to insert a new task after a specific task */
  onInsertAfter?: (afterTaskId: string, parentTaskId?: string) => void;
  /** Called to insert a new task before a specific task (opens modal) */
  onInsertBefore?: (beforeTaskId: string, parentTaskId?: string) => void;
  /** Non-working dates to shade on the timeline (YYYY-MM-DD strings) */
  nonWorkingDates?: Set<string>;
  /** Risk assessment map for visual highlighting */
  taskRiskMap?: Map<string, import('../../utils/taskRiskAssessment').TaskRiskLevel>;
  /** Called to duplicate/paste tasks */
  onDuplicateTasks?: (tasks: GanttTask[]) => void;
  /** Called when user creates a task via inline insert-after (name + position) */
  onInlineInsert?: (name: string, afterTaskId: string, parentTaskId?: string) => void;
  /** Called when user creates a task via inline insert-before (name + position) */
  onInlineInsertBefore?: (name: string, beforeTaskId: string, parentTaskId?: string) => void;
  /** Critical path toggle state (from ScheduleTab when toolbar is hidden) */
  showCriticalPath?: boolean;
  /** Critical path toggle handler */
  onCriticalPathChange?: (value: boolean) => void;
  /** Schedule overflow menu ReactNode (baselines, scenarios, import, etc.) */
  scheduleOverflowMenu?: React.ReactNode;
  /** Opens the Schedule Review panel (toolbar button) */
  onOpenReview?: () => void;
  /** The toolbar's Plan tools menu items (Working calendar, History, AI Reschedule) */
  planTools?: PlanToolItem[];
  reviewActive?: boolean;
  /** taskId → tooltip for rows flagged Critical/High by Schedule Review */
  reviewFlagMap?: Map<string, string>;
  /** Task to bring into view and highlight (e.g. opened from the Morning Briefing) */
  focusTaskId?: string | null;
  /** Rows to keep highlighted (amber) — e.g. the tasks a Propose-fixes suggestion changes */
  highlightTaskIds?: Set<string>;
  /** Project calendar, so Duration counts working days */
  workCalendar?: WorkCalendar | null;
  /** A column heading's "Filter by …": show the toolbar filter for that field */
  onFilterColumn?: (kind: import('./columnMenu').FilterKind) => void;
}) {
  const criticalSet = useMemo(() => new Set(criticalPathTaskIds || []), [criticalPathTaskIds]);
  const baselineMap = useMemo(() => {
    const m = new Map<string, { startDate: string; endDate: string }>();
    if (baselineTasks) {
      for (const bt of baselineTasks) {
        m.set(bt.taskId, bt);
      }
    }
    return m;
  }, [baselineTasks]);

  // Inline insert state — when set, a blank input row appears after/before the target task
  const [inlineInsert, setInlineInsert] = useState<{ afterTaskId?: string; beforeTaskId?: string; parentTaskId?: string } | null>(null);

  // Zoom state — persisted per schedule in localStorage
  const [zoom, setZoom] = useState<ZoomLevel>(() => {
    if (!scheduleId) return 'month';
    const stored = localStorage.getItem(`gantt-zoom:${scheduleId}`);
    return (stored && ZOOM_LEVELS.includes(stored as ZoomLevel)) ? stored as ZoomLevel : 'month';
  });
  const dayPx = ZOOM_CONFIGS[zoom].dayPx;

  useEffect(() => {
    if (scheduleId) localStorage.setItem(`gantt-zoom:${scheduleId}`, zoom);
  }, [zoom, scheduleId]);

  // Draggable splitter: table panel width
  const ganttContainerRef = useRef<HTMLDivElement>(null);
  const [tableWidth, setTableWidth] = useState<number>(() => {
    if (scheduleId) {
      const stored = localStorage.getItem(`gantt-table-w:${scheduleId}`);
      if (stored) return Math.max(TABLE_MIN_W, Math.min(TABLE_MAX_W, Number(stored)));
    }
    return TABLE_DEFAULT_W;
  });
  const [splitterDrag, setSplitterDrag] = useState<{ startX: number; startW: number } | null>(null);

  // Responsive default: if no stored value, measure container and use 45%
  const hasAppliedResponsiveDefault = useRef(false);
  useEffect(() => {
    if (hasAppliedResponsiveDefault.current) return;
    if (scheduleId && localStorage.getItem(`gantt-table-w:${scheduleId}`)) return;
    if (!ganttContainerRef.current) return;
    hasAppliedResponsiveDefault.current = true;
    const containerWidth = ganttContainerRef.current.offsetWidth;
    if (containerWidth > 0) {
      setTableWidth(Math.max(TABLE_MIN_W, Math.min(TABLE_MAX_W, Math.round(containerWidth * 0.45))));
    }
  }, [scheduleId]);

  useEffect(() => {
    if (scheduleId) localStorage.setItem(`gantt-table-w:${scheduleId}`, String(tableWidth));
  }, [tableWidth, scheduleId]);

  useEffect(() => {
    if (!splitterDrag) return;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    const onMove = (e: MouseEvent) => {
      const newW = Math.max(TABLE_MIN_W, Math.min(TABLE_MAX_W, splitterDrag.startW + (e.clientX - splitterDrag.startX)));
      setTableWidth(newW);
    };
    const onUp = () => {
      setSplitterDrag(null);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [splitterDrag]);

  // Panel view mode: table-only, split (default), gantt-only
  const [panelMode, setPanelMode] = useState<PanelMode>('split');

  // Right-click context menu state
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; task: GanttTask; rowIdx: number } | null>(null);
  const [notesPopup, setNotesPopup] = useState<{ taskId: string; value: string; x: number; y: number } | null>(null);

  // Close context menu on click-away or Escape
  useEffect(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', onKey); };
  }, [contextMenu]);

  // Click-away to dismiss notes popup (auto-save)
  useEffect(() => {
    if (!notesPopup) return;
    const dismiss = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.gantt-notes-popup')) return;
      const task = tasks.find(t => t.id === notesPopup.taskId);
      if (task && notesPopup.value !== (task.description || '') && onTaskUpdate) {
        onTaskUpdate(notesPopup.taskId, { description: notesPopup.value });
      }
      setNotesPopup(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setNotesPopup(null); };
    document.addEventListener('mousedown', dismiss);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', dismiss); document.removeEventListener('keydown', onKey); };
  }, [notesPopup, tasks, onTaskUpdate]);

  // Columns: widths, visibility, order (all persisted per schedule), drag reorder, min row width
  const {
    setGanttColWidths,
    handleColResizeStart,
    getColWidth,
    ganttVisibleCols,
    setGanttVisibleCols,
    ganttKeyToTableKey,
    isColVisible,
    toggleColVisibility,
    setGanttColOrder,
    moveColumn,
    orderedColumns,
    ganttColDrag,
    minRowWidth,
  } = useGanttColumns({ scheduleId, columnState: _columnState });

  // -----------------------------------------------------------------------
  // Row expand/collapse state — persisted per schedule in localStorage
  // -----------------------------------------------------------------------
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => {
    if (!scheduleId) return new Set();
    try {
      const stored = localStorage.getItem(`gantt-collapsed:${scheduleId}`);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });

  useEffect(() => {
    if (scheduleId) {
      localStorage.setItem(`gantt-collapsed:${scheduleId}`, JSON.stringify([...collapsedIds]));
    }
  }, [collapsedIds, scheduleId]);

  const toggleCollapse = useCallback((taskId: string) => {
    setCollapsedIds(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  }, []);

  // -----------------------------------------------------------------------
  // Resource overallocation detection
  // -----------------------------------------------------------------------
  const [showOverallocation, setShowOverallocation] = useState(false);

  // -----------------------------------------------------------------------
  // Minimap
  // -----------------------------------------------------------------------
  // Timeline strip (replaced the minimap 2026-10-01): off by default, the Timeline button
  // turns it on, and the choice is remembered in this browser
  const [showTimeline, setShowTimelineState] = useState<boolean>(() => {
    try { return localStorage.getItem('gantt-show-timeline') === '1'; } catch { return false; }
  });
  const setShowTimeline: React.Dispatch<React.SetStateAction<boolean>> = useCallback((v) => {
    setShowTimelineState(prev => {
      const next = typeof v === 'function' ? (v as (p: boolean) => boolean)(prev) : v;
      try { localStorage.setItem('gantt-show-timeline', next ? '1' : '0'); } catch { /* private window */ }
      return next;
    });
  }, []);

  /** Set of all task IDs that have children (parent tasks) */
  const parentTaskIds = useMemo(() => {
    const set = new Set<string>();
    for (const t of tasks) {
      if (t.parentTaskId) set.add(t.parentTaskId);
    }
    return set;
  }, [tasks]);

  /** Tasks that book someone who is over 100% that week (Overbooked people, shared with Table and Kanban) */
  const { notes: conflictNotes, anyoneAssigned } = useResourceConflicts(tasks, showOverallocation);
  const overallocatedTaskIds = useMemo(() => new Set(conflictNotes.keys()), [conflictNotes]);

  const collapseAll = useCallback(() => {
    setCollapsedIds(new Set(parentTaskIds));
  }, [parentTaskIds]);

  const expandAll = useCallback(() => {
    setCollapsedIds(new Set());
  }, []);

  // -----------------------------------------------------------------------
  // Row drag reorder state
  // -----------------------------------------------------------------------
  const [rowDrag, setRowDrag] = useState<{
    taskId: string;
    startIdx: number;
    targetIdx: number;
  } | null>(null);

  // -----------------------------------------------------------------------
  // Multi-select bulk edit state
  // -----------------------------------------------------------------------
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkPriority, setBulkPriority] = useState('');
  const [bulkAssignee, setBulkAssignee] = useState('');
  const [bulkMessage, setBulkMessage] = useState('');
  // After a bulk change or a delete, the row the keyboard focus goes back to (audit 2 M4; see below)
  const [refocusTo, setRefocusTo] = useState<{ taskId: string | null } | null>(null);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const lastClickedIdRef = useRef<string | null>(null);
  const someSelected = selectedIds.size > 0;

  // Resource / person id → name, for sorting by Assigned and Resource
  const resourceNameMap = useResourceNameMap();

  // Quick search, filter panel, column-header sort → the visible rows (search → filters → sort)
  // Lookups for the columns once found only in the Table (critical path dates, baseline, cost, WBS)
  const extraCtx = useMemo(
    () => buildExtraColumnCtx({ cpmData, baselineData }, allTasks ?? tasks, workCalendar),
    [cpmData, baselineData, allTasks, tasks, workCalendar],
  );

  const {
    searchQuery,
    setSearchQuery,
    searchInputRef,
    filters,
    setFilters,
    showFilters,
    setShowFilters,
    activeFilterCount,
    clearFilters,
    sortField,
    setSortField,
    sortDirection,
    setSortDirection,
    handleHeaderSort,
    setHeaderSort,
    baseRows,
    rows,
  } = useTaskFiltering({ tasks, allTasks, collapsedIds, workCalendar, resourceNameOf: resourceNameMap, slackOf: slackByTask, extraCtx });

  const allSelected = rows.length > 0 && rows.every(r => selectedIds.has(r.task.id));

  const toggleSelectAll = useCallback(() => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(rows.map(r => r.task.id)));
  }, [allSelected, rows]);

  const toggleSelect = useCallback((taskId: string, shiftKey: boolean) => {
    // Read before the update runs: React may run the updater after the ref below has moved on
    // (then Shift+click ticked only the one row, never the range)
    const lastClickedId = lastClickedIdRef.current;
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (shiftKey && lastClickedId) {
        const lastIdx = rows.findIndex(r => r.task.id === lastClickedId);
        const curIdx = rows.findIndex(r => r.task.id === taskId);
        if (lastIdx !== -1 && curIdx !== -1) {
          const [from, to] = lastIdx < curIdx ? [lastIdx, curIdx] : [curIdx, lastIdx];
          for (let i = from; i <= to; i++) next.add(rows[i].task.id);
          return next;
        }
      }
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
    lastClickedIdRef.current = taskId;
  }, [rows]);

  const clearBulkState = useCallback(() => {
    setSelectedIds(new Set());
    // no selection left, so no row for the next Shift+click to range from (it ranged from the last row ticked before Clear)
    lastClickedIdRef.current = null;
    setBulkStatus('');
    setBulkPriority('');
    setBulkAssignee('');
  }, []);

  // The bulk message clears after 3 s; the timer is cleared if the Gantt goes away first
  const later = useUnmountSafeTimeouts();
  const showBulkMessage = useCallback((msg: string) => {
    setBulkMessage(msg);
    later(() => setBulkMessage(''), 3000);
  }, [later]);
  // Success is said by the schedule page's Undo message ("Status changed on 2 tasks · Undo"): the
  // green "Updated N tasks" here competed with it (audit 2 M5). The bulk bar closes when the
  // selection clears, and the focus goes back on the grid (refocusTo).

  const applyBulkUpdate = useCallback(async (field: string, value: string) => {
    if (!value || selectedIds.size === 0 || !onBulkUpdate) return;
    setBulkLoading(true);
    try {
      await onBulkUpdate(Array.from(selectedIds), field, value);
      clearBulkState();
      setRefocusTo({ taskId: rows.find(r => selectedIds.has(r.task.id))?.task.id ?? null });
    } catch {
      showBulkMessage('Some updates failed');
    } finally {
      setBulkLoading(false);
    }
  }, [selectedIds, onBulkUpdate, showBulkMessage, clearBulkState, rows]);

  const handleBulkDelete = useCallback(() => {
    if (selectedIds.size === 0 || !onBulkDelete) return;
    // Snapshot the IDs into state so the modal renders the correct count
    setPendingDeleteIds(Array.from(selectedIds));
  }, [selectedIds, onBulkDelete]);

  const confirmBulkDelete = useCallback(async (children: DeleteChildren) => {
    if (pendingDeleteIds.length === 0) return;
    const idsToDelete = [...pendingDeleteIds];
    // The row the focus lands on afterwards: the next one that stays (worked out before they go)
    // (a heading deleted with its tasks takes them too)
    const gone = new Set(idsToDelete);
    if (children === 'delete') summariesNeedingChoice(allTasks ?? tasks, idsToDelete)?.below.forEach(t => gone.add(t.id));
    const landOn = rowAfterRemoval(rows.map(r => r.task), gone);
    setPendingDeleteIds([]);
    if (onBulkDelete) {
      setBulkLoading(true);
      try {
        await onBulkDelete(idsToDelete, children);
        clearBulkState();
        setRefocusTo({ taskId: landOn });
      } catch {
        showBulkMessage('Some deletes failed');
      } finally {
        setBulkLoading(false);
      }
    } else if (onDeleteTask && idsToDelete.length === 1) {
      onDeleteTask(idsToDelete[0], children);
      setRefocusTo({ taskId: landOn });
    }
  }, [pendingDeleteIds, onBulkDelete, onDeleteTask, showBulkMessage, clearBulkState, rows, allTasks, tasks]);

  const timelineRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);

  // Layout: fixed row numbers, row positions (inline-insert gap), date range, scroll tracking,
  // virtualisation window, timescale header and today line
  const {
    scrollPos,
    rowNumMap,
    rowIdxMap,
    inlineInsertIdx,
    inlineInsertIsBefore,
    rowTop,
    contentHeight,
    minDate,
    totalDays,
    timelineWidth,
    shouldVirtualize,
    visStart,
    visEnd,
    totalRowsHeight,
    timescale,
    todayOffset,
  } = useGanttLayout({ tasks, allTasks, rows, inlineInsert, zoom, dayPx, timelineRef, leftPanelRef });

  // taskId → task for the rows' predecessor/successor names (first task with that id, as find gave)
  const taskById = useMemo(() => firstByKey(tasks, t => t.id), [tasks]);

  // Dependencies: successor map, link health, click-drag link drawing (document listeners),
  // pre-computed arrow paths
  const {
    successorMap,
    getDepHealth,
    depDraw,
    depDrawHoverIdx,
    handleDepDrawMouseDown,
    arrowPaths,
  } = useDependencyDraw({
    tasks, rows, onTaskUpdate, timelineRef, parentTaskIds, minDate, dayPx,
    rowIdxMap, rowTop, shouldVirtualize, visStart, visEnd,
  });

  // Timeline drags: bar move/resize (+ auto-scroll), progress handle, drag-to-create
  // (document listeners; the bar-drag one reads the latest values through refs)
  const {
    drag,
    dragDidCompleteRef,
    progressDrag,
    createDrag,
    handleProgressMouseDown,
    handleBarMouseDown,
    handleBarTouchStart,
    handleTimelineMouseDown,
    handleTimelineTouchStart,
    getDragOffset,
  } = useBarDrag({
    tasks, rows, onTaskDragEnd, onTaskUpdate, onCreateTaskWithDates, timelineRef, depDraw,
    parentTaskIds, minDate, dayPx, selectedIds, workCalendar,
  });

  // Reverse map: row number → taskId
  const rowNumToTaskId = useMemo(() => {
    const map = new Map<number, string>();
    for (const [taskId, n] of rowNumMap) map.set(n, taskId);
    return map;
  }, [rowNumMap]);

  const getTaskFieldValue = useCallback((task: GanttTask, field: EditableField): string => {
    switch (field) {
      case 'name': return task.name || '';
      case 'status': return task.status || 'pending';
      case 'priority': return task.priority || 'medium';
      case 'startDate': return task.startDate?.split('T')[0] || '';
      case 'endDate': return task.endDate?.split('T')[0] || '';
      case 'duration': {
        const d = workingDaysBetween(task.startDate, task.endDate, workCalendar);
        return d != null ? String(d) : '';
      }
      case 'estimatedDurationHours': return task.estimatedDurationHours != null ? String(task.estimatedDurationHours) : '';
      case 'progressPercentage': return String(task.progressPercentage ?? 0);
      case 'assignedTo': return task.assignedTo || '';
      case 'dependency': {
        const deps = task.dependencies;
        if (!deps || deps.length === 0) {
          if (!task.dependency) return '';
          const depRowNum = rowNumMap.get(task.dependency);
          if (!depRowNum) return '';
          const type = task.dependencyType || 'FS';
          const lag = task.dependencyLagDays || 0;
          let label = String(depRowNum);
          if (type !== 'FS') label += type;
          if (lag !== 0) label += (lag > 0 ? `+${lag}d` : `${lag}d`);
          return label;
        }
        return deps.map(d => {
          const depRowNum = rowNumMap.get(d.dependencyId);
          if (!depRowNum) return '';
          let label = String(depRowNum);
          if (d.dependencyType !== 'FS') label += d.dependencyType;
          if (d.lagDays !== 0) label += (d.lagDays > 0 ? `+${d.lagDays}d` : `${d.lagDays}d`);
          return label;
        }).filter(Boolean).join(',');
      }
      default: return '';
    }
  }, [rowNumMap, workCalendar]);

  // Column auto-fit: measure text width and set width to max + padding
  const autoFitGanttColumn = useGanttColumnAutoFit({ rows, getTaskFieldValue, workCalendar, setGanttColWidths, extraCtx });

  // -----------------------------------------------------------------------
  // Inline editing state & helpers (shared with the Table view: shared/hooks/useInlineCellEdit)
  // -----------------------------------------------------------------------
  const {
    editingCell, editValue, setEditValue, savedCell, depError,
    startEditing, cancelEditing, saveEdit,
    handleKeyDown: handleEditKeyDown, handleSelectChange, handleDateChange,
  } = useInlineCellEdit<EditableField>({
    tasks, onTaskUpdate, getTaskFieldValue, rowNumToTaskId, workCalendar,
    // a yes/no, not the drag itself: the drag changes on every mouse move, and startEditing (and
    // every row's click handler with it) would be made anew each time (2026-10-11)
    blockEditingWhile: !!drag, rules: GANTT_EDIT_RULES,
  });

  /** Click-to-select, click-again-to-edit: first click selects the row, second click enters inline edit.
   *  Dropdown fields (assignedTo, status, priority) open immediately on first click. */
  const IMMEDIATE_EDIT_FIELDS = new Set<EditableField>(['assignedTo', 'status', 'priority']);
  // The row the grid highlighted by itself (focus arriving on it) and the user has not worked with yet:
  // it does not join a Ctrl+click / Shift+click selection (handleRowClick; set and cleared in useGridKeyboard too)
  const appPickedRowId = useRef<string | null>(null);
  const handleCellClick = useCallback((e: React.MouseEvent, taskId: string, field: EditableField, task: GanttTask) => {
    if (!onTaskUpdate) return;
    // Let Ctrl+click and Shift+click bubble up to the row for multi-select
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.stopPropagation();
    appPickedRowId.current = null;
    if (activeTaskId === taskId || IMMEDIATE_EDIT_FIELDS.has(field)) {
      if (activeTaskId !== taskId) onTaskSelect?.(task);
      startEditing(taskId, field, task);
    } else {
      onTaskSelect?.(task);
    }
  }, [onTaskUpdate, activeTaskId, startEditing, onTaskSelect]);

  // Enter saves and Escape cancels (shared editor); Tab saves and moves to the next editable cell (Gantt only)
  const handleKeyDown = useCallback((e: React.KeyboardEvent, taskId: string, field: EditableField) => {
    if (e.key === 'Enter' || e.key === 'Escape') handleEditKeyDown(e, taskId, field);
    else if (e.key === 'Tab') {
      e.preventDefault();
      // Save current cell first
      saveEdit(taskId, field, editValue);
      // Navigate to next/prev editable field (on a summary row, past the cells it can't edit)
      const rowIdx = rows.findIndex(r => r.task.id === taskId);
      if (rowIdx === -1) return;
      const step = e.shiftKey ? -1 : 1;
      let r = rowIdx;
      let f = FIELD_ORDER.indexOf(field);
      for (let guard = 0; guard < FIELD_ORDER.length * 2; guard++) {
        f += step;
        if (f < 0) { r -= 1; f = FIELD_ORDER.length - 1; }
        else if (f >= FIELD_ORDER.length) { r += 1; f = 0; }
        if (r < 0 || r >= rows.length) return;
        if (!isLockedCell(rows[r].task, FIELD_ORDER[f])) {
          startEditing(rows[r].task.id, FIELD_ORDER[f], rows[r].task);
          return;
        }
      }
    }
  }, [handleEditKeyDown, saveEdit, editValue, rows, startEditing]);


  // Grid keyboard: focused cell + arrow keys, Enter/F2/Escape, copy/paste (cell and row),
  // Ctrl+D, Tab/Shift+Tab and Alt+Shift+Right/Left indent/outdent, Alt+Up/Down reorder; focus back
  // on a cell after editing
  const rowTasksShown = useMemo(() => rows.map(r => r.task), [rows]);
  // "the row above" is the plan's only while the list is neither sorted nor filtered
  const inPlanOrder = !sortField && !searchQuery && activeFilterCount === 0 && (allTasks ?? tasks).length === tasks.length;
  const { move: moveRows, notice: indentNotice } = useIndentTasks({ rowTasks: rowTasksShown, allTasks: allTasks ?? tasks, onMoveTasks, inPlanOrder });
  // worked out once per open menu, not on every render
  const menuIndentItems = useMemo(
    () => (contextMenu && moveRows ? indentAvailability(menuTargetIds(contextMenu.task.id, selectedIds), rowTasksShown, allTasks ?? tasks, inPlanOrder) : undefined),
    [contextMenu, moveRows, selectedIds, rowTasksShown, allTasks, tasks, inPlanOrder],
  );
  // Enter / F2 on a cell: edit it. Someone who cannot change the plan has nothing to edit, so on the
  // task's name the key opens the task, as their click does (same rule as the Table).
  const editOrOpen = useCallback((taskId: string, field: EditableField, task: GanttTask) => {
    if (onTaskUpdate) startEditing(taskId, field, task);
    else if (field === 'name') onTaskClick?.(task);
  }, [onTaskUpdate, startEditing, onTaskClick]);
  const { focusedCell, pasteFlash, grid, focusRow } = useGridKeyboard({
    tasks, rows, editingCell, activeTaskId, appPickedRowId, onTaskUpdate, onTaskReorder, onTaskSelect,
    onDuplicateTasks, onIndent: moveRows, clearSelection: clearBulkState, startEditing: editOrOpen, getTaskFieldValue, rowNumToTaskId, workCalendar,
    someSelected, selectedIds, setBulkMessage, orderedColumns, isColVisible,
  });

  // After a bulk change or a delete the bar / row that had the keyboard focus is gone: the focus
  // goes back on the grid, on the first changed row or the row after the deleted ones (audit 2 M4)
  useEffect(() => {
    if (!refocusTo) return;
    setRefocusTo(null);
    focusRow(refocusTo.taskId);
    refocusGrid(leftPanelRef.current, () => focusRow(refocusTo.taskId));
  }, [refocusTo, focusRow]);

  // Delete key for single or bulk delete — only while working in the list (useGridFocusScope: a
  // click in the grid or tabbing onto it). Elsewhere, or with nothing to delete, Delete keeps its
  // usual job (deleting text in a field) and is not prevented (2026-10-09).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // (never for someone who cannot change the plan, whatever else the parent passed)
      if (e.key !== 'Delete' || !onTaskUpdate) return;
      const target = e.target as HTMLElement;
      const isCheckbox = target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'checkbox';
      if ((target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') && !isCheckbox) return;
      if (!grid.claim(e)) return;
      // The selection (bulk flow), else the active task — the same bulk flow for undo support
      const ids = selectedIds.size > 0 && onBulkDelete ? Array.from(selectedIds)
        : activeTaskId && (onBulkDelete || onDeleteTask) ? [activeTaskId]
        : [];
      if (ids.length === 0) return;
      e.preventDefault();
      setPendingDeleteIds(ids);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [grid, selectedIds, onBulkDelete, activeTaskId, onDeleteTask, onTaskUpdate]);

  // Scroll to today when the Gantt opens a plan, and on a zoom change — not when the rows change.
  // The first date shown (minDate) is worked out from the rows, so an edit, a search keystroke or
  // a collapse used to jump the Gantt back to today (2026-10-11). Now, when the first date moves,
  // the scroll position moves with it, so the same dates stay in view.
  // The one scroll to today counts as done only once the timeline is laid out wide enough to get
  // there (review 2026-10-11: a first run before that kept the clamped position); until then it is
  // tried again as the timeline grows.
  const scrolledToTodayFor = useRef<string | null>(null);
  const shownFromRef = useRef(minDate);
  useEffect(() => {
    const tl = timelineRef.current;
    if (!tl) return;
    const shownFrom = shownFromRef.current;
    shownFromRef.current = minDate;
    const key = `${scheduleId ?? ''}|${dayPx}`;
    if (scrolledToTodayFor.current !== key) {
      const px = Math.max(0, daysBetween(minDate, new Date()) * dayPx - 200);
      const scrollToToday = () => {
        tl.scrollLeft = px;
        // as far as the timeline goes, when today is past its end
        const wanted = Math.min(px, Math.max(0, timelineWidth - tl.clientWidth));
        const reached = tl.clientWidth > 0 && tl.scrollWidth - tl.clientWidth >= wanted;
        if (reached) scrolledToTodayFor.current = key;
        return reached;
      };
      if (scrollToToday()) return;
      if (typeof ResizeObserver === 'undefined') { scrolledToTodayFor.current = key; return; }
      // stop trying once the user moves the timeline themselves, or after a few layouts, so a
      // timeline that never gets wide enough doesn't keep pulling them back to today
      let tries = 0;
      const stop = () => { scrolledToTodayFor.current = key; ro.disconnect(); USER_SCROLL_EVENTS.forEach(ev => tl.removeEventListener(ev, stop)); };
      const ro = new ResizeObserver(() => { if (scrollToToday() || ++tries >= 10) stop(); });
      ro.observe(tl);
      if (tl.firstElementChild) ro.observe(tl.firstElementChild);
      USER_SCROLL_EVENTS.forEach(ev => tl.addEventListener(ev, stop, { passive: true }));
      return () => { ro.disconnect(); USER_SCROLL_EVENTS.forEach(ev => tl.removeEventListener(ev, stop)); };
    }
    const shift = daysBetweenRaw(minDate, shownFrom) * dayPx;
    if (shift) tl.scrollLeft = Math.max(0, tl.scrollLeft + shift);
  }, [scheduleId, minDate, dayPx, timelineWidth]);

  // Focus a task from a link: make its row exist (expand collapsed phases, drop the
  // Gantt's own search/filters), then scroll by row POSITION. Rows are virtualised
  // above VIRTUALIZE_THRESHOLD, so an off-screen row is not in the DOM to scroll to.
  const focusScrolledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!focusTaskId) { focusScrolledFor.current = null; return; }
    const byId = new Map(tasks.map(t => [t.id, t]));
    if (!byId.has(focusTaskId)) return;
    const ancestors: string[] = [];
    let cur = byId.get(focusTaskId)?.parentTaskId;
    while (cur && byId.has(cur) && ancestors.length < 20) { ancestors.push(cur); cur = byId.get(cur)?.parentTaskId; }
    setCollapsedIds(prev => (ancestors.some(a => prev.has(a)) ? new Set([...prev].filter(id => !ancestors.includes(id))) : prev));
    setSearchQuery(q => (q ? '' : q));
    setFilters(f => (activeFilterCount > 0 ? { statuses: new Set(), priorities: new Set(), assignee: '', startAfter: '', startBefore: '', progressMin: null, progressMax: null } : f));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTaskId, tasks]);
  useEffect(() => {
    if (!focusTaskId || focusScrolledFor.current === focusTaskId) return;
    const idx = rows.findIndex(r => r.task.id === focusTaskId);
    const tl = timelineRef.current;
    if (idx < 0 || !tl) return;
    focusScrolledFor.current = focusTaskId;
    const task = rows[idx].task;
    requestAnimationFrame(() => {
      tl.scrollTop = Math.max(0, rowTop(idx) - tl.clientHeight / 2 + ROW_H / 2);
      const start = toDate(task.startDate);
      if (start) tl.scrollLeft = Math.max(0, daysBetween(minDate, start) * dayPx - 200);
      tl.scrollIntoView({ block: 'nearest' });
    });
  }, [focusTaskId, rows, minDate, dayPx, rowTop]);

  // Timeline strip: the dates the Gantt is showing, and jumping the Gantt to a date
  const timelineView = useMemo(() => {
    const tl = timelineRef.current;
    if (!tl || !showTimeline) return null;
    const start = new Date(minDate.getTime() + (scrollPos.left / dayPx) * DAY_MS);
    return { start, end: new Date(start.getTime() + (tl.clientWidth / dayPx) * DAY_MS) };
  }, [showTimeline, scrollPos.left, minDate, dayPx]);
  const jumpToDate = useCallback((d: Date) => {
    const tl = timelineRef.current;
    if (!tl) return;
    tl.scrollLeft = Math.max(0, ((d.getTime() - minDate.getTime()) / DAY_MS) * dayPx - tl.clientWidth / 2);
  }, [minDate, dayPx]);

  const handleZoomToFit = useCallback(() => {
    const tl = timelineRef.current;
    if (!tl || totalDays <= 0) return;
    const containerWidth = tl.clientWidth;
    // Pick the largest zoom level where all tasks fit within 110% of viewport
    let bestZoom: ZoomLevel = 'year';
    for (let i = ZOOM_LEVELS.length - 1; i >= 0; i--) {
      const level = ZOOM_LEVELS[i];
      if (ZOOM_CONFIGS[level].dayPx * totalDays <= containerWidth * 1.1) {
        bestZoom = level;
        break;
      }
    }
    setZoom(bestZoom);
    // Scroll to left edge after zoom change
    setTimeout(() => { if (tl) tl.scrollLeft = 0; }, 0);
  }, [totalDays]);

  // -----------------------------------------------------------------------
  // Row drag reorder handlers
  // -----------------------------------------------------------------------
  const handleRowDragStart = useCallback((e: React.DragEvent, task: GanttTask, rowIdx: number) => {
    if (editingCell || !onTaskReorder) return;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
    setRowDrag({
      taskId: task.id,
      startIdx: rowIdx,
      targetIdx: rowIdx,
    });
  }, [editingCell, onTaskReorder]);

  const handleRowDragOver = useCallback((e: React.DragEvent, _task: GanttTask, rowIdx: number) => {
    if (!rowDrag || !onTaskReorder) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setRowDrag(prev => prev ? { ...prev, targetIdx: rowIdx } : null);
  }, [rowDrag, onTaskReorder]);

  const handleRowDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!rowDrag || !onTaskReorder || rowDrag.startIdx === rowDrag.targetIdx) {
      setRowDrag(null);
      return;
    }
    const allTasks = rows.map(r => r.task);
    const draggedTask = allTasks[rowDrag.startIdx];
    const targetTask = allTasks[rowDrag.targetIdx];
    if (!draggedTask || !targetTask) { setRowDrag(null); return; }

    // Cycle prevention: cannot drop onto self or own descendants
    const getDescendantIds = (taskId: string): Set<string> => {
      const result = new Set<string>();
      const stack = [taskId];
      while (stack.length) {
        const current = stack.pop()!;
        for (const t of allTasks) {
          if (t.parentTaskId === current && !result.has(t.id)) {
            result.add(t.id);
            stack.push(t.id);
          }
        }
      }
      return result;
    };
    const descendantIds = getDescendantIds(draggedTask.id);
    if (targetTask.id === draggedTask.id || descendantIds.has(targetTask.id)) {
      setRowDrag(null);
      return;
    }

    // Determine new parent
    const isTargetSummary = allTasks.some(t => t.parentTaskId === targetTask.id);
    const newParentId = isTargetSummary ? targetTask.id : (targetTask.parentTaskId || null);

    // Collect dragged block (task + descendants) in flat order
    const blockIds = new Set([draggedTask.id, ...descendantIds]);
    const block = allTasks.filter(t => blockIds.has(t.id));
    const rest = allTasks.filter(t => !blockIds.has(t.id));

    // Find insertion point
    const targetIdxInRest = rest.findIndex(t => t.id === targetTask.id);
    if (targetIdxInRest === -1) { setRowDrag(null); return; }

    const insertAt = isTargetSummary
      ? targetIdxInRest + 1
      : rowDrag.targetIdx > rowDrag.startIdx
        ? targetIdxInRest + 1
        : targetIdxInRest;

    const newList = [...rest];
    newList.splice(insertAt, 0, ...block);

    // Build updates
    const oldParentId = draggedTask.parentTaskId || null;
    const updates: Array<{ taskId: string; sortOrder: number; parentTaskId?: string | null }> = [];
    newList.forEach((t, i) => {
      const entry: { taskId: string; sortOrder: number; parentTaskId?: string | null } = {
        taskId: t.id, sortOrder: (i + 1) * 10,
      };
      if (t.id === draggedTask.id && newParentId !== oldParentId) {
        entry.parentTaskId = newParentId;
      }
      updates.push(entry);
    });

    onTaskReorder(updates);
    setRowDrag(null);
  }, [rowDrag, onTaskReorder, rows]);

  const handleRowDragEnd = useCallback(() => {
    setRowDrag(null);
  }, []);

  // Ctrl+F focuses the search bar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Saved views: load handler
  const handleLoadView = useCallback((view: SavedView) => {
    if (view.columns) {
      setGanttVisibleCols(new Set(view.columns as unknown as string[]));
    }
    if (view.sortField) {
      // View stores column keys: map to the sort field (the shared map, sortValues.ts)
      setSortField(savedViewSortField(view.sortField as string));
    }
    if (view.sortDir) {
      setSortDirection(view.sortDir);
    }
    if (view.zoom && ZOOM_LEVELS.includes(view.zoom as ZoomLevel)) {
      setZoom(view.zoom as ZoomLevel);
    }
  }, []);

  // -----------------------------------------------------------------------
  // Stable callbacks for GanttLeftPanelRow
  // -----------------------------------------------------------------------
  const handleRowClick = useCallback((e: React.MouseEvent, task: GanttTask) => {
    if (editingCell) return;
    // The highlighted row starts the selection, as in a file list: click a row, Ctrl+click another,
    // both are selected. Only a row the user highlighted themself: not one the grid highlighted by
    // itself when the focus came back to it (a dialog closing gave "3 selected" for two clicks).
    // ... and only a row that is on screen (not one hidden by the search, a filter or a collapsed heading).
    const ownRowId = !someSelected && activeTaskId && activeTaskId !== appPickedRowId.current && rows.some(r => r.task.id === activeTaskId) ? activeTaskId : null;
    if ((e.ctrlKey || e.metaKey) && onBulkUpdate) {
      if (ownRowId && ownRowId !== task.id) toggleSelect(ownRowId, false);
      toggleSelect(task.id, false);
      return;
    }
    if (e.shiftKey && onBulkUpdate) {
      if (ownRowId) toggleSelect(ownRowId, false);
      toggleSelect(task.id, true);
      return;
    }
    if (someSelected && onBulkUpdate) { toggleSelect(task.id, false); return; }
    appPickedRowId.current = null;
    onTaskSelect?.(task);
  }, [editingCell, onBulkUpdate, someSelected, activeTaskId, toggleSelect, onTaskSelect, rows]);

  const handleRowDoubleClick = useCallback((task: GanttTask) => {
    if (!editingCell) onTaskClick?.(task);
  }, [editingCell, onTaskClick]);

  const handleRowContextMenu = useCallback((e: React.MouseEvent, task: GanttTask, rowIdx: number) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, task, rowIdx });
  }, []);

  // Stable callback for bar clicks (extracts handleBarClick logic from inline)
  const handleBarClickCb = useCallback((e: React.MouseEvent, task: GanttTask) => {
    if (dragDidCompleteRef.current) { dragDidCompleteRef.current = false; return; }
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey) {
      toggleSelect(task.id, false);
    } else if (e.shiftKey) {
      toggleSelect(task.id, true);
    } else {
      setSelectedIds(new Set([task.id]));
      lastClickedIdRef.current = task.id;
    }
  }, [toggleSelect]);

  // Inline insert: intercept insert-after to show inline input instead of modal
  const handleInsertAfter = useCallback((afterTaskId: string, parentTaskId?: string) => {
    if (onInlineInsert) {
      setInlineInsert({ afterTaskId, parentTaskId });
    } else {
      onInsertAfter?.(afterTaskId, parentTaskId);
    }
  }, [onInlineInsert, onInsertAfter]);

  // Inline insert-before: show inline input above the target task
  const handleInsertBefore = useCallback((beforeTaskId: string, parentTaskId?: string) => {
    if (onInlineInsertBefore) {
      setInlineInsert({ beforeTaskId, parentTaskId });
    } else {
      onInsertBefore?.(beforeTaskId, parentTaskId);
    }
  }, [onInlineInsertBefore, onInsertBefore]);

  // Clear inline insert when tasks change (creation succeeded)
  const prevTasksLenRef = useRef(tasks.length);
  useEffect(() => {
    if (tasks.length !== prevTasksLenRef.current && inlineInsert) {
      setInlineInsert(null);
    }
    prevTasksLenRef.current = tasks.length;
  }, [tasks.length, inlineInsert]);

  // The empty state comes after every hook: an early return above a hook makes React throw
  // "Rendered fewer hooks than expected" when a plan goes from some tasks to none (or back)
  if (rows.length === 0 && baseRows.length === 0 && !onQuickAdd) {
    return (
      <div className="text-center py-12 text-sm text-gray-500 dark:text-gray-400">
        <p>No tasks to display.</p>
        {onAddTask && (
          <button
            onClick={onAddTask}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Task
          </button>
        )}
      </div>
    );
  }

  return (
    <div ref={ganttContainerRef} className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
      {/* Schedule title bar */}
      <GanttToolbar
        scheduleName={scheduleName}
        scheduleId={scheduleId}
        rowCount={rows.length}
        baseRowCount={baseRows.length}
        parentTaskCount={parentTaskIds.size}
        collapsedCount={collapsedIds.size}
        expandAll={expandAll}
        collapseAll={collapseAll}
        zoom={zoom}
        setZoom={setZoom}
        handleZoomToFit={handleZoomToFit}
        onUndo={onUndo}
        onRedo={onRedo}
        canUndo={canUndo}
        canRedo={canRedo}
        undoDescription={undoDescription}
        redoDescription={redoDescription}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchInputRef={searchInputRef}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        activeFilterCount={activeFilterCount}
        onAddTask={onAddTask}
        onDeleteTask={onDeleteTask}
        activeTaskId={activeTaskId}
        setPendingDeleteIds={setPendingDeleteIds}
        columnState={_columnState}
        orderedColumns={orderedColumns}
        ganttVisibleCols={ganttVisibleCols}
        toggleColVisibility={toggleColVisibility}
        moveColumn={moveColumn}
        setGanttVisibleCols={setGanttVisibleCols}
        setGanttColOrder={setGanttColOrder}
        tasks={tasks}
        showOverallocation={showOverallocation}
        setShowOverallocation={setShowOverallocation}
        overallocatedCount={overallocatedTaskIds.size}
        anyoneAssigned={anyoneAssigned}
        showTimeline={showTimeline}
        setShowTimeline={setShowTimeline}
        handleLoadView={handleLoadView}
        panelMode={panelMode}
        setPanelMode={setPanelMode}
        sortField={sortField}
        sortDirection={sortDirection}
        showCriticalPath={showCriticalPathProp}
        onCriticalPathChange={onCriticalPathChange}
        overflowMenu={scheduleOverflowMenu}
        onOpenReview={onOpenReview}
        planTools={planTools}
        reviewActive={reviewActive}
      />

      {/* Filter panel */}
      {showFilters && (
        <GanttFilterPanel
          filters={filters}
          activeFilterCount={activeFilterCount}
          setFilters={setFilters}
          clearFilters={clearFilters}
        />
      )}

      {/* Which rows Tab / Shift+Tab will move, and why a key did nothing */}
      {onMoveTasks && (
        <div role="status">
          {someSelected && (
            <div data-testid="gantt-selection-hint" className="flex items-center gap-2 px-3 py-1.5 text-xs border border-primary-300 dark:border-primary-700 bg-primary-50 dark:bg-primary-900/30 text-primary-900 dark:text-primary-100 rounded">
              {selectionHint(rowTasksShown.filter(t => selectedIds.has(t.id)), selectedIds.size)}
            </div>
          )}
        </div>
      )}
      {onMoveTasks && <IndentNotice notice={indentNotice} />}

      {/* Bulk action toolbar */}
      {someSelected && onBulkUpdate && (
        <GanttBulkActionBar
          selectedCount={selectedIds.size}
          bulkStatus={bulkStatus}
          bulkPriority={bulkPriority}
          bulkAssignee={bulkAssignee}
          bulkMessage={bulkMessage}
          bulkLoading={bulkLoading}
          setBulkStatus={setBulkStatus}
          setBulkPriority={setBulkPriority}
          setBulkAssignee={setBulkAssignee}
          applyBulkUpdate={applyBulkUpdate}
          handleBulkDelete={handleBulkDelete}
          clearBulkState={clearBulkState}
          hasOnBulkUpdate={!!onBulkUpdate}
          hasOnBulkDelete={!!onBulkDelete}
          linkControls={onBulkLink || onGroupTasks ? (
            <>
              {onBulkLink && <BulkLinkControls selectedIds={Array.from(selectedIds)} onBulkLink={onBulkLink} onLinked={clearBulkState} disabled={bulkLoading} />}
              {onGroupTasks && <BulkGroupControls selectedIds={Array.from(selectedIds)} onGroupTasks={onGroupTasks} onGrouped={clearBulkState} disabled={bulkLoading} />}
            </>
          ) : undefined}
        />
      )}

      {/* No matching tasks message */}
      {rows.length === 0 && baseRows.length > 0 && (
        <div className="text-center py-6 text-sm text-gray-500 dark:text-gray-400">
          No tasks match the current {searchQuery ? 'search' : 'filters'}.
          <button className="ml-2 text-primary-600 hover:text-primary-700 underline" onClick={() => { setSearchQuery(''); clearFilters(); }}>Clear all</button>
        </div>
      )}

      {showTimeline && panelMode !== 'table' && (
        <GanttTimelineStrip
          tasks={tasks}
          projectName={scheduleName}
          view={timelineView}
          onJump={jumpToDate}
        />
      )}

      <div id="gantt-print-container" className="flex overflow-hidden" style={{ maxHeight: '70vh' }}>
        {/* ============================================================= */}
        {/* LEFT: Task table                                               */}
        {/* ============================================================= */}
        {panelMode !== 'gantt' && (
        <GanttGridPanel
          leftPanelRef={leftPanelRef}
          panelMode={panelMode}
          tableWidth={tableWidth}
          orderedColumns={orderedColumns}
          isColVisible={isColVisible}
          getColWidth={getColWidth}
          ganttColDrag={ganttColDrag}
          handleColResizeStart={handleColResizeStart}
          autoFitGanttColumn={autoFitGanttColumn}
          minRowWidth={minRowWidth}
          ganttKeyToTableKey={ganttKeyToTableKey}
          moveColumn={moveColumn}
          columnState={_columnState}
          sortField={sortField}
          sortDirection={sortDirection}
          handleHeaderSort={handleHeaderSort}
          setHeaderSort={setHeaderSort}
          onFilterColumn={onFilterColumn}
          rows={rows}
          taskById={taskById}
          shouldVirtualize={shouldVirtualize}
          totalRowsHeight={totalRowsHeight}
          visStart={visStart}
          visEnd={visEnd}
          rowNumMap={rowNumMap}
          inlineInsertIdx={inlineInsertIdx}
          inlineInsertIsBefore={inlineInsertIsBefore}
          inlineInsert={inlineInsert}
          setInlineInsert={setInlineInsert}
          onInlineInsert={onInlineInsert}
          onInlineInsertBefore={onInlineInsertBefore}
          onQuickAdd={onQuickAdd}
          activeTaskId={activeTaskId}
          focusTaskId={focusTaskId}
          highlightTaskIds={highlightTaskIds}
          selectedIds={selectedIds}
          someSelected={someSelected}
          allSelected={allSelected}
          toggleSelectAll={toggleSelectAll}
          toggleSelect={toggleSelect}
          parentTaskIds={parentTaskIds}
          collapsedIds={collapsedIds}
          toggleCollapse={toggleCollapse}
          editingCell={editingCell}
          editValue={editValue}
          savedCell={savedCell}
          depError={depError}
          focusedCell={focusedCell}
          pasteFlash={pasteFlash}
          setEditValue={setEditValue}
          saveEdit={saveEdit}
          cancelEditing={cancelEditing}
          handleSelectChange={handleSelectChange}
          handleDateChange={handleDateChange}
          handleCellClick={handleCellClick}
          handleKeyDown={handleKeyDown}
          rowDrag={rowDrag}
          handleRowDragStart={handleRowDragStart}
          handleRowDragOver={handleRowDragOver}
          handleRowDrop={handleRowDrop}
          handleRowDragEnd={handleRowDragEnd}
          handleRowClick={handleRowClick}
          handleRowDoubleClick={handleRowDoubleClick}
          handleRowContextMenu={handleRowContextMenu}
          handleInsertAfter={handleInsertAfter}
          setNotesPopup={setNotesPopup}
          setPendingDeleteIds={setPendingDeleteIds}
          workCalendar={workCalendar}
          reviewFlagMap={reviewFlagMap}
          successorMap={successorMap}
          slackByTask={slackByTask}
          extraCtx={extraCtx}
          getDepHealth={getDepHealth}
          onBulkUpdate={onBulkUpdate}
          onTaskClick={onTaskClick}
          onTaskReorder={onTaskReorder}
          onTaskUpdate={onTaskUpdate}
          onInsertAfter={onInsertAfter}
          onDeleteTask={onDeleteTask}
        />
        )}

        {/* Draggable splitter */}
        {panelMode === 'split' && (
        <div
          className={`flex-shrink-0 cursor-col-resize select-none transition-colors ${splitterDrag ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600 hover:bg-primary-400'}`}
          style={{ width: 5 }}
          onMouseDown={(e) => { e.preventDefault(); setSplitterDrag({ startX: e.clientX, startW: tableWidth }); }}
        />
        )}

        {/* ============================================================= */}
        {/* RIGHT: Gantt timeline                                          */}
        {/* ============================================================= */}
        {panelMode !== 'table' && (
        <GanttTimelinePanel
          timelineRef={timelineRef}
          rows={rows}
          taskById={taskById}
          zoom={zoom}
          dayPx={dayPx}
          nonWorkingDates={nonWorkingDates}
          workCalendar={workCalendar}
          minDate={minDate}
          totalDays={totalDays}
          timelineWidth={timelineWidth}
          contentHeight={contentHeight}
          timescale={timescale}
          todayOffset={todayOffset}
          rowTop={rowTop}
          rowNumMap={rowNumMap}
          shouldVirtualize={shouldVirtualize}
          visStart={visStart}
          visEnd={visEnd}
          baselineMap={baselineMap}
          criticalSet={criticalSet}
          selectedIds={selectedIds}
          parentTaskIds={parentTaskIds}
          overallocatedTaskIds={overallocatedTaskIds}
          conflictNotes={conflictNotes}
          taskFloatMap={taskFloatMap}
          taskRiskMap={taskRiskMap}
          depDraw={depDraw}
          depDrawHoverIdx={depDrawHoverIdx}
          arrowPaths={arrowPaths}
          getDepHealth={getDepHealth}
          handleDepDrawMouseDown={handleDepDrawMouseDown}
          drag={drag}
          progressDrag={progressDrag}
          createDrag={createDrag}
          getDragOffset={getDragOffset}
          handleBarMouseDown={handleBarMouseDown}
          handleBarTouchStart={handleBarTouchStart}
          handleProgressMouseDown={handleProgressMouseDown}
          handleTimelineMouseDown={handleTimelineMouseDown}
          handleTimelineTouchStart={handleTimelineTouchStart}
          handleBarClickCb={handleBarClickCb}
          onTaskDragEnd={onTaskDragEnd}
          onTaskUpdate={onTaskUpdate}
          onCreateTaskWithDates={onCreateTaskWithDates}
        />
        )}
      </div>

      {/* Context menu */}
      {contextMenu && (
        <GanttContextMenu
          contextMenu={contextMenu}
          selectedIds={selectedIds}
          someSelected={someSelected}
          onInsertBefore={handleInsertBefore}
          onInsertAfter={handleInsertAfter}
          onInsertBeforeModal={onInsertBefore}
          onInsertAfterModal={onInsertAfter}
          onTaskClick={onTaskClick}
          onDeleteTask={onDeleteTask}
          onBulkDelete={onBulkDelete}
          indentItems={menuIndentItems}
          onIndent={(direction) => moveRows?.(direction, menuTargetIds(contextMenu.task.id, selectedIds))}
          onClose={() => setContextMenu(null)}
          setPendingDeleteIds={setPendingDeleteIds}
        />
      )}

      {/* Legend */}
      <GanttLegend
        criticalPathTaskIds={criticalPathTaskIds}
        baselineTasks={baselineTasks}
        taskFloatMap={taskFloatMap}
        showOverallocation={showOverallocation}
        overallocatedTaskIds={overallocatedTaskIds}
      />

      {/* Print CSS */}
      <style>{`
        @media print {
          .print-legend { display: flex !important; }
          .print\\:hidden { display: none !important; }
          body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          @page { size: landscape; margin: 0.3in; }
          #gantt-print-container { max-height: none !important; overflow: visible !important; }
          nav, aside, header, .fixed { display: none !important; }
          main { padding: 0 !important; margin: 0 !important; }
        }
      `}</style>

      {/* Notes popup editor */}
      {notesPopup && (
        <GanttNotesPopup
          notesPopup={notesPopup}
          tasks={tasks}
          onTaskUpdate={onTaskUpdate}
          setNotesPopup={setNotesPopup}
        />
      )}

      {pendingDeleteIds.length > 0 && (
        <DeleteTasksModal
          tasks={allTasks ?? tasks} // the whole plan, not just the rows the filter shows: the server deletes the whole tree
          ids={pendingDeleteIds}
          onConfirm={confirmBulkDelete}
          onCancel={() => setPendingDeleteIds([])}
        />
      )}

    </div>
  );
}
