import { Fragment } from 'react';
import type { ColumnState } from '../../../hooks/useColumnState';
import type { WorkCalendar } from '../../../utils/workingDays';
import { type GanttTask, type EditableField, ROW_H, GANTT_COLUMNS } from './types';
import { GanttLeftPanelHeader } from './GanttLeftPanelHeader';
import { GanttLeftPanelRow, type GanttLeftPanelRowProps } from './GanttLeftPanelRow';
import type { PanelMode } from './GanttToolbar';
import type { ExtraColumnCtx } from './extraColumns';
import type { useGanttColumns, useGanttColumnAutoFit } from './hooks/useGanttColumns';
import type { useTaskFiltering } from './hooks/useTaskFiltering';
import type { useGanttLayout } from './hooks/useGanttLayout';
import type { useDependencyDraw } from './hooks/useDependencyDraw';
import type { useGridKeyboard } from './hooks/useGridKeyboard';
import type { useInlineCellEdit } from '../shared/hooks/useInlineCellEdit';
import { GridKeyboardHelp, GANTT_GRID_HELP_ID, GANTT_GRID_CELLS } from '../shared/GridKeyboardHelp';

type Columns = ReturnType<typeof useGanttColumns>;
type Filtering = ReturnType<typeof useTaskFiltering>;
type Layout = ReturnType<typeof useGanttLayout>;
type Links = ReturnType<typeof useDependencyDraw>;
type InlineEdit = ReturnType<typeof useInlineCellEdit<EditableField>>;
type GridKeyboard = ReturnType<typeof useGridKeyboard>;

/** Where the inline "type a task name" row is open (after or before a task) */
export type InlineInsertTarget = { afterTaskId?: string; beforeTaskId?: string; parentTaskId?: string } | null;

/** Row drag-to-reorder in progress */
export type RowDragState = { taskId: string; startIdx: number; targetIdx: number } | null;

/**
 * Everything the Gantt's left grid panel shows or calls. All state lives in GanttChart (and its
 * hooks); this component only draws it. Prop names match GanttChart's own locals, so the JSX below
 * is the JSX that used to sit inline in GanttChart (code-health item 4, phase 4, 2026-10-05).
 */
