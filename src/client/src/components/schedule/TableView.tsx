import { useDoneOnly, DONE_OPTIONS, doneLabel } from './shared/progressStyle';
import { Fragment, useState, useMemo, useCallback, useRef, useEffect, useId } from 'react';
import { BulkDoneToast } from './shared/BulkDoneToast';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Check, Loader2, Trash2, ChevronDown, ChevronRight, PlusCircle, GripVertical } from 'lucide-react';
import type { GanttTask } from './GanttChart';
import { buildRowNumberMap, ROW_H } from './gantt/types';
import { apiService } from '../../services/api';
import type { SavedView } from './SavedViewsDropdown';
import type { ColumnKey, ColumnDef } from './tableColumns';
import { useColumnDragReorder } from '../../hooks/useColumnDragReorder';
import { DeleteTasksModal } from './DeleteTasksModal';
import { deletedHeadingMessage, summariesNeedingChoice, type DeleteChildren } from '../../utils/deleteSummaryChoice';
import { ResourcePickerDropdown } from './ResourcePickerDropdown';
import { TableToolbar } from './table/TableToolbar';
import { TableBulkActionBar } from './table/TableBulkActionBar';
import { BulkLinkControls } from './BulkLinkControls';
import { BulkGroupControls } from './BulkGroupControls';
import { TableHeaderRow } from './table/TableHeaderRow';
import { TableContextMenu } from './table/TableContextMenu';
import { TableNotesPopup } from './table/TableNotesPopup';
import { useTableGrouping, type TableBodyRow } from './table/hooks/useTableGrouping';
import { useInlineCellEdit, TABLE_EDIT_RULES } from './shared/hooks/useInlineCellEdit';
import { useUnmountSafeTimeouts } from './shared/hooks/useUnmountSafeTimeouts';
import { useGridCellState } from './shared/hooks/useGridKeyboardPaste';
import { useTableKeyboard } from './table/hooks/useTableKeyboard';
import { planRowDrop } from './table/rowDrop';
import { GridKeyboardHelp, TABLE_GRID_HELP_ID, TABLE_GRID_CELLS, gridCellId } from './shared/GridKeyboardHelp';
import {
  barColors, priorityColors, priorityOptions,
  formatDate,
  type TableViewProps, type GroupByField, type SortDir, type EditableField,
  type CpmTaskData, type BaselineTaskVariance,
} from './table/types';
import { isCalendarOverdue } from '../../utils/dateUtils';
import { STATUS_LABEL, effectiveTaskStatus, taskStatusLabel, statusChoices } from '../../utils/taskStatus';
import { workingDaysBetween, cpmOffsetToDate } from '../../utils/workingDays';
import { isLockedCell, CALCULATED_CELL_HINTS } from './summaryRollup';
import { cellEditLabel } from './cellEditLabel';
import { buildWbsMap } from './wbs';
import { listenForEscapeCancel } from './shared/escapeCancel';
import { changeMain } from '../../utils/taskPeople';
import { useResourceNameMap, useAssigneeSummary } from './shared/hooks/useResourceNameMap';
import { useAuthStore } from '../../stores/authStore';
import { canSeePayRates } from '../../utils/rateCard';
import { downloadTasksExcel, levelsByParent } from '../../utils/exportExcel';
import { tableExportValue } from './table/tableExport';
import { firstByKey } from '../../utils/lookup';
import { refreshAfterScheduleChange } from '../../utils/scheduleChanged';
import { rowAfterRemoval, refocusGrid } from './shared/gridFocus';
import { useIndentTasks, IndentNotice } from './shared/hooks/useIndentTasks';
import { menuTargetIds, indentAvailability } from './shared/indentPlan';

