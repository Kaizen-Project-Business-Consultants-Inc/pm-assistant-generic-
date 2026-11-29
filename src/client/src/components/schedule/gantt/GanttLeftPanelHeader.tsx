import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import type { ColumnState } from '../../../hooks/useColumnState';
import { type GanttColDef, HEADER_H } from './types';
import { ganttSortFieldFor } from '../sortValues';
import { ColumnHeadingMenu, ColumnMenuButton, headingContextMenu, useHeadingMenu } from '../ColumnHeadingMenu';
import { columnMenuLines, GANTT_FILTER_KIND, type ColumnMenuAction, type FilterKind } from '../columnMenu';

interface ColDragHook {
  dragColKey: string | null;
  overColKey: string | null;
  isDraggable: (key: string) => boolean;
  handleDragStart: (e: React.DragEvent<Element>, key: string) => void;
  handleDragOver: (e: React.DragEvent<Element>, key: string) => void;
  handleDrop: (e: React.DragEvent<Element>, key: string) => void;
  handleDragEnd: () => void;
}

interface GanttLeftPanelHeaderProps {
  orderedColumns: GanttColDef[];
  isColVisible: (col: GanttColDef) => boolean;
  getColWidth: (col: GanttColDef) => number;
  sortField: string | null;
  sortDirection: 'asc' | 'desc' | null;
  allSelected: boolean;
  hasOnBulkUpdate: boolean;
  hasOnTaskClick: boolean;
  ganttColDrag: ColDragHook;
  handleHeaderSort: (colKey: string) => void;
  /** Sort by this column in this direction (the heading menu) */
  setHeaderSort: (colKey: string, dir: 'asc' | 'desc') => void;
  /** Open the toolbar filter for this column's field */
  onFilterColumn?: (kind: FilterKind) => void;
  handleColResizeStart: (e: React.MouseEvent, colKey: string, currentWidth: number) => void;
  autoFitGanttColumn: (colKey: string) => void;
  toggleSelectAll: () => void;
  minRowWidth: number;
  ganttKeyToTableKey: Record<string, string>;
  moveColumn: (key: string, dir: 'left' | 'right') => void;
  columnState?: ColumnState;
}

