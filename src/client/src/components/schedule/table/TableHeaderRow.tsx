import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { NOT_CENTERED_COLUMNS, type ColumnKey, type ColumnDef, type SortDir, type GroupByField } from './types';
import { ColumnHeadingMenu, ColumnMenuButton, headingContextMenu, useHeadingMenu } from '../ColumnHeadingMenu';
import { columnMenuLines, TABLE_FILTER_KIND, type ColumnMenuAction, type FilterKind } from '../columnMenu';

interface TableHeaderRowProps {
  visibleColumns: ColumnDef[];
  sortField: ColumnKey | null;
  sortDir: SortDir;
  onToggleSort: (field: ColumnKey) => void;
  /** Sort by this column, in this direction (the heading menu) */
  onSetSort: (field: ColumnKey, dir: SortDir) => void;
  onGroupBy: (field: GroupByField) => void;
  /** Open the toolbar filter for this column's field */
  onFilterColumn?: (kind: FilterKind) => void;
  onHideColumn: (key: ColumnKey) => void;
  colWidths: Record<string, number>;
  colDrag: {
    isDraggable: (key: ColumnKey) => boolean;
    handleDragStart: (e: React.DragEvent, key: ColumnKey) => void;
    handleDragOver: (e: React.DragEvent, key: ColumnKey) => void;
    handleDrop: (e: React.DragEvent, key: ColumnKey) => void;
    handleDragEnd: () => void;
    dragColKey: ColumnKey | null;
    overColKey: ColumnKey | null;
  };
  moveColumn: (key: ColumnKey, direction: 'left' | 'right') => void;
  onResizeStart: (e: React.MouseEvent, colKey: string, currentWidth: number) => void;
  onAutoFitColumn: (colKey: ColumnKey) => void;
  allSelected: boolean;
  /** None: the plan can't be changed, so there is nothing to tick rows for (no select-all box) */
  onToggleSelectAll?: () => void;
}

/** The lines of a Table heading's menu */
function tableMenuLines(col: ColumnDef, colIdx: number, count: number, sortDir: SortDir | null, canFilter: boolean) {
  return columnMenuLines({
    view: 'table',
    label: col.label,
    sortField: col.sortable ? col.key : null,
    sortDir,
    filterKind: canFilter ? (TABLE_FILTER_KIND[col.key] ?? null) : null,
    canGroup: col.key in TABLE_FILTER_KIND,
    canFit: true,
    canMoveLeft: colIdx > 1,
    canMoveRight: colIdx < count - 1,
    canHide: col.key !== 'name',
  });
}

interface MenuHandlers {
  onSetSort: (field: ColumnKey, dir: SortDir) => void;
  onGroupBy: (field: GroupByField) => void;
  onFilterColumn?: (kind: FilterKind) => void;
  onAutoFitColumn: (colKey: ColumnKey) => void;
  moveColumn: (key: ColumnKey, direction: 'left' | 'right') => void;
  onHideColumn: (key: ColumnKey) => void;
}

/** What choosing a line of a heading's menu does */
function runMenuAction(key: ColumnKey, action: ColumnMenuAction, h: MenuHandlers) {
  if (action === 'sort-asc') h.onSetSort(key, 'asc');
  else if (action === 'sort-desc') h.onSetSort(key, 'desc');
  else if (action === 'filter') { const k = TABLE_FILTER_KIND[key]; if (k) h.onFilterColumn?.(k); }
  else if (action === 'group') h.onGroupBy(key as GroupByField);
  else if (action === 'fit') h.onAutoFitColumn(key);
  else if (action === 'move-left') h.moveColumn(key, 'left');
  else if (action === 'move-right') h.moveColumn(key, 'right');
  else h.onHideColumn(key);
}

const SortIcon = ({ field, sortField, sortDir }: { field: ColumnKey; sortField: ColumnKey | null; sortDir: SortDir }) => {
  if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-gray-500 dark:text-gray-400" aria-hidden="true" />;
  return sortDir === 'asc'
    ? <ArrowUp className="w-3 h-3 text-primary-600" aria-hidden="true" />
    : <ArrowDown className="w-3 h-3 text-primary-600" aria-hidden="true" />;
};