export interface GanttGridPanelProps {
  /** Attached to the scrolling grid div (the layout hook reads its scroll position) */
  leftPanelRef: React.RefObject<HTMLDivElement>;
  panelMode: PanelMode;
  tableWidth: number;
  // columns
  orderedColumns: Columns['orderedColumns'];
  isColVisible: Columns['isColVisible'];
  getColWidth: Columns['getColWidth'];
  ganttColDrag: Columns['ganttColDrag'];
  handleColResizeStart: Columns['handleColResizeStart'];
  autoFitGanttColumn: ReturnType<typeof useGanttColumnAutoFit>;
  minRowWidth: Columns['minRowWidth'];
  ganttKeyToTableKey: Columns['ganttKeyToTableKey'];
  moveColumn: Columns['moveColumn'];
  columnState?: ColumnState;
  // sort + rows
  sortField: Filtering['sortField'];
  sortDirection: Filtering['sortDirection'];
  handleHeaderSort: Filtering['handleHeaderSort'];
  setHeaderSort: Filtering['setHeaderSort'];
  onFilterColumn?: (kind: import('../columnMenu').FilterKind) => void;
  rows: Filtering['rows'];
  taskById: ReadonlyMap<string, GanttTask>;
  // layout / virtualisation
  shouldVirtualize: Layout['shouldVirtualize'];
  totalRowsHeight: Layout['totalRowsHeight'];
  visStart: Layout['visStart'];
  visEnd: Layout['visEnd'];
  rowNumMap: Layout['rowNumMap'];
  inlineInsertIdx: Layout['inlineInsertIdx'];
  inlineInsertIsBefore: Layout['inlineInsertIsBefore'];
  // inline insert rows + quick-add rows
  inlineInsert: InlineInsertTarget;
  setInlineInsert: React.Dispatch<React.SetStateAction<InlineInsertTarget>>;
  onInlineInsert?: (name: string, afterTaskId: string, parentTaskId?: string) => void;
  onInlineInsertBefore?: (name: string, beforeTaskId: string, parentTaskId?: string) => void;
  onQuickAdd?: (name: string) => void;
  // selection / highlight / summaries
  activeTaskId?: string | null;
  focusTaskId?: string | null;
  highlightTaskIds?: Set<string>;
  selectedIds: Set<string>;
  someSelected: boolean;
  allSelected: boolean;
  toggleSelectAll: () => void;
  toggleSelect: GanttLeftPanelRowProps['toggleSelect'];
  parentTaskIds: Set<string>;
  collapsedIds: Set<string>;
  toggleCollapse: GanttLeftPanelRowProps['toggleCollapse'];
  // inline cell editing + grid keyboard
  editingCell: InlineEdit['editingCell'];
  editValue: InlineEdit['editValue'];
  savedCell: InlineEdit['savedCell'];
  depError: InlineEdit['depError'];
  focusedCell: GridKeyboard['focusedCell'];
  pasteFlash: GridKeyboard['pasteFlash'];
  setEditValue: InlineEdit['setEditValue'];
  saveEdit: InlineEdit['saveEdit'];
  cancelEditing: InlineEdit['cancelEditing'];
  handleSelectChange: InlineEdit['handleSelectChange'];
  handleDateChange: InlineEdit['handleDateChange'];
  handleCellClick: GanttLeftPanelRowProps['onCellClick'];
  handleKeyDown: GanttLeftPanelRowProps['onKeyDown'];
  // row drag reorder
  rowDrag: RowDragState;
  handleRowDragStart: GanttLeftPanelRowProps['onRowDragStart'];
  handleRowDragOver: GanttLeftPanelRowProps['onRowDragOver'];
  handleRowDrop: GanttLeftPanelRowProps['onRowDrop'];
  handleRowDragEnd: GanttLeftPanelRowProps['onRowDragEnd'];
  // row clicks + menus
  handleRowClick: GanttLeftPanelRowProps['onRowClick'];
  handleRowDoubleClick: GanttLeftPanelRowProps['onRowDoubleClick'];
  handleRowContextMenu: GanttLeftPanelRowProps['onRowContextMenu'];
  handleInsertAfter: (afterTaskId: string, parentTaskId?: string) => void;
  setNotesPopup: GanttLeftPanelRowProps['setNotesPopup'];
  setPendingDeleteIds: GanttLeftPanelRowProps['setPendingDeleteIds'];
  // review / links / calendar
  workCalendar?: WorkCalendar | null;
  reviewFlagMap?: Map<string, string>;
  successorMap: Links['successorMap'];
  slackByTask?: ReadonlyMap<string, number | null>;
  extraCtx?: ExtraColumnCtx;
  getDepHealth: Links['getDepHealth'];
  // GanttChart's own callbacks (for most of the grid only whether they exist matters)
  onBulkUpdate?: (taskIds: string[], field: string, value: string) => Promise<void>;
  onTaskClick?: (task: GanttTask) => void;
  onTaskReorder?: (updates: Array<{ taskId: string; sortOrder: number; parentTaskId?: string | null }>) => void;
  onTaskUpdate?: (taskId: string, data: Record<string, unknown>) => void;
  onInsertAfter?: (afterTaskId: string, parentTaskId?: string) => void;
  onDeleteTask?: (taskId: string) => void;
}

/** The Gantt's left panel: column headers, task rows, inline insert rows, quick-add rows.
 *  Deliberately NOT React.memo: it re-renders whenever GanttChart does, exactly as the inline JSX did. */