export const GanttLeftPanelHeader = React.memo(function GanttLeftPanelHeader({
  orderedColumns,
  isColVisible,
  getColWidth,
  sortField,
  sortDirection,
  allSelected,
  hasOnBulkUpdate,
  hasOnTaskClick,
  ganttColDrag,
  handleHeaderSort,
  setHeaderSort,
  onFilterColumn,
  handleColResizeStart,
  autoFitGanttColumn,
  toggleSelectAll,
  minRowWidth,
  ganttKeyToTableKey,
  moveColumn,
  columnState,
}: GanttLeftPanelHeaderProps) {
  const menu = useHeadingMenu();
  const moveBy = (colKey: string, dir: 'left' | 'right') => {
    const tableKey = ganttKeyToTableKey[colKey];
    if (columnState && tableKey) columnState.moveColumn(tableKey as any, dir);
    else moveColumn(colKey, dir);
  };
  const choose = (col: GanttColDef, action: ColumnMenuAction) => {
    if (action === 'sort-asc') setHeaderSort(col.key, 'asc');
    else if (action === 'sort-desc') setHeaderSort(col.key, 'desc');
    else if (action === 'filter') { const k = GANTT_FILTER_KIND[col.key]; if (k) onFilterColumn?.(k); }
    else if (action === 'fit') autoFitGanttColumn(col.key);
    else if (action === 'move-left') moveBy(col.key, 'left');
    else if (action === 'move-right') moveBy(col.key, 'right');
    else if (action === 'hide') { const tableKey = ganttKeyToTableKey[col.key]; if (tableKey) columnState?.toggleColumn(tableKey as any); }
  };
  return (
    <div
      role="row"
      aria-rowindex={1}
      className="sticky top-0 z-10 flex items-center bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
      style={{ height: HEADER_H, minWidth: minRowWidth }}
    >
      {orderedColumns.map((col) => {
        // Skip editIcon column if no onTaskClick
        if (col.key === 'editIcon' && !hasOnTaskClick) return null;
        // Skip hidden columns
        if (!isColVisible(col)) return null;
        const w = getColWidth(col);
        // Which headers sort, and by what: the one shared map (sortValues.ts)
        const sortFieldForCol = ganttSortFieldFor(col.key);
        const isSortable = sortFieldForCol != null;
        const isActiveSortCol = isSortable && sortField === sortFieldForCol;
        const canReorder = !col.alwaysVisible && !col.fixed;
        // eslint-disable-next-line no-restricted-syntax -- small: the Gantt's column list (16 built in), once per header cell
        const visibleCols = orderedColumns.filter(c => !c.alwaysVisible && !c.fixed && isColVisible(c));
        // eslint-disable-next-line no-restricted-syntax -- small: the Gantt's column list (16 built in), once per header cell
        const reorderIdx = visibleCols.findIndex(c => c.key === col.key);
        const colIsDraggable = ganttColDrag.isDraggable(col.key);
        // every heading with a name has the menu, except # (the select-all box or nothing to choose) and the open-task column
        const hasMenu = !!col.label && col.key !== 'rowNum';
        return (
          <div
            key={col.key}
            role="columnheader"
            aria-sort={isSortable ? (isActiveSortCol ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
            draggable={colIsDraggable}
            onDragStart={(e) => ganttColDrag.handleDragStart(e, col.key)}
            onDragOver={(e) => ganttColDrag.handleDragOver(e, col.key)}
            onDrop={(e) => ganttColDrag.handleDrop(e, col.key)}
            onDragEnd={ganttColDrag.handleDragEnd}
            onContextMenu={hasMenu ? (e) => headingContextMenu(e, col.key, menu.toggle) : undefined}
            className={`shrink-0 px-1 text-center relative select-none ${col.key === 'rowNum' && hasOnBulkUpdate ? '!text-left !pl-2' : ''} ${col.key === 'name' ? 'px-2 text-left' : ''} ${isSortable ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600' : ''} ${colIsDraggable ? 'cursor-grab active:cursor-grabbing' : ''} ${ganttColDrag.dragColKey === col.key ? 'opacity-40' : ''} ${ganttColDrag.overColKey === col.key && ganttColDrag.dragColKey !== col.key ? 'ring-2 ring-inset ring-primary-400' : ''}`}
            style={{ width: w }}
          >
            {col.key === 'rowNum' && hasOnBulkUpdate ? (
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                aria-label="Select all tasks"
                className="w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500 cursor-pointer"
                title="Select all"
              />
            ) : (
              <div className={`flex items-center gap-0.5 justify-center whitespace-nowrap overflow-visible ${hasMenu && col.resizable ? 'pr-3' : ''}`}>
                {/* Column label -- a button that sorts (Tab reaches it; Enter / Space sort) */}
                {isSortable ? (
                  <button
                    type="button"
                    className="flex items-center gap-0.5 uppercase tracking-wider font-semibold rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    onClick={() => handleHeaderSort(col.key)}
                  >
                    {col.label}
                    {!isActiveSortCol
                      ? <ArrowUpDown className="w-3 h-3 text-gray-500" aria-hidden="true" />
                      : sortDirection === 'asc'
                        ? <ArrowUp className="w-3 h-3 text-primary-600" aria-hidden="true" />
                        : <ArrowDown className="w-3 h-3 text-primary-600" aria-hidden="true" />}
                  </button>
                ) : (
                  <span className="flex items-center gap-0.5">{col.label || <span className="sr-only">Actions</span>}</span>
                )}
                {hasMenu && (
                  <ColumnMenuButton label={col.label} expanded={menu.open?.key === col.key} onOpen={(cell) => menu.toggle(col.key, cell)} />
                )}
              </div>
            )}
            {hasMenu && menu.open?.key === col.key && (
              <ColumnHeadingMenu
                label={col.label}
                anchor={menu.open.anchor}
                onClose={menu.close}
                onChoose={(action) => choose(col, action)}
                lines={columnMenuLines({
                  label: col.label,
                  view: 'gantt',
                  sortField: sortFieldForCol,
                  sortDir: isActiveSortCol ? sortDirection : null,
                  filterKind: onFilterColumn ? (GANTT_FILTER_KIND[col.key] ?? null) : null,
                  canGroup: false, // grouping is the Table's
                  canFit: !!col.resizable,
                  canMoveLeft: canReorder && reorderIdx > 0,
                  canMoveRight: canReorder && reorderIdx < visibleCols.length - 1,
                  canHide: canReorder && !!columnState && !!ganttKeyToTableKey[col.key],
                })}
              />
            )}
            {col.resizable && (
              <div
                draggable={false}
                className="absolute top-0 right-0 w-3 h-full cursor-col-resize z-10 flex items-center justify-center group/resize"
                onMouseDown={(e) => { e.stopPropagation(); handleColResizeStart(e, col.key, w); }}
                onDoubleClick={(e) => { e.stopPropagation(); autoFitGanttColumn(col.key); }}
              >
                <div className="w-0.5 h-4 bg-gray-200 dark:bg-gray-600 group-hover/resize:bg-primary-400 rounded-full transition-colors" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
});
