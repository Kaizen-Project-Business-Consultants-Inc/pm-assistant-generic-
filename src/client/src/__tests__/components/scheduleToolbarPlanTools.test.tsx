import { createRef } from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GanttToolbar } from '../../components/schedule/gantt/GanttToolbar';
import { ScheduleToolbar } from '../../pages/ProjectDetailPage/schedule-tab/ScheduleToolbar';
import { useColumnState } from '../../hooks/useColumnState';
import { planToolItems } from '../../components/schedule/PlanToolsMenu';

/**
 * The Plan tools menu in the Table / Kanban and Gantt toolbars (2026-12-05): narrow folding measured on the
 * full-width row, Overbooked people as a toolbar button only while on, focus back on the menu button when it goes off.
 */
class StubResizeObserver {
  static all: StubResizeObserver[] = [];
  el: Element | null = null;
  constructor(private cb: (entries?: unknown[]) => void) { StubResizeObserver.all.push(this); }
  observe(el: Element) { this.el = el; }
  disconnect() {}
  fire(width: number) { this.cb([{ contentRect: { width } }]); }
}
const resizeTo = (width: number) => act(() => { StubResizeObserver.all.forEach(o => o.fire(width)); });

beforeEach(() => { StubResizeObserver.all = []; vi.stubGlobal('ResizeObserver', StubResizeObserver); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const none = () => {};
const planTools = planToolItems({ canEdit: true, onCalendar: none, onHistory: none, onReschedule: none });

function Table({ viewMode = 'table', on = false, onToggle = vi.fn(), onExportCSV = vi.fn() }: { viewMode?: string; on?: boolean; onToggle?: () => void; onExportCSV?: () => void }) {
  const columnState = useColumnState('test-schedule');
  return (
    <MemoryRouter>
      <ScheduleToolbar
        viewMode={viewMode} tasksCount={5} searchQuery="" onSearchChange={vi.fn()} onToggleFilters={vi.fn()} showFilters={false}
        hasActiveFilters={false} activeFilterCount={0} columnState={columnState} planTools={planTools} overflowMenu={null}
        onExportCSV={onExportCSV} onExportExcel={vi.fn(async () => {})} filteredCount={5} totalCount={5}
        overbooked={{ on, onToggle, count: 2, anyoneAssigned: true }}
      />
    </MemoryRouter>
  );
}

describe('Table / Kanban toolbar', () => {
  it('measures the full-width row it sits in (its parent), not its own shrink-wrapped width', () => {
    const { container } = render(<Table />);
    expect(StubResizeObserver.all[0].el).toBe(container);
  });

  it('wide: Plan tools, with the CSV button on the row', () => {
    render(<Table />);
    resizeTo(1200);
    expect(screen.getByRole('button', { name: 'Plan tools' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /CSV/ })).toBeInTheDocument();
  });

  it('narrow: More tools, and the exports fold into the menu (Kanban also gets Excel)', () => {
    const onExportCSV = vi.fn();
    render(<Table viewMode="kanban" onExportCSV={onExportCSV} />);
    resizeTo(500);
    expect(screen.queryByRole('button', { name: /^CSV$|Export tasks to CSV/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'More tools' }));
    expect(screen.getByRole('menuitem', { name: 'Export Excel' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Export CSV' }));
    expect(onExportCSV).toHaveBeenCalled();
  });

  it('Overbooked people: a switch in the menu; while on, a pressed button on the toolbar that switches it off and returns the focus to the menu button', () => {
    const onToggle = vi.fn();
    render(<Table on onToggle={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: 'Plan tools' }));
    expect(screen.getByRole('menuitemcheckbox', { name: 'Overbooked people' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(screen.getAllByRole('menuitem')[0], { key: 'Escape' });
    const chip = screen.getByRole('button', { name: /Overbooked people/ });
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(chip);
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Plan tools' })).toHaveFocus();
  });

  it('Overbooked people off: no toolbar button, only the menu switch', () => {
    render(<Table />);
    expect(screen.queryByRole('button', { name: /Overbooked people/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Plan tools' }));
    expect(screen.getByRole('menuitemcheckbox', { name: 'Overbooked people' })).toHaveAttribute('aria-checked', 'false');
  });
});

function Gantt({ showOverallocation = false, setShowOverallocation = vi.fn(), showTimeline = false, setShowTimeline = vi.fn() }: { showOverallocation?: boolean; setShowOverallocation?: (v: unknown) => void; showTimeline?: boolean; setShowTimeline?: (v: unknown) => void }) {
  return (
    <QueryClientProvider client={new QueryClient()}>
      <GanttToolbar
        scheduleName="Test schedule" onAddTask={() => {}} rowCount={3} baseRowCount={3} parentTaskCount={0} collapsedCount={0}
        expandAll={() => {}} collapseAll={() => {}} zoom="week" setZoom={() => {}} handleZoomToFit={() => {}}
        searchQuery="" setSearchQuery={() => {}} searchInputRef={createRef<HTMLInputElement>()} showFilters={false}
        setShowFilters={() => {}} activeFilterCount={0} setPendingDeleteIds={() => {}} orderedColumns={[]} ganttVisibleCols={new Set()}
        toggleColVisibility={() => {}} moveColumn={() => {}} setGanttVisibleCols={() => {}} setGanttColOrder={() => {}} tasks={[]}
        showOverallocation={showOverallocation} setShowOverallocation={setShowOverallocation as never} overallocatedCount={2} anyoneAssigned
        showTimeline={showTimeline} setShowTimeline={setShowTimeline as never} handleLoadView={() => {}} panelMode="split" setPanelMode={() => {}}
        sortField={null} sortDirection={null} planTools={planTools}
      />
    </QueryClientProvider>
  );
}

describe('Gantt toolbar', () => {
  it('wide: Timeline sits on the row, Add Task is the last button, the menu is Plan tools', () => {
    const { container } = render(<Gantt />);
    resizeTo(1200);
    expect(screen.getByRole('button', { name: 'Timeline' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Plan tools' })).toBeInTheDocument();
    const buttons = Array.from(container.querySelectorAll('button'));
    expect(buttons[buttons.length - 1].textContent).toContain('Add Task');
  });

  it('narrow: More tools, and Timeline folds into the menu as a switch', () => {
    const setShowTimeline = vi.fn();
    render(<Gantt setShowTimeline={setShowTimeline} />);
    resizeTo(500);
    expect(screen.queryByRole('button', { name: 'Timeline' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'More tools' }));
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Timeline' }));
    expect(setShowTimeline).toHaveBeenCalled();
  });

  it('Overbooked people on: a pressed toolbar button; switching it off returns the focus to the menu button', () => {
    const setShowOverallocation = vi.fn();
    render(<Gantt showOverallocation setShowOverallocation={setShowOverallocation} />);
    const chip = screen.getByRole('button', { name: /Overbooked people/ });
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(chip);
    expect(setShowOverallocation).toHaveBeenCalledWith(false);
    expect(screen.getByRole('button', { name: 'Plan tools' })).toHaveFocus();
  });
});
