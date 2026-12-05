import React, { useRef, useState } from 'react';
import { ToggleButton, TOGGLE_BADGE_CLASS } from '../../../components/ui/ToggleButton';
import { Search, Filter, X, Download, FileSpreadsheet, ClipboardCheck } from 'lucide-react';
import { PlanToolsMenu, useNarrowToolbar, type PlanToolItem } from '../../../components/schedule/PlanToolsMenu';
import { OverbookedToggle } from '../../../components/schedule/OverbookedToggle';
import { ColumnPickerDropdown } from '../../../components/schedule/ColumnPickerDropdown';
import { COLUMN_DEFS, DEFAULT_VISIBLE_KEYS } from '../../../components/schedule/tableColumns';
import type { ColumnState } from '../../../hooks/useColumnState';
import { MONEY_COLUMN_KEYS, useSeesMoneyColumns } from '../../../components/schedule/gantt/extraColumns';

interface ScheduleToolbarProps {
  viewMode: string;
  tasksCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onToggleFilters: () => void;
  /** The filter panel is open */
  showFilters: boolean;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  columnState: ColumnState;
  onOpenReview?: () => void;
  reviewActive?: boolean;
  /** The Plan tools menu items (Working calendar, History, AI Reschedule) */
  planTools: PlanToolItem[];
  overflowMenu: React.ReactNode;
  onExportCSV: () => void;
  onExportExcel: () => Promise<void>;
  filteredCount: number;
  totalCount: number;
  /** Overbooked people on the Table and Kanban (the Gantt has its own toolbar) — U65 */
  overbooked?: { on: boolean; onToggle: () => void; count: number; anyoneAssigned: boolean };
}

export const ScheduleToolbar = React.memo(function ScheduleToolbar({
  viewMode,
  tasksCount,
  searchQuery,
  onSearchChange,
  onToggleFilters,
  showFilters,
  hasActiveFilters,
  activeFilterCount,
  columnState,
  onOpenReview,
  reviewActive,
  planTools,
  overflowMenu,
  onExportCSV,
  onExportExcel,
  filteredCount,
  totalCount,
  overbooked,
}: ScheduleToolbarProps) {
  const seesMoney = useSeesMoneyColumns();
  const [excelBusy, setExcelBusy] = useState(false);
  // downloadTasksExcel catches its own failure and tells the user ("The Excel file could not be created"), so this never rejects
  const exportExcel = async () => { setExcelBusy(true); try { await onExportExcel(); } finally { setExcelBusy(false); } };
  const rowRef = useRef<HTMLDivElement>(null);
  // The toolbar is only as wide as its own buttons: the width that counts is the full-width row it sits in
  const narrow = useNarrowToolbar(rowRef, true);
  const menuButton = useRef<HTMLButtonElement>(null);
  const ob = viewMode === 'table' || viewMode === 'kanban' ? overbooked : undefined;
  // Narrow toolbar: the exports fold into the one menu, now called "More tools"
  const exportItems: PlanToolItem[] = narrow && viewMode !== 'gantt'
    ? [
        { key: 'csv', label: 'Export CSV', onSelect: onExportCSV },
        ...(viewMode !== 'table' ? [{ key: 'excel', label: 'Export Excel', onSelect: exportExcel }] : []),
      ]
    : [];
  const menuItems: PlanToolItem[] = [
    ...planTools,
    ...(ob ? [{ key: 'overbooked', label: 'Overbooked people', hint: 'Marks tasks over 100%', pressed: ob.on, onSelect: ob.onToggle }] : []),
    ...exportItems,
  ];
  return (
    <div ref={rowRef} className="flex items-center gap-2 flex-wrap">
      {/* Search — hidden in Gantt mode (GanttChart has its own Ctrl+F search) */}
      {tasksCount > 0 && viewMode !== 'gantt' && (
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search tasks"
            placeholder="Search tasks..."
            className="w-40 lg:w-48 pl-7 pr-7 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-400 focus:border-primary-400"
          />
          {searchQuery && (
            <button onClick={() => onSearchChange('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-600 dark:hover:text-gray-300" aria-label="Clear search">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Filter toggle */}
      {tasksCount > 0 && (
        <ToggleButton on={showFilters} onClick={onToggleFilters}>
          <Filter className="w-3 h-3" />
          Filters
          {hasActiveFilters && (
            <span className={`ml-0.5 w-4 h-4 flex items-center justify-center rounded-full ${TOGGLE_BADGE_CLASS} text-[10px] font-bold`}>
              {activeFilterCount}
            </span>
          )}
        </ToggleButton>
      )}

      <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

      <ColumnPickerDropdown
        columns={seesMoney ? COLUMN_DEFS : COLUMN_DEFS.filter(c => !MONEY_COLUMN_KEYS.has(c.key))}
        visibleKeys={columnState.visibleKeys}
        onToggle={columnState.toggleColumn}
        onToggleGroup={columnState.toggleGroup}
        onMoveColumn={columnState.moveColumn}
        columnOrder={columnState.columnOrder}
        onResetVisibility={() => columnState.setVisibleKeys(new Set(DEFAULT_VISIBLE_KEYS))}
        onResetOrder={() => columnState.setColumnOrder([])}
      />

      {onOpenReview && (
        <ToggleButton on={!!reviewActive} onClick={onOpenReview} title="Review schedule quality">
          <ClipboardCheck className="w-3 h-3" />
          Review
        </ToggleButton>
      )}
      {/* Overbooked people: a button only while it is on (its count and the Workload Heatmap link); the menu switches it on */}
      {ob?.on && <OverbookedToggle {...ob} onToggle={() => { ob.onToggle(); menuButton.current?.focus(); }} />}
      <PlanToolsMenu items={menuItems} narrow={narrow} triggerRef={menuButton} />

      {/* Overflow menu (baselines, scenarios, import ...) */}
      {overflowMenu}

      {/* CSV export for non-gantt views */}
      {viewMode !== 'gantt' && !narrow && (
        <button
          onClick={onExportCSV}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors ml-auto"
          title="Export tasks to CSV"
        >
          <Download className="w-3 h-3" />
          CSV
        </button>
      )}
      {/* The Table has its own Excel button with the columns on screen */}
      {viewMode !== 'gantt' && viewMode !== 'table' && !narrow && (
        <button
          type="button"
          onClick={exportExcel}
          disabled={excelBusy}
          aria-busy={excelBusy}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors disabled:opacity-50"
          title="Export tasks to Excel (.xlsx)"
        >
          <FileSpreadsheet className="w-3 h-3" aria-hidden="true" />
          Excel
        </button>
      )}

      {/* Filter result count */}
      {hasActiveFilters && (
        <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
          {filteredCount} of {totalCount} tasks
        </span>
      )}
    </div>
  );
});