/** A heading's name: a real button that sorts (Tab reaches it, Enter / Space sort) when the column can sort */
function HeadingLabel({ col, sortField, sortDir, onToggleSort }: { col: ColumnDef; sortField: ColumnKey | null; sortDir: SortDir; onToggleSort: (field: ColumnKey) => void }) {
  if (!col.sortable) return <span>{col.label}</span>;
  return (
    <button
      type="button"
      className="flex items-center gap-1 uppercase tracking-wide font-semibold rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      onClick={() => onToggleSort(col.key)}
    >
      {col.label}
      <SortIcon field={col.key} sortField={sortField} sortDir={sortDir} />
    </button>
  );
}

export const TableHeaderRow = React.memo(function TableHeaderRow({
  visibleColumns,
  sortField,
  sortDir,
  onToggleSort,
  onSetSort,
  onGroupBy,
  onFilterColumn,
  onHideColumn,
  colWidths,
  colDrag,
  moveColumn,
  onResizeStart,
  onAutoFitColumn,
  allSelected,
  onToggleSelectAll,
}: TableHeaderRowProps) {
  const menu = useHeadingMenu();
  const choose = (col: ColumnDef, action: ColumnMenuAction) => runMenuAction(col.key, action, { onSetSort, onGroupBy, onFilterColumn, onAutoFitColumn, moveColumn, onHideColumn });
  return (
    <tr aria-rowindex={1} className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <th className="w-16 px-2 py-2.5" scope="col">
        <div className="flex items-center gap-1">
          <span className="w-5" aria-hidden="true" />
          {onToggleSelectAll && (
            <input
              type="checkbox"
              checked={allSelected}
              aria-label="Select all tasks"
              onChange={onToggleSelectAll}
              className="rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500 h-3.5 w-3.5 cursor-pointer"
            />
          )}
        </div>
      </th>
      {visibleColumns.map((col, colIdx) => (
        <th
          key={col.key}
          draggable={colDrag.isDraggable(col.key)}
          onDragStart={(e) => colDrag.handleDragStart(e, col.key)}
          onDragOver={(e) => colDrag.handleDragOver(e, col.key)}
          onDrop={(e) => colDrag.handleDrop(e, col.key)}
          onDragEnd={colDrag.handleDragEnd}
          scope="col"
          aria-sort={col.sortable ? (sortField === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
          onContextMenu={col.key === 'rowNum' ? undefined : (e) => headingContextMenu(e, col.key, menu.toggle)}
          className={`pl-3 pr-4 py-2.5 ${NOT_CENTERED_COLUMNS.has(col.key) ? 'text-left' : 'text-center'} text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide select-none relative group/th hover:bg-gray-100 dark:hover:bg-gray-700 ${colDrag.isDraggable(col.key) ? 'cursor-grab active:cursor-grabbing' : ''} ${colDrag.dragColKey === col.key ? 'opacity-40' : ''} ${colDrag.overColKey === col.key && colDrag.dragColKey !== col.key ? 'ring-2 ring-inset ring-primary-400' : ''}`}
          style={colWidths[col.key] ? { width: colWidths[col.key], minWidth: colWidths[col.key], maxWidth: colWidths[col.key] } : col.key === 'name' ? { minWidth: 200, width: '100%' } : { minWidth: 100 }}
        >
          <div className={`flex items-center gap-1 whitespace-nowrap ${NOT_CENTERED_COLUMNS.has(col.key) ? '' : 'justify-center'}`}>
            <HeadingLabel col={col} sortField={sortField} sortDir={sortDir} onToggleSort={onToggleSort} />
            {col.key !== 'rowNum' && (
              <ColumnMenuButton label={col.label} expanded={menu.open?.key === col.key} onOpen={(cell) => menu.toggle(col.key, cell)} />
            )}
          </div>
          {menu.open?.key === col.key && (
            <ColumnHeadingMenu label={col.label} anchor={menu.open.anchor} onClose={menu.close} onChoose={(action) => choose(col, action)}
              lines={tableMenuLines(col, colIdx, visibleColumns.length, sortField === col.key ? sortDir : null, !!onFilterColumn)} />
          )}
          <div
            draggable={false}
            className="absolute right-0 top-0 bottom-0 w-4 cursor-col-resize z-10 flex items-center justify-center"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const th = e.currentTarget.parentElement;
              onResizeStart(e, col.key, th?.offsetWidth ?? 120);
            }}
            onDoubleClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAutoFitColumn(col.key);
            }}
          >
            <div className="w-0.5 h-4 bg-gray-200 dark:bg-gray-600 group-hover/th:bg-primary-400 rounded-full transition-colors" />
          </div>
        </th>
      ))}
      <th className="w-10" scope="col"><span className="sr-only">Actions</span></th>
    </tr>
  );
});