export function TableView({ tasks, allTasks, scheduleName, onBulkLink, onGroupTasks, scheduleId, onTaskClick, onTaskSelect, activeTaskId, onTaskUpdate, onTaskReorder, onQuickAdd, columnState, cpmData, baselineData, scheduleStartDate, onBulkUpdate, onMoveTasks, onBulkDelete, onInsertAfter, onInsertBefore, onInlineInsert, canUndo, canRedo, undoDescription, redoDescription, onUndo, onRedo, onDuplicateTasks, taskRiskMap, reviewFlagMap, overbookedNotes, focusTaskId, highlightTaskIds, workCalendar, onFilterColumn }: TableViewProps) {
  const doneOnly = useDoneOnly();
  const { visibleKeys, visibleColumns, colWidths, setColWidths, moveColumn } = columnState;
  const queryClient = useQueryClient();

  // Resource / person id → name (shared cache)
  const resourceNameMap = useResourceNameMap();
  const assigneeOf = useAssigneeSummary();


  // Focus a task from a link: open its collapsed phases and groups, then scroll its row
  // to the middle once it has rendered (a few frames — data and layout may still settle).
  // In a long plan (100+ rows, virtualised) only the rows on screen exist, so the table is
  // first scrolled to where the row sits; then it renders and is centred (2026-10-04).
  const virtualRowsRef = useRef<{ on: boolean; rows: TableBodyRow[] }>({ on: false, rows: [] });
  useEffect(() => {
    if (!focusTaskId) return;
    const byId = new Map(tasks.map(t => [t.id, t]));
    if (!byId.has(focusTaskId)) return;
    const ancestors: string[] = [];
    let cur = byId.get(focusTaskId)?.parentTaskId;
    while (cur && byId.has(cur) && ancestors.length < 20) { ancestors.push(cur); cur = byId.get(cur)?.parentTaskId; }
    setCollapsedSummaries(prev => (ancestors.some(a => prev.has(a)) ? new Set([...prev].filter(id => !ancestors.includes(id))) : prev));
    setCollapsedGroups(prev => (prev.size ? new Set() : prev));
    let tries = 0;
    let frame = 0;
    const seek = () => {
      const row = document.querySelector(`tr[data-task-id="${CSS.escape(focusTaskId)}"]`);
      if (row) { row.scrollIntoView({ block: 'center' }); return; }
      const box = scrollContainerRef.current;
      const idx = virtualRowsRef.current.on ? virtualRowsRef.current.rows.findIndex(r => r.kind === 'task' && r.task.id === focusTaskId) : -1;
      if (box && idx >= 0) {
        box.scrollTop = Math.max(0, idx * ROW_H - box.clientHeight / 2);
        setScrollTop(box.scrollTop);
      }
      if (++tries < 30) frame = requestAnimationFrame(seek);
    };
    frame = requestAnimationFrame(seek);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTaskId]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkPriority, setBulkPriority] = useState('');
  const [bulkAssignee, setBulkAssignee] = useState('');
  const [bulkMessage, setBulkMessage] = useState('');
  const [bulkDone, setBulkDone] = useState('');
  const [bulkLoading, setBulkLoading] = useState(false);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[] | null>(null);
  // Ids of the hidden "Calculated: … hours × rate" texts the Budget / Actual Cost cells point to
  const calcHintId = useId();
  const [notesPopup, setNotesPopup] = useState<{ taskId: string; value: string; x: number; y: number } | null>(null);
  // Focused cell, copied cell value, copied rows, pasted-cell flash (shared with the Gantt grid)
  const {
    focusedCell, setFocusedCell, copiedValue, setCopiedValue, pasteFlash, flashPaste, copiedTasks, setCopiedTasks,
  } = useGridCellState<EditableField>();
  const [inlineInsert, setInlineInsert] = useState<{ afterTaskId: string; parentTaskId?: string } | null>(null);
  const measureCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Clear inline insert when tasks change (creation succeeded)
  const prevTasksLenRef = useRef(tasks.length);
  useEffect(() => {
    if (tasks.length !== prevTasksLenRef.current && inlineInsert) {
      setInlineInsert(null);
    }
    prevTasksLenRef.current = tasks.length;
  }, [tasks.length, inlineInsert]);

  const colDragKeys = useMemo(() => visibleColumns.map(c => c.key), [visibleColumns]);
  const colDrag = useColumnDragReorder({
    orderedKeys: colDragKeys,
    onReorder: (newOrder) => columnState.setColumnOrder(newOrder),
    isFixed: (key) => key === 'rowNum',
  });

  const loadSavedView = useCallback((view: SavedView) => {
    columnState.setVisibleKeys(new Set(view.columns));
    setSortField(view.sortField);
    setSortDir(view.sortDir);
  }, [columnState]);

  // Column resize handler
  const resizingRef = useRef<{ key: string; startX: number; startW: number } | null>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => { resizeCleanupRef.current?.(); };
  }, []);

  const handleResizeStart = useCallback((e: React.MouseEvent, colKey: string, currentWidth: number) => {
    e.preventDefault();
    e.stopPropagation();
    resizingRef.current = { key: colKey, startX: e.clientX, startW: currentWidth };

    const onMove = (ev: MouseEvent) => {
      if (!resizingRef.current) return;
      const diff = ev.clientX - resizingRef.current.startX;
      const newW = Math.max(60, resizingRef.current.startW + diff);
      setColWidths(prev => ({ ...prev, [resizingRef.current!.key]: newW }));
    };
    const onUp = () => {
      resizingRef.current = null;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      resizeCleanupRef.current = null;
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    resizeCleanupRef.current = onUp;
  }, [setColWidths]);

  const inputRef = useRef<HTMLInputElement | HTMLSelectElement | null>(null);

  // Row number maps
  // Fixed row numbers (MS Project-style ID): position in the full plan, unaffected by
  // sort, filter or collapse
  const rowNumMap = useMemo(() => buildRowNumberMap(allTasks ?? tasks), [allTasks, tasks]);
  // taskId → task for the Predecessors / Successors hover names (first task with that id, as find gave)
  const taskById = useMemo(() => firstByKey(tasks, t => t.id), [tasks]);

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
      case 'progressPercentage': return String(task.progressPercentage ?? 0);
      case 'assignedTo': return task.assignedTo || '';
      case 'notes': return task.description || '';
      case 'duration': {
        if (task.startDate && task.endDate) {
          const diff = (workingDaysBetween(task.startDate, task.endDate, workCalendar) ?? 0);
          return String(diff > 0 ? diff : 0);
        }
        return task.estimatedDays != null ? String(task.estimatedDays) : '';
      }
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
      case 'budgetAllocated': return (task as any).budgetAllocated != null ? String((task as any).budgetAllocated) : '';
      case 'actualCost': return (task as any).actualCost != null ? String((task as any).actualCost) : '';
      case 'actualStartDate': return (task as any).actualStartDate || '';
      case 'actualEndDate': return (task as any).actualEndDate || '';
      case 'constraintType': return (task as any).constraintType || 'ASAP';
      case 'constraintDate': return (task as any).constraintDate || '';
      // Same edit text as the Gantt grid's Work
      case 'estimatedDurationHours': return task.estimatedDurationHours != null ? String(task.estimatedDurationHours) : '';
      default: return '';
    }
  }, [rowNumMap, workCalendar]);

  // Inline editing state & helpers (shared with the Gantt grid: shared/hooks/useInlineCellEdit)
  const {
    editingCell, editValue, setEditValue, savingCell, setSavingCell, savedCell, finishSave,
    depError, setDepError,
    startEditing, cancelEditing, saveEdit, handleKeyDown, handleSelectChange, handleDateChange,
  } = useInlineCellEdit<EditableField>({
    tasks, onTaskUpdate, getTaskFieldValue, rowNumToTaskId, workCalendar, rules: TABLE_EDIT_RULES,
  });

  useEffect(() => {
    if (editingCell && inputRef.current) inputRef.current.focus();
  }, [editingCell]);

  // CPM lookup map
  // A plan with no links has no critical path: every task would show day 0 and a meaningless
  // slack, so its CPM columns stay blank (review 2026-10-21, now that Total slack shows by default)
  const cpmMap = useMemo(() => {
    const map = new Map<string, CpmTaskData>();
    if (cpmData?.tasks && cpmData.hasLinks !== false) {
      for (const t of cpmData.tasks) map.set(t.taskId, t);
    }
    return map;
  }, [cpmData]);
  // Critical-path offsets are working days from the earliest task start (as the server counts them)
  const cpmOrigin = useMemo(() => {
    let min: string | null = null;
    for (const t of allTasks ?? tasks) {
      const s = t.startDate?.slice(0, 10);
      if (s && (!min || s < min)) min = s;
    }
    return min ?? scheduleStartDate?.slice(0, 10) ?? null;
  }, [allTasks, tasks, scheduleStartDate]);

  // Baseline lookup map
  const baselineMap = useMemo(() => {
    const map = new Map<string, BaselineTaskVariance>();
    if (baselineData?.taskVariances) {
      for (const t of baselineData.taskVariances) map.set(t.taskId, t);
    }
    return map;
  }, [baselineData]);

  // WBS computation
  const wbsMap = useMemo(() => buildWbsMap(allTasks ?? tasks), [allTasks, tasks]);

  // Map visible ColumnKeys to EditableField names for arrow key navigation
  const visibleFieldOrder = useMemo(() => {
    const colKeyToField: Record<string, EditableField> = {
      name: 'name', status: 'status', priority: 'priority', startDate: 'startDate',
      endDate: 'endDate', progressPercentage: 'progressPercentage', assignedTo: 'assignedTo',
      duration: 'duration', dependency: 'dependency', notes: 'notes',
      budgetAllocated: 'budgetAllocated', actualCost: 'actualCost',
      actualStartDate: 'actualStartDate', actualEndDate: 'actualEndDate',
      constraintType: 'constraintType', constraintDate: 'constraintDate',
      estimatedDurationHours: 'estimatedDurationHours',
    };
    return visibleColumns
      .filter(c => colKeyToField[c.key])
      .map(c => colKeyToField[c.key]);
  }, [visibleColumns]);

  const isFocused = (taskId: string, field: string) =>
    focusedCell?.taskId === taskId && focusedCell.field === field && !editingCell;

  const isPasteFlash = (taskId: string, field: string) =>
    pasteFlash?.taskId === taskId && pasteFlash.field === field;

  // Sort + group-by + the flattened, collapse-aware row list (table/hooks/useTableGrouping)
  const {
    sortField, setSortField, sortDir, setSortDir,
    groupBy, setGroupBy,
    setCollapsedGroups,
    collapsedSummaries, setCollapsedSummaries,
    toggleSort,
    visibleSorted, summaryTaskIds, toggleSummaryCollapse,
    toggleGroupCollapse, bodyRows,
  } = useTableGrouping({ tasks, cpmMap, baselineMap, workCalendar, rowNumMap, resourceNameOf: resourceNameMap });

  // Build hierarchical ordering
  const levelMap = useMemo(() => levelsByParent(tasks), [tasks]);

  // Row drag reorder state: the dragged task and the task under the pointer, by id (the rows on
  // screen are not the plan's rows by position once grouped or windowed)
  const [rowDrag, setRowDrag] = useState<{ taskId: string; targetTaskId: string } | null>(null);
  const tbodyRef = useRef<HTMLTableSectionElement | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const OVERSCAN = 20;

  // Virtualization: only the rows on screen (plus overscan) are rendered. Grouped or not, the body
  // is one flat list of rows (group headings + tasks), so grouping no longer renders every row.
  const useVirtualization = bodyRows.length >= 100;
  const containerHeight = scrollContainerRef.current?.clientHeight ?? 600;
  const startRow = useVirtualization ? Math.max(0, Math.floor(scrollTop / ROW_H) - OVERSCAN) : 0;
  const endRow = useVirtualization ? Math.min(bodyRows.length, Math.ceil((scrollTop + containerHeight) / ROW_H) + OVERSCAN) : bodyRows.length;
  virtualRowsRef.current = { on: useVirtualization, rows: bodyRows };

  // The task rows in the order they are shown: grouped, group by group without collapsed groups'
  // tasks (review 2026-10-11) — the arrow keys and where the focus lands follow it
  const rowTasks = useMemo(
    () => (groupBy ? bodyRows.flatMap(r => (r.kind === 'task' ? [r.task] : [])) : visibleSorted),
    [groupBy, bodyRows, visibleSorted],
  );

  // Not while sorted or grouped: the rows are not in plan order then, so "drop between these two"
  // has no place in the plan (audit 2: a grouped drop used to move the wrong tasks)
  const canDragRows = !!onTaskReorder && !editingCell && selectedIds.size === 0 && !sortField && !groupBy;

  const getDescendantIds = useCallback((taskId: string, allTasks: GanttTask[]): Set<string> => {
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
  }, []);

  const handleGripMouseDown = useCallback((e: React.MouseEvent, task: GanttTask) => {
    if (!canDragRows) return;
    e.preventDefault();
    e.stopPropagation();

    setRowDrag({ taskId: task.id, targetTaskId: task.id });

    const onMove = (ev: MouseEvent) => {
      if (!tbodyRef.current) return;
      const rows = tbodyRef.current.querySelectorAll('tr[data-task-id]');
      for (const row of rows) {
        const rect = row.getBoundingClientRect();
        if (ev.clientY >= rect.top && ev.clientY <= rect.bottom) {
          const id = row.getAttribute('data-task-id');
          if (id) setRowDrag(prev => prev ? { ...prev, targetTaskId: id } : null);
          break;
        }
      }
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      stopEscape();
      setRowDrag(prev => {
        if (!prev || !onTaskReorder) return null;
        const updates = planRowDrop(visibleSorted, prev.taskId, prev.targetTaskId, getDescendantIds);
        if (updates) onTaskReorder(updates);
        return null;
      });
    };

    // Escape: the row stays where it was, nothing saved
    const stopEscape = listenForEscapeCancel(() => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      stopEscape();
      setRowDrag(null);
    });
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [canDragRows, onTaskReorder, visibleSorted, getDescendantIds]);

  // Successor map
  const successorMap = useMemo(() => {
    const map = new Map<string, Array<{ successorId: string; type: string; lag: number }>>();
    for (const t of tasks) {
      if (!t.dependencies) continue;
      for (const dep of t.dependencies) {
        const existing = map.get(dep.dependencyId) || [];
        existing.push({ successorId: t.id, type: dep.dependencyType || 'FS', lag: dep.lagDays || 0 });
        map.set(dep.dependencyId, existing);
      }
    }
    return map;
  }, [tasks]);

  // Export to Excel: the columns on screen, in order, for the rows on screen (grouped as shown)
  const seesPay = canSeePayRates(useAuthStore(s => s.user));
  const exportExcel = useCallback(() => {
    const dateCache = new Map<string, string | null>();
    return downloadTasksExcel({
      tasks: rowTasks,
      columns: visibleColumns,
      canSeePay: seesPay,
      levelOf: t => levelMap.get(t.id) ?? 0,
      value: (task, key) => tableExportValue(task, key, {
        names: resourceNameMap, rowNumMap, wbsMap, successorMap, cpmMap, baselineMap, cpmOrigin, workCalendar, dateCache,
        dependencyText: t => getTaskFieldValue(t, 'dependency'),
        durationDays: t => {
          const days = t.startDate && t.endDate ? (workingDaysBetween(t.startDate, t.endDate, workCalendar) ?? 0) : 0;
          return days > 0 ? days : (t.estimatedDays ?? null);
        },
      }),
    }, scheduleName || 'tasks');
  }, [rowTasks, visibleColumns, seesPay, levelMap, resourceNameMap, rowNumMap, wbsMap, successorMap, cpmMap, baselineMap, cpmOrigin, workCalendar, getTaskFieldValue, scheduleName]);

  const getDepHealth = useCallback((depTaskId: string): 'satisfied' | 'in_progress' | 'at_risk' => {
    // the lookup built once above (it searched the whole plan for every predecessor shown; 2026-10-10)
    const depTask = taskById.get(depTaskId);
    if (!depTask) return 'at_risk';
    if (depTask.status === 'completed') return 'satisfied';
    if (depTask.status === 'in_progress') return 'in_progress';
    // Calendar-day comparison: a dependency due today is not yet at risk.
    if (depTask.endDate && isCalendarOverdue(depTask.endDate)) return 'at_risk';
    return 'in_progress';
  }, [taskById]);

  // Column auto-fit
  const getCellText = useCallback((task: GanttTask, colKey: ColumnKey): string => {
    switch (colKey) {
      case 'name': return task.name || '';
      case 'status': return task.status?.replace('_', ' ') || '';
      case 'priority': return task.priority || 'medium';
      case 'startDate': return task.startDate ? formatDate(task.startDate) : '\u2014';
      case 'endDate': return task.endDate ? formatDate(task.endDate) : '\u2014';
      case 'progressPercentage': return `${task.progressPercentage ?? 0}%`;
      case 'assignedTo': return assigneeOf(task).names.join(', ') || '\u2014';
      case 'duration': {
        if (task.startDate && task.endDate) {
          const diff = (workingDaysBetween(task.startDate, task.endDate, workCalendar) ?? 0);
          return diff > 0 ? `${diff}d` : '\u2014';
        }
        return task.estimatedDays != null ? `${task.estimatedDays}d` : '\u2014';
      }
      case 'dependency': return getTaskFieldValue(task, 'dependency');
      case 'successor': {
        const succs = successorMap.get(task.id);
        if (!succs || succs.length === 0) return '\u2014';
        return succs.map(s => {
          const succRowNum = rowNumMap.get(s.successorId);
          return succRowNum ? String(succRowNum) : '';
        }).filter(Boolean).join(',') || '\u2014';
      }
      case 'notes': return task.description || '\u2014';
      case 'budgetAllocated': return (task as any).budgetAllocated != null ? `$${Number((task as any).budgetAllocated).toLocaleString()}` : '\u2014';
      case 'actualCost': return (task as any).actualCost != null ? `$${Number((task as any).actualCost).toLocaleString()}` : '\u2014';
      case 'actualStartDate': return (task as any).actualStartDate ? formatDate((task as any).actualStartDate) : '\u2014';
      case 'actualEndDate': return (task as any).actualEndDate ? formatDate((task as any).actualEndDate) : '\u2014';
      case 'baselineDuration': return (task as any).baselineDurationDays != null ? `${Number((task as any).baselineDurationDays)}d` : '\u2014';
      case 'baselineCost': return (task as any).baselineCost != null ? `$${Number((task as any).baselineCost).toLocaleString()}` : '\u2014';
      case 'wbs': return wbsMap.get(task.id) || '\u2014';
      case 'rowNum': return String(rowNumMap.get(task.id) || '\u2014');
      case 'estimatedDurationHours': return task.estimatedDurationHours != null ? `${task.estimatedDurationHours}h` : '\u2014';
      default: return '\u2014';
    }
  }, [wbsMap, rowNumMap, getTaskFieldValue, successorMap, workCalendar, assigneeOf]);

  const autoFitColumn = useCallback((colKey: ColumnKey) => {
    if (!measureCanvasRef.current) {
      measureCanvasRef.current = document.createElement('canvas');
    }
    const ctx = measureCanvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.font = '12px ui-sans-serif, system-ui, sans-serif';

    const colDef = visibleColumns.find(c => c.key === colKey);
    let maxW = ctx.measureText(colDef?.label || colKey).width;

    for (const task of visibleSorted) {
      const text = getCellText(task, colKey);
      const w = ctx.measureText(text).width;
      if (w > maxW) maxW = w;
    }

    const newWidth = Math.min(400, Math.max(60, Math.ceil(maxW + 32)));
    setColWidths(prev => ({ ...prev, [colKey]: newWidth }));
  }, [visibleColumns, visibleSorted, getCellText, setColWidths]);

  // Dropdown fields open immediately on first click (no select-first requirement)
  const IMMEDIATE_EDIT_FIELDS = new Set<EditableField>(['assignedTo', 'status', 'priority']);
  const handleCellClick = useCallback((taskId: string, field: EditableField, task: GanttTask) => {
    if (editingCell?.taskId === taskId && editingCell.field === field) return;
    if (activeTaskId === taskId || IMMEDIATE_EDIT_FIELDS.has(field)) {
      if (activeTaskId !== taskId) onTaskSelect?.(task);
      startEditing(taskId, field, task);
    } else {
      onTaskSelect?.(task);
      setFocusedCell({ taskId, field });
    }
  }, [editingCell, activeTaskId, startEditing, onTaskSelect]);

  const isEditing = (taskId: string, field: string) =>
    editingCell?.taskId === taskId && editingCell.field === field;

  const isSaving = (taskId: string, field: string) =>
    savingCell?.taskId === taskId && savingCell.field === field;

  const isSaved = (taskId: string, field: string) =>
    savedCell?.taskId === taskId && savedCell.field === field;

  const editableCellClass = (taskId: string, field: string, task?: GanttTask) => {
    // A muted colour that still reads 4.5:1 on the summary row in both themes (opacity-70 gave 3.3:1 in dark; audit 2 L4)
    if (isLockedCell(task, field)) {
      return 'relative cursor-default !text-gray-600 dark:!text-gray-400';
    }
    const base = 'relative cursor-pointer transition-all duration-150';
    if (isEditing(taskId, field)) return `${base} ring-2 ring-blue-400 ring-inset rounded`;
    if (isPasteFlash(taskId, field)) return `${base} ring-2 ring-green-400 ring-inset rounded bg-green-50 dark:bg-green-900/20`;
    if (isFocused(taskId, field)) return `${base} ring-2 ring-primary-500 ring-inset rounded bg-primary-50/30 dark:bg-primary-900/20`;
    if (isSaved(taskId, field)) return `${base} bg-green-50 dark:bg-green-900/20`;
    return `${base} hover:bg-blue-50/50 dark:hover:bg-blue-900/20 group/cell`;
  };
  // A cell the arrow keys can reach: its id (the table's aria-activedescendant points at it while the
  // arrow keys are on it) and, for a calculated or rolled-up value, that it can't be changed
  const cellA11y = (task: GanttTask, field: string) => ({
    id: gridCellId(TABLE_GRID_CELLS, task.id, field),
    'aria-readonly': !onTaskUpdate || isLockedCell(task, field) ? true : undefined,
  });

  // Selection helpers
  const allSelected = visibleSorted.length > 0 && visibleSorted.every(t => selectedIds.has(t.id));
  const someSelected = selectedIds.size > 0;

  const toggleSelectAll = useCallback(() => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(visibleSorted.map(t => t.id)));
  }, [allSelected, visibleSorted]);

  const toggleSelect = useCallback((taskId: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  }, []);

  // Bulk messages clear after 3 s; the timers are cleared if the Table goes away first
  const later = useUnmountSafeTimeouts();
  const showBulkSuccess = useCallback((msg: string) => {
    setBulkMessage(msg);
    later(() => setBulkMessage(''), 3000);
  }, [later]);
  // A bulk change/delete that worked goes to the green message at the bottom: the bulk bar
  // closes when the selection clears, so its own text could never be seen. Only when the page
  // doesn't say it itself: the schedule page's Undo message ("Status changed on 2 tasks · Undo")
  // already does, and two messages at once competed (audit 2 M5).
  const showBulkDone = useCallback((msg: string, saidByPage: boolean) => {
    if (saidByPage) return;
    setBulkDone(msg);
    later(() => setBulkDone(''), 3000);
  }, [later]);

  // After a bulk change or a delete the bar / row that had the focus is gone: the focus goes back
  // on the table, on the given row (audit 2 M4)
  const focusGridOn = useCallback((taskId: string | null) => {
    const field = visibleFieldOrder[0];
    const cell = taskId && field ? { taskId, field } : null;
    if (cell) setFocusedCell(cell);
    refocusGrid(tableRef.current, () => { if (cell) setFocusedCell(cell); });
  }, [visibleFieldOrder, setFocusedCell]);

  const clearBulkState = useCallback(() => {
    setSelectedIds(new Set());
    setBulkStatus('');
    setBulkPriority('');
    setBulkAssignee('');
  }, []);

  const applyBulkUpdate = useCallback(async (field: string, value: string) => {
    if (!value || selectedIds.size === 0) return;
    setBulkLoading(true);
    try {
      const taskIds = Array.from(selectedIds);
      if (onBulkUpdate) {
        await onBulkUpdate(taskIds, field, value);
      } else if (field === 'status') {
        await apiService.bulkUpdateTaskStatus(scheduleId, taskIds, value);
      } else {
        await apiService.bulkUpdateTasks(
          taskIds.map(id => ({ id, scheduleId, [field]: value }))
        );
      }
      queryClient.invalidateQueries({ queryKey: ['tasks', scheduleId] });
      showBulkDone(`Updated ${selectedIds.size} task${selectedIds.size > 1 ? 's' : ''}`, !!onBulkUpdate);
      clearBulkState();
      focusGridOn(rowTasks.find(t => selectedIds.has(t.id))?.id ?? null);
    } catch (err) {
      console.error('Bulk update failed:', err);
      setBulkMessage('Some updates failed');
      later(() => setBulkMessage(''), 3000);
    } finally {
      setBulkLoading(false);
    }
  }, [selectedIds, onBulkUpdate, scheduleId, queryClient, showBulkDone, clearBulkState, later, focusGridOn, rowTasks]);

  const confirmAndDeleteTasks = useCallback(async (taskIds: string[], children: DeleteChildren) => {
    // The row the focus lands on afterwards: the next one that stays (worked out before they go)
    // (a heading deleted with its tasks takes them too; the message says what happened to them)
    const everyTask = allTasks ?? tasks;
    const choice = summariesNeedingChoice(everyTask, taskIds);
    const gone = new Set(taskIds);
    if (children === 'delete') choice?.below.forEach(t => gone.add(t.id));
    const landOn = rowAfterRemoval(rowTasks, gone);
    setBulkLoading(true);
    try {
      if (onBulkDelete) {
        await onBulkDelete(taskIds, children); // the Schedule screen's delete refreshes every view of the plan
      } else {
        await apiService.bulkDeleteTasks(scheduleId, taskIds, children);
        refreshAfterScheduleChange(queryClient, { scheduleId, projectId: undefined });
      }
      showBulkDone(choice
        ? deletedHeadingMessage(everyTask.filter(t => taskIds.includes(t.id)), choice.below.length, children)
        : `Deleted ${taskIds.length} task${taskIds.length > 1 ? 's' : ''}`, !!onBulkDelete);
      clearBulkState();
      focusGridOn(landOn);
    } catch (err) {
      console.error('Delete failed:', err);
      setBulkMessage('Some deletes failed');
      later(() => setBulkMessage(''), 3000);
    } finally {
      setBulkLoading(false);
    }
  }, [onBulkDelete, scheduleId, queryClient, showBulkDone, clearBulkState, later, focusGridOn, rowTasks, allTasks, tasks]);

  const handleDeleteTasks = useCallback((taskIds: string[]) => {
    if (taskIds.length === 0) return;
    setPendingDeleteIds(taskIds);
  }, []);

  const handleBulkDelete = useCallback(() => handleDeleteTasks(Array.from(selectedIds)), [handleDeleteTasks, selectedIds]);

  const handleRowDelete = useCallback((taskId: string) => handleDeleteTasks([taskId]), [handleDeleteTasks]);

  // Context menu state
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; task: GanttTask } | null>(null);

  // Indent / outdent (keys and the right-click menu): one decision shared with the Gantt, one Undo
  // message, and a line saying why when nothing can move
  // "the row above" is the plan's only while the list is neither sorted, grouped nor filtered
  const inPlanOrder = !sortField && !groupBy && (allTasks ?? tasks).length === tasks.length;
  const { move: moveRows, notice: indentNotice } = useIndentTasks({ rowTasks: visibleSorted, allTasks: allTasks ?? tasks, onMoveTasks, inPlanOrder });
  const menuIndentItems = useMemo(
    () => (contextMenu && moveRows ? indentAvailability(menuTargetIds(contextMenu.task.id, selectedIds), visibleSorted, allTasks ?? tasks, inPlanOrder) : { outdent: false, indent: false }),
    [contextMenu, moveRows, selectedIds, visibleSorted, allTasks, tasks, inPlanOrder],
  );

  // Context menu handlers
  const handleContextInlineInsert = useCallback((afterTaskId: string, parentTaskId?: string) => {
    setInlineInsert({ afterTaskId, parentTaskId });
  }, []);

  // Keyboard: Delete, copy/paste, Ctrl+D, Tab indent, Escape, arrows / Enter / F2; focus back on
  // a cell after editing (table/hooks/useTableKeyboard; the steps shared with the Gantt grid are
  // in shared/hooks/useGridKeyboardPaste)
  // Enter / F2 on a cell: edit it. Someone who cannot change the plan has nothing to edit, so on the
  // task's name the key opens the task, as their click does (keyboard access, same as the mouse).
  const editOrOpen = useCallback((taskId: string, field: EditableField, task: GanttTask) => {
    if (onTaskUpdate) startEditing(taskId, field, task);
    else if (field === 'name') onTaskClick(task);
  }, [onTaskUpdate, startEditing, onTaskClick]);

  useTableKeyboard({
    tasks, visibleSorted, rowTasks, visibleFieldOrder, selectedIds, activeTaskId, editingCell,
    focusedCell, setFocusedCell, copiedValue, setCopiedValue, copiedTasks, setCopiedTasks, flashPaste,
    contextMenu, setContextMenu, onTaskUpdate, onIndent: moveRows, onDuplicateTasks, onTaskSelect,
    startEditing: editOrOpen, getTaskFieldValue, handleBulkDelete, handleDeleteTasks, showBulkSuccess,
    workCalendar, rowNumToTaskId,
  });

  // Click-away to dismiss context menu
  useEffect(() => {
    if (!contextMenu) return;
    const dismiss = () => setContextMenu(null);
    document.addEventListener('click', dismiss);
    return () => document.removeEventListener('click', dismiss);
  }, [contextMenu]);

  // Click-away to dismiss notes popup (auto-save)
  useEffect(() => {
    if (!notesPopup) return;
    const dismiss = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.fixed.z-50')) return;
      const task = tasks.find(t => t.id === notesPopup.taskId);
      if (task && notesPopup.value !== (task.description || '')) {
        onTaskUpdate?.(notesPopup.taskId, { description: notesPopup.value });
      }
      setNotesPopup(null);
    };
    document.addEventListener('mousedown', dismiss);
    return () => document.removeEventListener('mousedown', dismiss);
  }, [notesPopup, tasks, onTaskUpdate]);

  const renderSaveIndicator = (taskId: string, field: string) => {
    if (isSaving(taskId, field)) {
      return (
        <span className="absolute top-1 right-1">
          <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />
        </span>
      );
    }
    if (isSaved(taskId, field)) {
      return (
        <span className="absolute top-1 right-1">
          <Check className="w-3 h-3 text-green-600" />
        </span>
      );
    }
    return null;
  };

  const renderHoverPencil = (taskId: string, field: string) => {
    if (isEditing(taskId, field) || isSaving(taskId, field) || isSaved(taskId, field)) return null;
    return (
      <span className="absolute top-1 right-1 opacity-0 group-hover/cell:opacity-100 transition-opacity" aria-hidden="true">
        <Pencil className="w-2.5 h-2.5 text-gray-500 dark:text-gray-400" />
      </span>
    );
  };

  const formatCpmDate = (offset: number | undefined, kind: 'start' | 'finish', duration = 1): string => {
    if (offset === undefined) return '\u2014';
    const date = cpmOrigin ? cpmOffsetToDate(cpmOrigin, offset, kind, duration, workCalendar) : null;
    return date ? formatDate(date) : `Day ${offset}`;
  };

  const renderVarianceBadge = (days: number | undefined): React.ReactNode => {
    if (days === undefined || days === null) return '\u2014';
    if (days === 0) return <span className="text-xs text-gray-500 dark:text-gray-400">0d</span>;
    const color = days > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400';
    const prefix = days > 0 ? '+' : '';
    return <span className={`text-xs font-medium ${color}`}>{prefix}{days}d</span>;
  };

  // Render a single cell for a given column definition
  const renderCell = (task: GanttTask, col: ColumnDef): React.ReactNode => {
    const statusStyle = barColors[effectiveTaskStatus(task)] || barColors.pending;
    const priorityStyle = priorityColors[task.priority || 'medium'] || priorityColors.medium;
    const progress = task.progressPercentage ?? 0;
    const cpm = cpmMap.get(task.id);
    const baseline = baselineMap.get(task.id);

    switch (col.key) {
      case 'name':
        return (
          <td
            key={col.key}
            className={`px-3 py-2 font-medium text-gray-900 dark:text-white min-w-[200px] max-w-0 overflow-hidden !text-left ${overbookedNotes?.has(task.id) ? 'border-l-[3px] border-l-amber-500' : ''} ${editableCellClass(task.id, 'name', task)}`}
            {...cellA11y(task, 'name')}
            role="rowheader"
            onClick={() => (onTaskUpdate ? handleCellClick(task.id, 'name', task) : onTaskClick(task))}
          >
            {isEditing(task.id, 'name') ? (
              <input
                aria-label={cellEditLabel('name', task.name)}
                ref={el => { inputRef.current = el; }}
                type="text"
                className="w-full text-xs border-0 bg-transparent px-0 py-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-inset font-medium text-gray-900 dark:text-white"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onKeyDown={e => handleKeyDown(e, task.id, 'name')}
                onBlur={() => saveEdit(task.id, 'name', editValue)}
              />
            ) : (
              <div className="flex items-center gap-1 min-w-0" style={{ paddingLeft: `${(levelMap.get(task.id) || 0) * 20}px` }}>
                {summaryTaskIds.has(task.id) ? (
                  <button
                    type="button"
                    className="w-4 h-4 flex items-center justify-center text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 flex-shrink-0"
                    onClick={(e) => { e.stopPropagation(); toggleSummaryCollapse(task.id); }}
                    title={collapsedSummaries.has(task.id) ? 'Expand children' : 'Collapse children'}
                    aria-label={`${collapsedSummaries.has(task.id) ? 'Expand' : 'Collapse'} ${task.name}`}
                    aria-expanded={!collapsedSummaries.has(task.id)}
                  >
                    <svg aria-hidden="true" className={`w-3 h-3 ${collapsedSummaries.has(task.id) ? '' : 'rotate-90'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ) : (
                  <span className="w-4 flex-shrink-0" />
                )}
                {task.isMilestone && (
                  <span className="inline-block w-2.5 h-2.5 rotate-45 bg-amber-500 flex-shrink-0" title="Milestone" />
                )}
                <span className="truncate min-w-0" title={task.name}>{task.name}</span>
                {overbookedNotes?.has(task.id) && (
                  <span className="truncate min-w-0 text-xs font-semibold text-amber-700 dark:text-amber-400" title={overbookedNotes.get(task.id)!.join('; ')}>· {overbookedNotes.get(task.id)!.join('; ')}</span>
                )}
              </div>
            )}
            {renderSaveIndicator(task.id, 'name')}
            {renderHoverPencil(task.id, 'name')}
          </td>
        );

      case 'status':
        return (
          <td
            key={col.key}
            className={`px-3 py-2 w-28 ${editableCellClass(task.id, 'status', task)}`}
            {...cellA11y(task, 'status')}
            onClick={() => handleCellClick(task.id, 'status', task)}
          >
            {isEditing(task.id, 'status') ? (
              <select
                aria-label={cellEditLabel('status', task.name)}
                ref={el => { inputRef.current = el; }}
                className="text-xs border border-primary-300 dark:border-primary-600 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-800 dark:text-gray-100"
                value={statusChoices(editValue).value}
                onChange={e => handleSelectChange(task.id, 'status', e.target.value)}
                onBlur={() => cancelEditing()}
                onKeyDown={e => { if (e.key === 'Escape') cancelEditing(); }}
              >
                {statusChoices(editValue).options.map(s => (
                  <option key={s} value={s}>{STATUS_LABEL[s] ?? s}</option>
                ))}
              </select>
            ) : (
              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                {taskStatusLabel(task)}
              </span>
            )}
            {renderSaveIndicator(task.id, 'status')}
            {renderHoverPencil(task.id, 'status')}
          </td>
        );

      case 'priority':
        return (
          <td
            key={col.key}
            className={`px-3 py-2 w-24 ${editableCellClass(task.id, 'priority', task)}`}
            {...cellA11y(task, 'priority')}
            onClick={() => handleCellClick(task.id, 'priority', task)}
          >
            {isEditing(task.id, 'priority') ? (
              <select
                aria-label={cellEditLabel('priority', task.name)}
                ref={el => { inputRef.current = el; }}
                className="text-xs border border-primary-300 dark:border-primary-600 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-800 dark:text-gray-100"
                value={editValue}
                onChange={e => handleSelectChange(task.id, 'priority', e.target.value)}
                onBlur={() => cancelEditing()}
                onKeyDown={e => { if (e.key === 'Escape') cancelEditing(); }}
              >
                {priorityOptions.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            ) : (
              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${priorityStyle}`}>
                {task.priority || 'medium'}
              </span>
            )}
            {renderSaveIndicator(task.id, 'priority')}
            {renderHoverPencil(task.id, 'priority')}
          </td>
        );

      case 'startDate':
        return (
          <td
            key={col.key}
            className={`px-3 py-2 text-xs text-gray-600 dark:text-gray-300 w-28 ${editableCellClass(task.id, 'startDate', task)}`}
            {...cellA11y(task, 'startDate')}
            onClick={() => handleCellClick(task.id, 'startDate', task)}
          >
            {isEditing(task.id, 'startDate') ? (
              <input
                aria-label={cellEditLabel('startDate', task.name)}
                ref={el => { inputRef.current = el; }}
                type="date"
                className="text-xs border border-primary-300 dark:border-primary-600 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-800 dark:text-gray-100"
                value={editValue}
                onChange={e => handleDateChange(task.id, 'startDate', e.target.value)}
                onBlur={() => cancelEditing()}
                onKeyDown={e => { if (e.key === 'Escape') cancelEditing(); }}
              />
            ) : (
              formatDate(task.startDate)
            )}
            {renderSaveIndicator(task.id, 'startDate')}
            {renderHoverPencil(task.id, 'startDate')}
          </td>
        );

      case 'endDate':
        return (
          <td
            key={col.key}
            className={`px-3 py-2 text-xs text-gray-600 dark:text-gray-300 w-28 ${editableCellClass(task.id, 'endDate', task)}`}
            {...cellA11y(task, 'endDate')}
            onClick={() => handleCellClick(task.id, 'endDate', task)}
          >
            {isEditing(task.id, 'endDate') ? (
              <input
                aria-label={cellEditLabel('endDate', task.name)}
                ref={el => { inputRef.current = el; }}
                type="date"
                className="text-xs border border-primary-300 dark:border-primary-600 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-800 dark:text-gray-100"
                value={editValue}
                onChange={e => handleDateChange(task.id, 'endDate', e.target.value)}
                onBlur={() => cancelEditing()}
                onKeyDown={e => { if (e.key === 'Escape') cancelEditing(); }}
              />
            ) : (
              formatDate(task.endDate)
            )}
            {renderSaveIndicator(task.id, 'endDate')}
            {renderHoverPencil(task.id, 'endDate')}
          </td>
        );

      case 'progressPercentage':
        return (
          <td
            key={col.key}
            className={`px-3 py-2 w-28 ${editableCellClass(task.id, 'progressPercentage', task)}`}
            {...cellA11y(task, 'progressPercentage')}
            onClick={() => handleCellClick(task.id, 'progressPercentage', task)}
          >
            {isEditing(task.id, 'progressPercentage') && doneOnly && !summaryTaskIds.has(task.id) ? (
              <select
                aria-label={cellEditLabel('progressPercentage', task.name)}
                ref={el => { inputRef.current = el; }}
                className="text-xs border border-primary-300 dark:border-primary-600 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-800 dark:text-gray-100"
                value={Number(editValue) >= 100 ? '100' : '0'}
                onChange={e => saveEdit(task.id, 'progressPercentage', e.target.value)}
                onKeyDown={e => handleKeyDown(e, task.id, 'progressPercentage')}
                onBlur={() => cancelEditing()}
              >
                {DONE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : isEditing(task.id, 'progressPercentage') ? (
              <input
                aria-label={cellEditLabel('progressPercentage', task.name)}
                ref={el => { inputRef.current = el; }}
                type="number"
                min={0}
                max={100}
                className="w-16 text-xs border border-primary-300 dark:border-primary-600 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-800 dark:text-gray-100"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onKeyDown={e => handleKeyDown(e, task.id, 'progressPercentage')}
                onBlur={() => saveEdit(task.id, 'progressPercentage', editValue)}
              />
            ) : doneOnly && !summaryTaskIds.has(task.id) ? (
              <span className={`text-xs ${progress >= 100 ? 'font-medium text-green-700 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>{doneLabel(progress)}</span>
            ) : (
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 rounded-full bg-gray-200 dark:bg-gray-700 min-w-[40px]">
                  <div
                    className="h-full rounded-full bg-primary-500 transition-all"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 w-7 text-right">{progress}%</span>
              </div>
            )}
            {renderSaveIndicator(task.id, 'progressPercentage')}
            {renderHoverPencil(task.id, 'progressPercentage')}
          </td>
        );

      case 'assignedTo': {
        const who = assigneeOf(task);
        return (
          <td
            key={col.key}
            className={`px-3 py-2 text-xs text-gray-600 dark:text-gray-300 w-32 relative !text-left ${editableCellClass(task.id, 'assignedTo', task)}`}
            {...cellA11y(task, 'assignedTo')}
            onClick={() => handleCellClick(task.id, 'assignedTo', task)}
          >
            {isEditing(task.id, 'assignedTo') ? (
              <ResourcePickerDropdown
                value={task.assignedTo || null}
                onSelect={(userId) => {
                  cancelEditing();
                  const result: unknown = onTaskUpdate?.(task.id, changeMain(task.assignments, userId));
                  setSavingCell({ taskId: task.id, field: 'assignedTo' });
                  // Same "saving" → "saved" steps as the other cells: waits for the save, no "saved" if it failed
                  finishSave(task.id, 'assignedTo', result);
                }}
                onClear={() => {
                  cancelEditing();
                  onTaskUpdate?.(task.id, changeMain(task.assignments, ''));
                }}
                onClose={cancelEditing}
              />
            ) : (
              <span title={who.title || undefined}>{who.text || '\u2014'}</span>
            )}
            {renderSaveIndicator(task.id, 'assignedTo')}
            {renderHoverPencil(task.id, 'assignedTo')}
          </td>
        );
      }

      case 'duration': {
        let days: number | null = null;
        if (task.startDate && task.endDate) {
          const diff = (workingDaysBetween(task.startDate, task.endDate, workCalendar) ?? 0);
          if (diff > 0) days = diff;
        }
        if (days == null && task.estimatedDays != null) days = task.estimatedDays;
        return (
          <td key={col.key} className={`px-3 py-2 text-xs text-gray-600 dark:text-gray-300 relative group/cell ${editableCellClass(task.id, 'duration', task)}`}
            {...cellA11y(task, 'duration')}
            onClick={() => handleCellClick(task.id, 'duration', task)}>
            {isEditing(task.id, 'duration') ? (
              <input
                aria-label={cellEditLabel('duration', task.name)}
                autoFocus
                type="text"
                className="w-full text-xs border-0 bg-transparent px-0 py-0 focus-visible:ring-2 focus-visible:ring-primary-500 text-gray-600 dark:text-gray-300"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onKeyDown={e => handleKeyDown(e, task.id, 'duration')}
                onBlur={() => saveEdit(task.id, 'duration', editValue)}
                placeholder="days"
              />
            ) : (
              days != null ? `${days}d` : '\u2014'
            )}
            {renderSaveIndicator(task.id, 'duration')}
            {renderHoverPencil(task.id, 'duration')}
          </td>
        );
      }

      // Work: shown and edited exactly as the Gantt grid's Work (hours "40h", no rounding;
      // numbers only, never below zero - TABLE_EDIT_RULES)
      case 'estimatedDurationHours': {
        const estField = col.key as EditableField;
        const val = task.estimatedDurationHours;
        const unit = 'h';
        return (
          <td key={col.key}
            className={`px-3 py-2 text-xs text-gray-600 dark:text-gray-300 w-20 ${editableCellClass(task.id, estField, task)}`}
            {...cellA11y(task, estField)}
            onClick={() => handleCellClick(task.id, estField, task)}
          >
            {isEditing(task.id, estField) ? (
              <input
                aria-label={cellEditLabel(estField, task.name)}
                ref={el => { inputRef.current = el; }}
                type="number"
                min="0"
                step={estField === 'estimatedDurationHours' ? '0.5' : undefined}
                className="w-full text-xs border-0 bg-transparent px-0 py-0 focus-visible:ring-2 focus-visible:ring-primary-500 text-gray-600 dark:text-gray-300"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onKeyDown={e => handleKeyDown(e, task.id, estField)}
                onBlur={() => saveEdit(task.id, estField, editValue)}
              />
            ) : (
              val != null ? `${val}${unit}` : '\u2014'
            )}
            {renderSaveIndicator(task.id, estField)}
            {renderHoverPencil(task.id, estField)}
          </td>
        );
      }

      case 'earlyStart':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">{formatCpmDate(cpm?.ES, 'start')}</td>;
      case 'earlyFinish':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">{formatCpmDate(cpm?.EF, 'finish', cpm?.duration)}</td>;
      case 'lateStart':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">{formatCpmDate(cpm?.LS, 'start')}</td>;
      case 'lateFinish':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">{formatCpmDate(cpm?.LF, 'finish', cpm?.duration)}</td>;

      case 'totalFloat':
        return (
          <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
            {cpm && cpm.totalFloat !== null ? <span className={cpm.totalFloat <= 0 ? 'text-red-600 dark:text-red-400 font-semibold' : undefined}>{cpm.totalFloat} d</span> : '\u2014'}
          </td>
        );
      case 'freeFloat':
        return (
          <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
            {cpm && cpm.freeFloat !== null ? `${cpm.freeFloat}d` : '\u2014'}
          </td>
        );

      case 'critical':
        return (
          <td key={col.key} className="px-3 py-2 text-xs">
            {cpm ? (
              cpm.isCritical
                ? <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400">Yes</span>
                : <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">No</span>
            ) : '\u2014'}
          </td>
        );

      case 'baselineStart':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">{(task as any).baselineStartDate ? formatDate((task as any).baselineStartDate) : baseline?.baselineStart ? formatDate(baseline.baselineStart) : '\u2014'}</td>;
      case 'baselineEnd':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">{(task as any).baselineFinishDate ? formatDate((task as any).baselineFinishDate) : baseline?.baselineEnd ? formatDate(baseline.baselineEnd) : '\u2014'}</td>;
      case 'startVariance':
        return <td key={col.key} className="px-3 py-2">{renderVarianceBadge(baseline?.startVarianceDays)}</td>;
      case 'endVariance':
        return <td key={col.key} className="px-3 py-2">{renderVarianceBadge(baseline?.endVarianceDays)}</td>;

      case 'actualStartDate':
      case 'actualEndDate': {
        const adField = col.key as EditableField;
        const adVal = (task as any)[col.key] || '';
        return (
          <td key={col.key}
            className={`px-3 py-2 text-xs text-gray-600 dark:text-gray-300 w-28 ${editableCellClass(task.id, adField, task)}`}
            {...cellA11y(task, adField)}
            onClick={() => handleCellClick(task.id, adField, task)}
          >
            {isEditing(task.id, adField) ? (
              <input
                aria-label={cellEditLabel(adField, task.name)}
                ref={el => { inputRef.current = el; }}
                type="date"
                className="w-full text-xs border-0 bg-transparent px-0 py-0 focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-gray-100"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onKeyDown={e => handleKeyDown(e, task.id, adField)}
                onBlur={() => saveEdit(task.id, adField, editValue)}
              />
            ) : adVal ? formatDate(adVal) : '\u2014'}
          </td>
        );
      }

      case 'baselineDuration':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300 !text-right font-mono">{(task as any).baselineDurationDays != null ? `${Number((task as any).baselineDurationDays)}d` : '\u2014'}</td>;

      case 'baselineCost':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300 !text-right font-mono">{(task as any).baselineCost != null ? `$${Number((task as any).baselineCost).toLocaleString()}` : '\u2014'}</td>;

      case 'dependency': {
        const hasDepError = depError?.taskId === task.id;
        return (
          <td
            key={col.key}
            className={`px-3 py-2 text-xs w-28 ${hasDepError ? 'ring-2 ring-risk-critical/40 ring-inset rounded' : editableCellClass(task.id, 'dependency', task)}`}
            {...cellA11y(task, 'dependency')}
            onClick={() => handleCellClick(task.id, 'dependency', task)}
            title={hasDepError ? depError!.message : undefined}
          >
            {isEditing(task.id, 'dependency') ? (
              <input
                aria-label={cellEditLabel('dependency', task.name)}
                ref={el => { inputRef.current = el; }}
                type="text"
                placeholder="e.g. 3FS+2d,5SS"
                className={`w-full text-xs border ${hasDepError ? 'border-risk-critical/40 dark:border-risk-critical/60' : 'border-primary-300 dark:border-primary-600'} rounded px-1 py-0.5 focus:outline-none focus:ring-1 ${hasDepError ? 'focus:ring-risk-critical' : 'focus:ring-primary-500'} bg-white dark:bg-gray-800 dark:text-gray-100 font-mono`}
                value={editValue}
                onChange={e => { setEditValue(e.target.value); setDepError(null); }}
                onKeyDown={e => handleKeyDown(e, task.id, 'dependency')}
                onBlur={() => { if (editValue === getTaskFieldValue(task, 'dependency')) { cancelEditing(); setDepError(null); } else { saveEdit(task.id, 'dependency', editValue); } }}
              />
            ) : (() => {
              const deps = task.dependencies || [];
              if (deps.length === 0 && !task.dependency) {
                return <span className="text-gray-500 dark:text-gray-400">{'\u2014'}</span>;
              }
              const items = deps.length > 0 ? deps : (task.dependency ? [{ dependencyId: task.dependency, dependencyType: task.dependencyType || 'FS', lagDays: task.dependencyLagDays || 0 }] : []);
              let worstHealth: 'satisfied' | 'in_progress' | 'at_risk' = 'satisfied';
              const labels: string[] = [];
              const names: string[] = [];
              for (const d of items) {
                const depRowNum = rowNumMap.get(d.dependencyId);
                let label = depRowNum != null ? String(depRowNum) : '?';
                if (d.dependencyType !== 'FS') label += d.dependencyType;
                if (d.lagDays !== 0) label += (d.lagDays > 0 ? `+${d.lagDays}d` : `${d.lagDays}d`);
                labels.push(label);
                const dt = taskById.get(d.dependencyId);
                if (dt) names.push(dt.name);
                const h = getDepHealth(d.dependencyId);
                if (h === 'at_risk') worstHealth = 'at_risk';
                else if (h === 'in_progress' && worstHealth !== 'at_risk') worstHealth = 'in_progress';
              }
              const healthDot = worstHealth === 'satisfied' ? 'bg-confidence-high' : worstHealth === 'in_progress' ? 'bg-confidence-medium' : 'bg-confidence-low';
              return (
                <span className="inline-flex items-center gap-1.5 font-mono group/dep relative" title={names.join(', ')}>
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${healthDot}`} />
                  {labels.join(',')}
                </span>
              );
            })()}
            {hasDepError && (
              <div className="text-xs text-risk-critical mt-0.5">{depError!.message}</div>
            )}
            {renderSaveIndicator(task.id, 'dependency')}
            {!hasDepError && renderHoverPencil(task.id, 'dependency')}
          </td>
        );
      }

      case 'successor': {
        const succs = successorMap.get(task.id);
        if (!succs || succs.length === 0) {
          return <td key={col.key} className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400 font-mono text-center">{'\u2014'}</td>;
        }
        const succLabels = succs.map(s => {
          const succRowNum = rowNumMap.get(s.successorId);
          let label = succRowNum != null ? String(succRowNum) : '?';
          const type = s.type.toUpperCase();
          if (type !== 'FS') label += type;
          if (s.lag !== 0) label += (s.lag > 0 ? `+${s.lag}d` : `${s.lag}d`);
          return label;
        });
        const succNames = succs.map(s => taskById.get(s.successorId)?.name || '').filter(Boolean);
        return (
          <td key={col.key} className="px-3 py-2 text-xs text-gray-600 dark:text-gray-300 font-mono text-center" title={succNames.join(', ')}>
            {succLabels.join(',')}
          </td>
        );
      }

      case 'rowNum':
        return (
          <td key={col.key} className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400 font-mono text-center w-12">
            {rowNumMap.get(task.id) || '\u2014'}
            {reviewFlagMap?.has(task.id) && (
              <span
                className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-orange-500 align-middle"
                role="img"
                aria-label={`Schedule Review: ${reviewFlagMap.get(task.id)}`}
                title={`Schedule Review: ${reviewFlagMap.get(task.id)}`}
              />
            )}
          </td>
        );

      case 'notes': {
        const notesField: EditableField = 'notes';
        const notesText = task.description || '';
        const isNotesOpen = notesPopup?.taskId === task.id;
        return (
          <td key={col.key}
            {...cellA11y(task, notesField)}
            className={`px-3 py-2 text-xs text-gray-700 dark:text-gray-300 max-w-[200px] group/cell relative !text-left ${editableCellClass(task.id, notesField, task)}`}
            onClick={(e) => {
              if (!isNotesOpen) {
                const rect = e.currentTarget.getBoundingClientRect();
                setNotesPopup({ taskId: task.id, value: notesText, x: rect.left, y: rect.bottom + 4 });
              }
            }}
            style={colWidths[col.key] ? { width: colWidths[col.key], minWidth: colWidths[col.key] } : undefined}
          >
            <span className="truncate block">{notesText || '\u2014'}</span>
            {renderSaveIndicator(task.id, notesField)}
            {renderHoverPencil(task.id, notesField)}
          </td>
        );
      }

      case 'wbs':
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400 font-mono">{wbsMap.get(task.id) || '\u2014'}</td>;

      case 'budgetAllocated':
      case 'actualCost': {
        // Worked out by the app (hours × rate), never typed: shown read-only with where it comes from
        const val = (task as any)[col.key];
        const formatted = val != null ? `$${Number(val).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}` : '\u2014';
        return (
          <td key={col.key}
            className={`px-3 py-2 text-xs text-gray-700 dark:text-gray-300 !text-right font-mono w-28 ${editableCellClass(task.id, col.key, task)}`}
            title={CALCULATED_CELL_HINTS[col.key]}
            aria-describedby={`${calcHintId}-${col.key}`}
            {...cellA11y(task, col.key as EditableField)}
            onClick={() => handleCellClick(task.id, col.key as EditableField, task)}
          >
            {formatted}
          </td>
        );
      }

      case 'budgetVariance': {
        const budget = (task as any).budgetAllocated;
        const actual = (task as any).actualCost;
        if (budget == null && actual == null) return <td key={col.key} className="px-3 py-2 text-xs text-gray-500 !text-right">{'\u2014'}</td>;
        const variance = (budget ?? 0) - (actual ?? 0);
        const color = variance < 0 ? 'text-red-600 dark:text-red-400' : variance > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-500';
        return <td key={col.key} className={`px-3 py-2 text-xs font-mono !text-right ${color}`}>{variance >= 0 ? '+' : ''}${Math.abs(variance).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</td>;
      }

      case 'constraintType': {
        const ct = (task as any).constraintType || 'ASAP';
        return (
          <td key={col.key}
            className={`px-3 py-2 text-xs text-gray-600 dark:text-gray-300 w-24 ${editableCellClass(task.id, 'constraintType' as EditableField, task)}`}
            {...cellA11y(task, 'constraintType' as EditableField)}
            onClick={() => handleCellClick(task.id, 'constraintType' as EditableField, task)}
          >
            {isEditing(task.id, 'constraintType' as EditableField) ? (
              <select
                aria-label={cellEditLabel('constraintType', task.name)}
                ref={el => { inputRef.current = el as any; }}
                className="w-full text-xs border-0 bg-transparent px-0 py-0 focus-visible:ring-2 focus-visible:ring-primary-500"
                value={editValue}
                onChange={e => { setEditValue(e.target.value); saveEdit(task.id, 'constraintType' as EditableField, e.target.value); }}
                onBlur={() => saveEdit(task.id, 'constraintType' as EditableField, editValue)}
              >
                <option value="ASAP">ASAP</option>
                <option value="ALAP">ALAP</option>
                <option value="SNET">Start No Earlier Than</option>
                <option value="SNLT">Start No Later Than</option>
                <option value="FNET">Finish No Earlier Than</option>
                <option value="FNLT">Finish No Later Than</option>
                <option value="MSO">Must Start On</option>
                <option value="MFO">Must Finish On</option>
              </select>
            ) : (
              <span className={ct !== 'ASAP' ? 'font-medium text-indigo-600 dark:text-indigo-400' : ''}>{ct}</span>
            )}
          </td>
        );
      }

      case 'constraintDate': {
        const cd = (task as any).constraintDate;
        const ct2 = (task as any).constraintType || 'ASAP';
        const needsDate = ct2 !== 'ASAP' && ct2 !== 'ALAP';
        return (
          <td key={col.key}
            className={`px-3 py-2 text-xs text-gray-600 dark:text-gray-300 w-28 ${needsDate ? editableCellClass(task.id, 'constraintDate' as EditableField, task) : ''}`}
            {...cellA11y(task, 'constraintDate' as EditableField)}
            onClick={() => { if (needsDate) handleCellClick(task.id, 'constraintDate' as EditableField, task); }}
          >
            {isEditing(task.id, 'constraintDate' as EditableField) ? (
              <input
                aria-label={cellEditLabel('constraintDate', task.name)}
                ref={el => { inputRef.current = el; }}
                type="date"
                className="w-full text-xs border-0 bg-transparent px-0 py-0 focus-visible:ring-2 focus-visible:ring-primary-500"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onKeyDown={e => handleKeyDown(e, task.id, 'constraintDate' as EditableField)}
                onBlur={() => saveEdit(task.id, 'constraintDate' as EditableField, editValue)}
              />
            ) : cd ? formatDate(cd) : (needsDate ? '\u2014' : '')}
          </td>
        );
      }

      default:
        return <td key={col.key} className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">{'\u2014'}</td>;
    }
  };

  // Notes popup handlers
  const handleNotesChange = useCallback((value: string) => {
    setNotesPopup(prev => prev ? { ...prev, value } : null);
  }, []);

  const handleNotesSave = useCallback(() => {
    if (!notesPopup) return;
    const task = tasks.find(t => t.id === notesPopup.taskId);
    if (task && notesPopup.value !== (task.description || '')) {
      onTaskUpdate?.(notesPopup.taskId, { description: notesPopup.value });
    }
    setNotesPopup(null);
  }, [notesPopup, tasks, onTaskUpdate]);

  const handleNotesCancel = useCallback(() => {
    setNotesPopup(null);
  }, []);

  // The heading menu's Sort lines
  const setSort = useCallback((field: ColumnKey, dir: SortDir) => { setSortField(field); setSortDir(dir); }, [setSortField, setSortDir]);

  // Group-by change handler
  const handleGroupByChange = useCallback((value: GroupByField) => {
    setGroupBy(value);
    setCollapsedGroups(new Set());
  }, []);

  // Row positions for screen readers (aria-rowcount / aria-rowindex): the header is row 1, then the
  // body rows (group headings and tasks), the inline "new task" row where it is open, then the
  // quick-add rows. A long plan only renders the rows on screen, so each row says where it is (audit 2 M3).
  const inlineInsertPos = inlineInsert ? bodyRows.findIndex(r => r.kind === 'task' && r.task.id === inlineInsert.afterTaskId) : -1;
  const ariaRowIndexOf = (bodyIdx: number) => 2 + bodyIdx + (inlineInsertPos >= 0 && bodyIdx > inlineInsertPos ? 1 : 0);
  const quickAddRowCount = onQuickAdd ? Math.max(5, 8 - visibleSorted.length) : 0;
  const ariaRowCount = 1 + bodyRows.length + (inlineInsertPos >= 0 ? 1 : 0) + quickAddRowCount
    + (visibleSorted.length === 0 && !onQuickAdd ? 1 : 0);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden">
      {/* Toolbar */}
      <TableToolbar
        groupBy={groupBy}
        onGroupByChange={handleGroupByChange}
        summaryTaskIds={summaryTaskIds}
        onCollapseAll={() => setCollapsedSummaries(new Set(summaryTaskIds))}
        onExpandAll={() => setCollapsedSummaries(new Set())}
        canUndo={canUndo}
        canRedo={canRedo}
        undoDescription={undoDescription}
        redoDescription={redoDescription}
        onUndo={onUndo}
        onRedo={onRedo}
        visibleSorted={visibleSorted}
        onExportExcel={exportExcel}
        scheduleId={scheduleId}
        visibleKeys={visibleKeys}
        sortField={sortField}
        sortDir={sortDir}
        onLoadView={loadSavedView}
      />

      {onMoveTasks && <IndentNotice notice={indentNotice} />}

      {/* Bulk action bar */}
      {someSelected && onTaskUpdate && (
        <TableBulkActionBar
          selectedCount={selectedIds.size}
          bulkStatus={bulkStatus}
          bulkPriority={bulkPriority}
          bulkAssignee={bulkAssignee}
          bulkMessage={bulkMessage}
          bulkLoading={bulkLoading}
          onBulkStatusChange={setBulkStatus}
          onBulkPriorityChange={setBulkPriority}
          onBulkAssigneeChange={setBulkAssignee}
          onApplyBulkUpdate={applyBulkUpdate}
          onBulkDelete={handleBulkDelete}
          onClear={clearBulkState}
          linkControls={onBulkLink || onGroupTasks ? (
            <>
              {onBulkLink && <BulkLinkControls selectedIds={Array.from(selectedIds)} onBulkLink={onBulkLink} onLinked={clearBulkState} disabled={bulkLoading} />}
              {onGroupTasks && <BulkGroupControls selectedIds={Array.from(selectedIds)} onGroupTasks={onGroupTasks} onGrouped={clearBulkState} disabled={bulkLoading} />}
            </>
          ) : undefined}
        />
      )}

      <div
        ref={scrollContainerRef}
        className="overflow-x-auto overflow-y-auto"
        style={{ maxHeight: 'calc(100vh - 280px)' }}
        onScroll={useVirtualization ? (e) => setScrollTop((e.target as HTMLDivElement).scrollTop) : undefined}
      >
        {/* One Tab stop: tabbing onto the table starts list mode on the active or first row (useGridFocusScope).
            A treegrid: the rows are an outline (summaries open and close) and the table is operable. */}
        <table
          ref={tableRef}
          className="grid-col-lines text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- an editable outline table is a treegrid (WAI-ARIA); the rule only lists "grid" for <table>
          role="treegrid"
          aria-describedby={TABLE_GRID_HELP_ID}
          aria-rowcount={ariaRowCount}
          aria-multiselectable={!!onTaskUpdate}
          tabIndex={0}
          style={{ minWidth: '100%' }}
        >
          <caption className="sr-only">
            Project schedule tasks
            {/* Read out as the description of each Budget / Actual Cost cell */}
            {Object.entries(CALCULATED_CELL_HINTS).filter(([field]) => visibleColumns.some(c => c.key === field)).map(([field, hint]) => (
              <span key={field} id={`${calcHintId}-${field}`} hidden>{hint}</span>
            ))}
          </caption>
          <thead>
            <TableHeaderRow
              visibleColumns={visibleColumns}
              sortField={sortField}
              sortDir={sortDir}
              onToggleSort={toggleSort}
              onSetSort={setSort}
              onGroupBy={handleGroupByChange}
              onFilterColumn={onFilterColumn}
              onHideColumn={columnState.toggleColumn}
              colWidths={colWidths}
              colDrag={colDrag}
              moveColumn={moveColumn}
              onResizeStart={handleResizeStart}
              onAutoFitColumn={autoFitColumn}
              allSelected={allSelected}
              onToggleSelectAll={onTaskUpdate ? toggleSelectAll : undefined}
            />
          </thead>
          <tbody ref={tbodyRef}>
            {(() => {
              const renderTaskRow = (task: GanttTask, rowIdx: number, bodyIdx: number) => {
                const isSelected = selectedIds.has(task.id);
                const isDragTarget = rowDrag && rowDrag.targetTaskId === task.id && rowDrag.taskId !== task.id;
                const isSummary = summaryTaskIds.has(task.id);
                const riskLevel = taskRiskMap?.get(task.id);
                const riskBorder = riskLevel === 'late' || riskLevel === 'critical' ? 'border-l-4 border-l-red-500' : riskLevel === 'at_risk' ? 'border-l-4 border-l-orange-400' : '';
                return (
                  <tr
                    key={task.id}
                    data-row-idx={rowIdx}
                    data-task-id={task.id}
                    aria-rowindex={ariaRowIndexOf(bodyIdx)}
                    // grouped: every task sits one level under its group heading (the plan's
                    // outline is not shown across groups); the active row is not a selection
                    aria-level={groupBy ? 2 : (levelMap.get(task.id) || 0) + 1}
                    // grouped: nothing is nested under a summary, so it has no open/closed state
                    aria-expanded={isSummary && !groupBy ? !collapsedSummaries.has(task.id) : undefined}
                    aria-selected={onTaskUpdate ? isSelected : undefined}
                    style={{ height: ROW_H }}
                    className={`border-b border-gray-100 dark:border-gray-700 hover:bg-blue-50/40 dark:hover:bg-blue-900/10 transition-all duration-150 group cursor-pointer [&>td]:py-0 [&>td]:whitespace-nowrap [&>td]:text-center ${riskBorder} ${summaryTaskIds.has(task.id) ? 'font-semibold bg-gray-100/80 dark:bg-gray-700/40' : rowIdx % 2 === 1 ? 'bg-gray-50/60 dark:bg-gray-800/30' : ''} ${isSelected ? 'bg-primary-50/40 dark:bg-primary-900/20' : ''} ${activeTaskId === task.id ? 'ring-1 ring-inset ring-primary-200 dark:ring-primary-700 bg-primary-50/60 dark:bg-primary-900/30' : ''} ${focusTaskId === task.id || highlightTaskIds?.has(task.id) ? '!bg-amber-100 dark:!bg-amber-900/40 ring-2 ring-inset ring-amber-400 dark:ring-amber-500' : ''} ${isDragTarget ? 'border-t-2 border-t-primary-400' : ''} ${rowDrag?.taskId === task.id ? 'relative z-10 scale-[1.02] shadow-lg shadow-primary-200/40 dark:shadow-primary-900/60 bg-primary-50 dark:bg-primary-900/40 opacity-90' : ''}`}
                    onClick={() => onTaskSelect?.(task)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setContextMenu({ x: e.clientX, y: e.clientY, task });
                    }}
                  >
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-1">
                        {canDragRows ? (
                          <span
                            className="cursor-grab active:cursor-grabbing text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400 flex-shrink-0 select-none w-5 text-center text-xs font-medium"
                            title="Drag to reorder"
                            onMouseDown={(e) => handleGripMouseDown(e, task)}
                            aria-hidden="true"><GripVertical className="w-3.5 h-3.5 mx-auto opacity-0 group-hover:opacity-100 focus-visible:opacity-100 motion-safe:transition-opacity" aria-hidden="true" /></span>
                        ) : (
                          <span className="w-5" aria-hidden="true" />
                        )}
                        {/* Ticking rows is for acting on them (bulk change, delete): not shown to someone who cannot change the plan */}
                        {onTaskUpdate && (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            aria-label={`Select ${task.name}`}
                            onChange={() => toggleSelect(task.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500 h-3.5 w-3.5 cursor-pointer"
                          />
                        )}
                      </div>
                    </td>

                    {visibleColumns.map(col => renderCell(task, col))}

                    <td className="px-2 py-2">
                      {/* Shown on hover, and whenever something in the row has the keyboard focus (audit 2 M1) */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all">
                        <button
                          onClick={() => onTaskClick(task)}
                          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                          title={onTaskUpdate ? 'Edit task' : 'Open task'}
                          aria-label={`${onTaskUpdate ? 'Edit' : 'Open'} ${task.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                        </button>
                        {(onInlineInsert || onInsertAfter) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onInlineInsert) {
                                setInlineInsert({ afterTaskId: task.id, parentTaskId: task.parentTaskId || undefined });
                              } else {
                                onInsertAfter!(task.id, task.parentTaskId || undefined);
                              }
                            }}
                            className="p-1 rounded hover:bg-green-100 dark:hover:bg-green-900/20"
                            title="Insert task below"
                            aria-label={`Insert a task below ${task.name}`}
                          >
                            <PlusCircle className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400 hover:text-green-600" />
                          </button>
                        )}
                        {onTaskUpdate && (
                          <button
                            onClick={() => handleRowDelete(task.id)}
                            className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/20"
                            title="Delete task"
                            aria-label={`Delete ${task.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400 hover:text-red-500" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              };

              const renderInlineInsertRow = (afterTaskId: string, bodyIdx: number) => (
                <tr key={`inline-insert-${afterTaskId}`} aria-rowindex={ariaRowIndexOf(bodyIdx) + 1} className="border-b border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/20">
                  <td className="px-2 py-2">
                    <span className="w-5 text-center text-xs font-medium text-green-400 dark:text-green-600">+</span>
                  </td>
                  {visibleColumns.map((col, ci) => (
                    <td key={col.key} className="px-3 py-2" style={colWidths[col.key] ? { width: colWidths[col.key], minWidth: colWidths[col.key] } : undefined}>
                      {ci === 0 ? (
                        <input
                          type="text"
                          autoFocus
                          aria-label="New task name"
                          placeholder="Type task name and press Enter…"
                          className="w-full text-xs bg-transparent border-0 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus-visible:ring-2 focus-visible:ring-primary-500"
                          onKeyDown={(e) => {
                            const input = e.currentTarget;
                            if (e.key === 'Enter' && input.value.trim()) {
                              e.preventDefault();
                              onInlineInsert?.(input.value.trim(), inlineInsert!.afterTaskId, inlineInsert!.parentTaskId);
                              input.value = '';
                            }
                            if (e.key === 'Escape') setInlineInsert(null);
                            if (e.key === 'Tab') {
                              e.preventDefault();
                              if (input.value.trim()) {
                                onInlineInsert?.(input.value.trim(), inlineInsert!.afterTaskId, inlineInsert!.parentTaskId);
                                input.value = '';
                              } else {
                                setInlineInsert(null);
                              }
                            }
                          }}
                          onBlur={(e) => {
                            if (!e.currentTarget.value.trim()) setInlineInsert(null);
                          }}
                        />
                      ) : null}
                    </td>
                  ))}
                  <td className="w-10" />
                </tr>
              );

              const renderRowWithInsert = (task: GanttTask, rowIdx: number, bodyIdx: number) => {
                const row = renderTaskRow(task, rowIdx, bodyIdx);
                if (inlineInsert?.afterTaskId === task.id) {
                  return <Fragment key={task.id}>{row}{renderInlineInsertRow(task.id, bodyIdx)}</Fragment>;
                }
                return row;
              };

              // A group heading: its button opens / closes the group (Tab reaches it; it was a click-only row)
              const renderGroupRow = (groupKey: string, count: number, isCollapsed: boolean, bodyIdx: number) => (
                <tr
                  key={`group-${groupKey}`}
                  aria-rowindex={ariaRowIndexOf(bodyIdx)}
                  aria-level={1}
                  aria-expanded={!isCollapsed}
                  className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700"
                  style={{ height: ROW_H }}
                  onClick={() => toggleGroupCollapse(groupKey)}
                >
                  <td colSpan={visibleColumns.length + 2} className="px-3 py-0">
                    <button
                      type="button"
                      aria-expanded={!isCollapsed}
                      onClick={(e) => { e.stopPropagation(); toggleGroupCollapse(groupKey); }}
                      className="flex items-center gap-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                      )}
                      <span className="text-xs font-semibold text-gray-700 dark:text-gray-200 capitalize">
                        {groupKey.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        {count} task{count !== 1 ? 's' : ''}
                      </span>
                    </button>
                  </td>
                </tr>
              );

              const rows: React.ReactNode[] = [];
              if (startRow > 0) {
                rows.push(<tr key="spacer-top" aria-hidden="true" style={{ height: startRow * ROW_H }} />);
              }
              for (let i = startRow; i < endRow; i++) {
                const r = bodyRows[i];
                rows.push(r.kind === 'group' ? renderGroupRow(r.key, r.count, r.collapsed, i) : renderRowWithInsert(r.task, r.rowIdx, i));
              }
              if (endRow < bodyRows.length) {
                rows.push(<tr key="spacer-bottom" aria-hidden="true" style={{ height: (bodyRows.length - endRow) * ROW_H }} />);
              }
              return rows;
            })()}

            {/* MPP-style empty input rows */}
            {onQuickAdd && Array.from({ length: quickAddRowCount }).map((_, i) => {
              const emptyRowKey = `empty-${i}`;
              return (
                <tr key={emptyRowKey} aria-rowindex={2 + bodyRows.length + (inlineInsertPos >= 0 ? 1 : 0) + i} className="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-2 py-2" />
                  {visibleColumns.map((col) => (
                    <td key={col.key} className={`px-3 py-2${col.key === 'rowNum' ? ' text-center' : ''}`} style={colWidths[col.key] ? { width: colWidths[col.key], minWidth: colWidths[col.key] } : undefined}>
                      {col.key === 'rowNum' ? (
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{rowNumMap.size + i + 1}</span>
                      ) : col.key === 'name' ? (
                        <input
                          type="text"
                          aria-label="New task name"
                          placeholder={i === 0 ? 'Type a task name…' : ''}
                          className="w-full text-xs bg-transparent border-0 text-gray-900 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-600 focus-visible:ring-2 focus-visible:ring-primary-500 focus:placeholder-gray-400 dark:focus:placeholder-gray-500"
                          onKeyDown={(e) => {
                            const input = e.currentTarget;
                            if (e.key === 'Enter' && input.value.trim()) {
                              onQuickAdd(input.value.trim());
                              input.value = '';
                            }
                            if (e.key === 'Escape') {
                              input.value = '';
                              input.blur();
                            }
                          }}
                        />
                      ) : null}
                    </td>
                  ))}
                  <td className="w-10" />
                </tr>
              );
            })}

            {visibleSorted.length === 0 && !onQuickAdd && (
              <tr aria-rowindex={2}>
                <td colSpan={visibleColumns.length + 2} className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                  No tasks found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <GridKeyboardHelp id={TABLE_GRID_HELP_ID} editable={!!(onTaskUpdate || onBulkUpdate)} focusedCell={editingCell ? null : focusedCell} taskById={taskById} gridRef={tableRef} cellPrefix={TABLE_GRID_CELLS} />

      {/* Notes popup editor */}
      {notesPopup && (
        <TableNotesPopup
          taskId={notesPopup.taskId}
          value={notesPopup.value}
          x={notesPopup.x}
          y={notesPopup.y}
          onChange={handleNotesChange}
          onSave={handleNotesSave}
          onCancel={handleNotesCancel}
        />
      )}

      {/* Right-click context menu */}
      {contextMenu && (
        <TableContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          task={contextMenu.task}
          selectedIds={selectedIds}
          onInsertBefore={onInsertBefore}
          onInsertAfter={onInsertAfter}
          onInlineInsert={onInlineInsert ? handleContextInlineInsert : undefined}
          onTaskClick={onTaskClick}
          indentItems={menuIndentItems}
          onIndent={(direction) => moveRows?.(direction, menuTargetIds(contextMenu.task.id, selectedIds))}
          onDelete={onTaskUpdate ? handleDeleteTasks : undefined}
          onClose={() => setContextMenu(null)}
        />
      )}

      {pendingDeleteIds && (
        <DeleteTasksModal
          tasks={allTasks ?? tasks}
          ids={pendingDeleteIds}
          isPending={bulkLoading}
          onConfirm={children => { confirmAndDeleteTasks(pendingDeleteIds, children); setPendingDeleteIds(null); }}
          onCancel={() => setPendingDeleteIds(null)}
        />
      )}

      <BulkDoneToast message={bulkDone} />
    </div>
  );
}

