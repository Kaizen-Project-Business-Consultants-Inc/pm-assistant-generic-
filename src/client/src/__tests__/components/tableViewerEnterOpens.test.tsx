// @vitest-environment happy-dom
/**
 * Table, someone who cannot change the plan (no onTaskUpdate): Enter on a task's name opens the task,
 * as their click does (2026-12-11, keyboard access). For someone who can edit, Enter still edits the name.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('../../services/api', () => ({ apiService: new Proxy({}, { get: () => vi.fn(async () => ({})) }) }));

import { TableView } from '../../components/schedule/TableView';
import type { GanttTask } from '../../components/schedule/GanttChart';
import { useColumnState } from '../../hooks/useColumnState';

const TASKS: GanttTask[] = [
  { id: 'a', name: 'Alpha', status: 'pending', startDate: '2026-03-02', endDate: '2026-03-06', sortOrder: 10 },
  { id: 'b', name: 'Bravo', status: 'pending', startDate: '2026-03-09', endDate: '2026-03-13', sortOrder: 20 },
];

function Harness(props: { onTaskClick: (t: GanttTask) => void; onTaskUpdate?: (id: string, d: Record<string, unknown>) => void }) {
  const columnState = useColumnState('s-viewer-enter');
  return <TableView tasks={TASKS} scheduleId="s-viewer-enter" columnState={columnState} {...props} />;
}
const mount = (props: Parameters<typeof Harness>[0]) => {
  const utils = render(<QueryClientProvider client={new QueryClient()}><Harness {...props} /></QueryClientProvider>);
  const grid = utils.container.querySelector('[role="treegrid"]') as HTMLElement;
  return { ...utils, grid };
};
const key = (target: EventTarget, k: string) => {
  const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
  act(() => { target.dispatchEvent(e); });
  return e;
};

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); localStorage.clear(); });

describe('Table: Enter on a task name', () => {
  it('opens the task for someone who cannot change the plan; other cells do nothing', () => {
    const onTaskClick = vi.fn();
    const { grid, container } = mount({ onTaskClick });
    act(() => { grid.focus(); });           // tabbing onto the table puts the focused cell on the first row's name
    key(grid, 'ArrowDown');                  // Bravo
    key(grid, 'Enter');
    expect(onTaskClick).toHaveBeenCalledTimes(1);
    expect(onTaskClick.mock.calls[0][0].id).toBe('b');
    expect(container.querySelector('input[aria-label^="Edit"]')).toBeNull(); // no edit box appeared
    expect(document.getElementById('table-grid-keys-help')?.textContent).toContain("Enter or F2 on a task's name opens the task");
    key(grid, 'ArrowRight');                 // off the name
    key(grid, 'Enter');
    expect(onTaskClick).toHaveBeenCalledTimes(1);
  });

  it('Delete does nothing for someone who cannot change the plan (it used to open the delete confirmation)', () => {
    const { grid, queryByText } = mount({ onTaskClick: vi.fn() });
    act(() => { grid.focus(); });
    const e = key(grid, 'Delete');
    expect(queryByText('Delete Task')).toBeNull();
    expect(e.defaultPrevented).toBe(false);
  });

  it('still edits the name for someone who can change the plan, and does not open the task', () => {
    const onTaskClick = vi.fn();
    const { grid, container } = mount({ onTaskClick, onTaskUpdate: vi.fn() });
    act(() => { grid.focus(); });
    key(grid, 'Enter');
    expect(onTaskClick).not.toHaveBeenCalled();
    expect(container.querySelector('td[role="rowheader"] input[type="text"]')).not.toBeNull();
  });
});

describe('Table: someone who cannot change the plan is not shown what they cannot use (2026-12-12)', () => {
  it('no tick boxes, no row Delete button, and the right-click menu only opens the task', () => {
    const onTaskClick = vi.fn();
    const { container, queryByLabelText, queryByRole, getByRole, getAllByText } = mount({ onTaskClick });
    expect(container.querySelectorAll('input[type="checkbox"]').length).toBe(0);
    expect(queryByLabelText('Select all tasks')).toBeNull();
    expect(queryByLabelText('Delete Alpha')).toBeNull();
    expect(queryByLabelText('Open Alpha')).not.toBeNull();
    act(() => { getAllByText('Alpha')[0].dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
    const menu = getByRole('menu', { name: 'Row menu' });
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]')).map(b => b.textContent?.trim());
    expect(items).toEqual(['Open Task']);
    expect(queryByRole('separator')).toBeNull();
    act(() => { (menu.querySelector('[role="menuitem"]') as HTMLElement).click(); });
    expect(onTaskClick.mock.calls[0][0].id).toBe('a');
  });

  it('someone who can change the plan still has the tick boxes, the row Delete button and Delete in the menu', () => {
    const { container, queryByLabelText, getByRole, getAllByText } = mount({ onTaskClick: vi.fn(), onTaskUpdate: vi.fn() });
    expect(container.querySelectorAll('input[type="checkbox"]').length).toBe(3); // select-all + one per task
    expect(queryByLabelText('Delete Alpha')).not.toBeNull();
    expect(queryByLabelText('Edit Alpha')).not.toBeNull();
    act(() => { getAllByText('Alpha')[0].dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
    const items = Array.from(getByRole('menu', { name: 'Row menu' }).querySelectorAll('[role="menuitem"]')).map(b => b.textContent?.trim());
    expect(items).toContain('Edit Task');
    expect(items).toContain('Delete Task');
  });
});