export function GanttGridPanel({
  leftPanelRef, panelMode, tableWidth,
  orderedColumns, isColVisible, getColWidth, ganttColDrag, handleColResizeStart, autoFitGanttColumn,
  minRowWidth, ganttKeyToTableKey, moveColumn, columnState,
  sortField, sortDirection, handleHeaderSort, setHeaderSort, onFilterColumn, rows, taskById,
  shouldVirtualize, totalRowsHeight, visStart, visEnd, rowNumMap, inlineInsertIdx, inlineInsertIsBefore,
  inlineInsert, setInlineInsert, onInlineInsert, onInlineInsertBefore, onQuickAdd,
  activeTaskId, focusTaskId, highlightTaskIds, selectedIds, someSelected, allSelected, toggleSelectAll,
  toggleSelect, parentTaskIds, collapsedIds, toggleCollapse,
  editingCell, editValue, savedCell, depError, focusedCell, pasteFlash,
  setEditValue, saveEdit, cancelEditing, handleSelectChange, handleDateChange, handleCellClick, handleKeyDown,
  rowDrag, handleRowDragStart, handleRowDragOver, handleRowDrop, handleRowDragEnd,
  handleRowClick, handleRowDoubleClick, handleRowContextMenu, handleInsertAfter, setNotesPopup, setPendingDeleteIds,
  workCalendar, reviewFlagMap, successorMap, slackByTask, extraCtx, getDepHealth,
  onBulkUpdate, onTaskClick, onTaskReorder, onTaskUpdate, onInsertAfter, onDeleteTask,
}: GanttGridPanelProps) {
  // Row positions for screen readers (aria-rowcount / aria-rowindex): the header is row 1, then the
  // task rows, the inline "new task" row where it is open, and the quick-add rows. Only the rows on
  // screen are in the page in a long plan, so each row says where it really is (audit 2 M3).
  const hasInlineRow = inlineInsertIdx >= 0;
  const quickAddCount = onQuickAdd && !shouldVirtualize ? Math.max(3, 6 - rows.length) : 0;
  const rowCount = 1 + rows.length + (hasInlineRow ? 1 : 0) + quickAddCount;
  const rowIndexOf = (rowIdx: number) => 2 + rowIdx
    + (hasInlineRow && (inlineInsertIsBefore ? rowIdx >= inlineInsertIdx : rowIdx > inlineInsertIdx) ? 1 : 0);
  // Faint lines between the columns, drawn as each row's background (index.css .grid-col-lines):
  // one 1px line at the right edge of every column on screen but the last. The cells are not as
  // tall as the row, so borders on them would not reach from row to row. The open-task column is
  // last and every row has its cell, headed or not, so the line before it is always drawn.
  const lineXs: number[] = [];
  let lineX = 0;
  for (const col of orderedColumns) {
    if (col.key === 'editIcon' || !isColVisible(col)) continue;
    lineX += getColWidth(col);
    lineXs.push(lineX);
  }
  const gridLineVars = {
    '--grid-line-image': lineXs.map(() => 'linear-gradient(var(--grid-line), var(--grid-line))').join(', ') || 'none',
    '--grid-line-position': lineXs.map(x => `${x - 1}px 0`).join(', ') || '0 0',
  } as React.CSSProperties;
  return (
    <>
    {/* One Tab stop: tabbing onto the grid starts list mode on the active or first row (useGridFocusScope) */}
    <div
      ref={leftPanelRef}
      role="treegrid"
      aria-label="Task list"
      aria-describedby={GANTT_GRID_HELP_ID}
      aria-rowcount={rowCount}
      aria-multiselectable={onBulkUpdate ? true : undefined}
      tabIndex={0}
      className="grid-col-lines flex-shrink-0 overflow-y-auto overflow-x-auto scrollbar-hide focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500"
      style={{ width: panelMode === 'table' ? '100%' : tableWidth, ...gridLineVars }}
    >
      {/* Table header */}
      <GanttLeftPanelHeader
        orderedColumns={orderedColumns}
        isColVisible={isColVisible}
        getColWidth={getColWidth}
        sortField={sortField}
        sortDirection={sortDirection}
        allSelected={allSelected}
        hasOnBulkUpdate={!!onBulkUpdate}
        hasOnTaskClick={!!onTaskClick}
        ganttColDrag={ganttColDrag}
        handleHeaderSort={handleHeaderSort}
        setHeaderSort={setHeaderSort}
        onFilterColumn={onFilterColumn}
        handleColResizeStart={handleColResizeStart}
        autoFitGanttColumn={autoFitGanttColumn}
        toggleSelectAll={toggleSelectAll}
        minRowWidth={minRowWidth}
        ganttKeyToTableKey={ganttKeyToTableKey}
        moveColumn={moveColumn}
        columnState={columnState}
      />

      {/* Task rows */}
      <div role="rowgroup" style={shouldVirtualize ? { height: totalRowsHeight, position: 'relative' } : undefined}>
      {rows.map(({ task, level }, rowIdx) => {
        if (shouldVirtualize && (rowIdx < visStart || rowIdx >= visEnd)) return null;
        const showInlineInsertAfter = inlineInsertIdx === rowIdx && !inlineInsertIsBefore;
        const showInlineInsertBefore = inlineInsertIdx === rowIdx && inlineInsertIsBefore;
        return (
          <Fragment key={task.id}>
          {showInlineInsertBefore && (
            <div
              role="row"
              aria-rowindex={rowIndexOf(rowIdx) - 1}
              className="flex items-center border-b border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/20"
              style={{ height: ROW_H, minWidth: minRowWidth }}
            >
              <div role="gridcell" className="shrink-0 px-1 text-center text-xs text-green-400 dark:text-green-600 font-mono" style={{ width: getColWidth(GANTT_COLUMNS[0]) }}>+</div>
              <div role="gridcell" className="shrink-0 min-w-0 px-2" style={{ width: getColWidth(GANTT_COLUMNS[1]), paddingLeft: `${8 + level * 20}px` }}>
                <input
                  type="text"
                  autoFocus
                  placeholder="Type task name and press Enter…"
                  aria-label="New task name"
                  className="w-full text-xs bg-transparent border-0 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-inset"
                  onKeyDown={(e) => {
                    const input = e.currentTarget;
                    if (e.key === 'Enter' && input.value.trim()) {
                      e.preventDefault();
                      onInlineInsertBefore?.(input.value.trim(), inlineInsert!.beforeTaskId!, inlineInsert!.parentTaskId);
                      input.value = '';
                    }
                    if (e.key === 'Escape') setInlineInsert(null);
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      if (input.value.trim()) {
                        onInlineInsertBefore?.(input.value.trim(), inlineInsert!.beforeTaskId!, inlineInsert!.parentTaskId);
                        input.value = '';
                      } else {
                        setInlineInsert(null);
                      }
                    }
                  }}
                  onBlur={(e) => { if (!e.currentTarget.value.trim()) setInlineInsert(null); }}
                />
              </div>
              {orderedColumns.map(col => {
                if (col.key === 'rowNum' || col.key === 'name' || col.key === 'editIcon') return null;
                if (!isColVisible(col)) return null;
                return <div key={col.key} role="gridcell" className="shrink-0" style={{ width: getColWidth(col) }} />;
              })}
              <div role="gridcell" className="shrink-0" style={{ width: getColWidth(GANTT_COLUMNS[GANTT_COLUMNS.length - 1]) }} />
            </div>
          )}
          <GanttLeftPanelRow
            task={task}
            level={level}
            rowIdx={rowIdx}
            ariaRowIndex={rowIndexOf(rowIdx)}
            isActive={activeTaskId === task.id}
            isFocused={focusTaskId === task.id || !!highlightTaskIds?.has(task.id)}
            workCalendar={workCalendar}
            isSelected={selectedIds.has(task.id)}
            isParent={parentTaskIds.has(task.id)}
            isCollapsed={collapsedIds.has(task.id)}
            editingField={editingCell?.taskId === task.id ? editingCell.field : null}
            focusedField={focusedCell?.taskId === task.id && !editingCell ? focusedCell.field : null}
            editValue={editingCell?.taskId === task.id ? editValue : ''}
            savedField={savedCell?.taskId === task.id ? savedCell.field : null}
            pasteFlashField={pasteFlash?.taskId === task.id ? pasteFlash.field : null}
            depErrorMsg={depError?.taskId === task.id ? depError.message : null}
            rowDragTargetHere={rowDrag?.targetIdx === rowIdx && rowDrag?.taskId !== task.id}
            isRowDragSource={rowDrag?.taskId === task.id}
            someSelected={someSelected}
            orderedColumns={orderedColumns}
            isColVisible={isColVisible}
            getColWidth={getColWidth}
            minRowWidth={minRowWidth}
            shouldVirtualize={shouldVirtualize}
            rowNumMap={rowNumMap}
            reviewFlagMap={reviewFlagMap}
            successorMap={successorMap}
            slack={slackByTask?.get(task.id)}
            extraCtx={extraCtx}
            taskById={taskById}
            sortField={sortField}
            hasOnBulkUpdate={!!onBulkUpdate}
            hasOnTaskReorder={!!onTaskReorder}
            hasOnTaskClick={!!onTaskClick}
            hasOnTaskUpdate={!!onTaskUpdate}
            hasOnInsertAfter={!!(onInlineInsert || onInsertAfter)}
            hasOnDeleteTask={!!onDeleteTask}
            onRowClick={handleRowClick}
            onRowDoubleClick={handleRowDoubleClick}
            onRowContextMenu={handleRowContextMenu}
            onRowDragStart={handleRowDragStart}
            onRowDragOver={handleRowDragOver}
            onRowDrop={handleRowDrop}
            onRowDragEnd={handleRowDragEnd}
            toggleSelect={toggleSelect}
            toggleCollapse={toggleCollapse}
            onCellClick={handleCellClick}
            onEditValueChange={setEditValue}
            onSaveEdit={saveEdit}
            onKeyDown={handleKeyDown}
            onSelectChange={handleSelectChange}
            onDateChange={handleDateChange}
            onCancelEditing={cancelEditing}
            onTaskClick={onTaskClick}
            onInsertAfter={handleInsertAfter}
            onDeleteTask={onDeleteTask}
            onTaskUpdate={onTaskUpdate}
            setNotesPopup={setNotesPopup}
            setPendingDeleteIds={setPendingDeleteIds}
            getDepHealth={getDepHealth}
          />
          {showInlineInsertAfter && (
            <div
              role="row"
              aria-rowindex={rowIndexOf(rowIdx) + 1}
              className="flex items-center border-b border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/20"
              style={{ height: ROW_H, minWidth: minRowWidth }}
            >
              {/* Row number */}
              <div
                role="gridcell"
                className="shrink-0 px-1 text-center text-xs text-green-400 dark:text-green-600 font-mono"
                style={{ width: getColWidth(GANTT_COLUMNS[0]) }}
              >
                +
              </div>
              {/* Task name input */}
              <div role="gridcell" className="shrink-0 min-w-0 px-2" style={{ width: getColWidth(GANTT_COLUMNS[1]), paddingLeft: `${8 + level * 20}px` }}>
                <input
                  type="text"
                  autoFocus
                  placeholder="Type task name and press Enter…"
                  aria-label="New task name"
                  className="w-full text-xs bg-transparent border-0 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-inset"
                  onKeyDown={(e) => {
                    const input = e.currentTarget;
                    if (e.key === 'Enter' && input.value.trim()) {
                      e.preventDefault();
                      const name = input.value.trim();
                      const afterId = inlineInsert!.afterTaskId!;
                      const parentId = inlineInsert!.parentTaskId;
                      onInlineInsert?.(name, afterId, parentId);
                      // Keep inline insert active for continuous entry (Tab-like in MS Project)
                      input.value = '';
                    }
                    if (e.key === 'Escape') {
                      setInlineInsert(null);
                    }
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      if (input.value.trim()) {
                        const name = input.value.trim();
                        const afterId = inlineInsert!.afterTaskId!;
                        const parentId = inlineInsert!.parentTaskId;
                        onInlineInsert?.(name, afterId, parentId);
                        input.value = '';
                      } else {
                        setInlineInsert(null);
                      }
                    }
                  }}
                  onBlur={(e) => {
                    // If empty on blur, cancel
                    if (!e.currentTarget.value.trim()) {
                      setInlineInsert(null);
                    }
                  }}
                />
              </div>
              {/* Empty cells for remaining columns */}
              {orderedColumns.map(col => {
                if (col.key === 'rowNum' || col.key === 'name' || col.key === 'editIcon') return null;
                if (!isColVisible(col)) return null;
                return <div key={col.key} role="gridcell" className="shrink-0" style={{ width: getColWidth(col) }} />;
              })}
              <div role="gridcell" className="shrink-0" style={{ width: getColWidth(GANTT_COLUMNS[GANTT_COLUMNS.length - 1]) }} />
            </div>
          )}
          </Fragment>
        );
      })}

      {/* MPP-style empty input rows for inline task creation */}
      {onQuickAdd && !shouldVirtualize && Array.from({ length: Math.max(3, 6 - rows.length) }).map((_, i) => (
        <div
          key={`empty-${i}`}
          role="row"
          aria-rowindex={2 + rows.length + (hasInlineRow ? 1 : 0) + i}
          className={`flex items-center border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors`}
          style={{ height: ROW_H, minWidth: minRowWidth }}
        >
          {/* Row number */}
          <div
            role="gridcell"
            className="shrink-0 px-1 text-center text-xs text-gray-500 dark:text-gray-400 font-mono"
            style={{ width: getColWidth(GANTT_COLUMNS[0]) }}
          >
            {rowNumMap.size + i + 1}
          </div>
          {/* Task name input */}
          <div role="gridcell" className="shrink-0 min-w-0 px-2" style={{ width: getColWidth(GANTT_COLUMNS[1]) }}>
            <input
              type="text"
              placeholder={i === 0 ? 'Type a task name…' : ''}
              aria-label="New task name"
              className="w-full text-xs bg-transparent border-0 text-gray-900 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-inset focus:placeholder-gray-400 dark:focus:placeholder-gray-500"
              onKeyDown={(e) => {
                const input = e.currentTarget;
                if (e.key === 'Enter' && input.value.trim()) {
                  onQuickAdd(input.value.trim());
                  input.value = '';
                }
                if (e.key === 'Escape') { input.value = ''; input.blur(); }
              }}
            />
          </div>
          {/* Empty cells for remaining columns */}
          {orderedColumns.map(col => {
            if (col.key === 'rowNum' || col.key === 'name' || col.key === 'editIcon') return null;
            if (!isColVisible(col)) return null;
            return <div key={col.key} role="gridcell" className="shrink-0" style={{ width: getColWidth(col) }} />;
          })}
          <div role="gridcell" className="shrink-0" style={{ width: getColWidth(GANTT_COLUMNS[GANTT_COLUMNS.length - 1]) }} />
        </div>
      ))}
      </div>
    </div>
    <GridKeyboardHelp id={GANTT_GRID_HELP_ID} editable={!!onTaskUpdate} focusedCell={editingCell ? null : focusedCell} taskById={taskById} gridRef={leftPanelRef} cellPrefix={GANTT_GRID_CELLS} />
    </>
  );
}
