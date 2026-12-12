// @vitest-environment happy-dom
/**
 * Gantt task list for someone who cannot change the plan (no onTaskUpdate), 2026-12-11, plan approved by the user:
 * Tab onto the list marks the first task's name; arrows move; Enter / F2 on a name opens the task
 * (as their click does); Escape leaves. NEVER: an edit box, reorder, copy / paste, duplicate, indent, delete.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('../../services/api', () => ({ apiService: new Proxy({}, { get: () => vi.fn(async () => ({})) }) }));

import { GanttChart, type GanttTask } from '../../components/schedule/GanttChart';

const TASKS: GanttTask[] = [
  { id: 'a', name: 'Alpha', status: 'pending', startDate: '2026-03-02', endDate: '2026-03-06', sortOrder: 10 },
  { id: 'b', name: 'Bravo', status: 'pending', startDate: '2026-03-09', endDate: '2026-03-13', sortOrder: 20 },
  { id: 'c', name: 'Charlie', status: 'pending', startDate: '2026-03-16', endDate: '2026-03-20', sortOrder: 30 },
];

/** Every way the Gantt can change a plan. A viewer's Gantt gets none of them; the test also hands them
 *  in (minus onTaskUpdate, the switch) to prove the keys do not reach them even if a parent passed them. */
const changers = () => ({
  onTaskReorder: vi.fn(), onDuplicateTasks: vi.fn(), onMoveTasks: vi.fn(async () => {}),
  onBulkUpdate: vi.fn(async () => {}), onBulkDelete: vi.fn(async () => {}), onDeleteTask: vi.fn(),
});

function mount(over: Partial<Parameters<typeof GanttChart>[0]> = {}) {
  const onTaskClick = vi.fn();
  const onTaskSelect = vi.fn();
  const utils = render(
    <QueryClientProvider client={new QueryClient()}>
      <GanttChart tasks={TASKS} scheduleName="Plan" scheduleId="s-viewer-kbd" onTaskClick={onTaskClick} onTaskSelect={onTaskSelect} {...over} />
    </QueryClientProvider>,
  );
  const grid = utils.container.querySelector('[role="treegrid"]') as HTMLElement;
  const focused = () => grid.getAttribute('aria-activedescendant');
  return { ...utils, grid, onTaskClick, onTaskSelect, focused };
}
const key = (target: EventTarget, k: string, opts: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...opts });
  act(() => { target.dispatchEvent(e); });
  return e;
};

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); localStorage.clear(); document.body.innerHTML = ''; });

describe('Gantt, view only: the keyboard moves and opens, and changes nothing', () => {
  it('tabbing onto the list marks the first task name; arrows move; Enter on a name opens that task', () => {
    const { grid, onTaskClick, onTaskSelect, focused, container } = mount();
    act(() => { grid.focus(); });
    expect(focused()).toBe('gantt-grid-cell-a-name');
    expect(key(grid, 'ArrowDown').defaultPrevented).toBe(true);
    expect(focused()).toBe('gantt-grid-cell-b-name');
    expect(onTaskSelect.mock.calls[onTaskSelect.mock.calls.length - 1][0].id).toBe('b'); // the row the arrows are on is the selected one
    expect(document.getElementById('gantt-grid-cell-b-name')!.className).toContain('ring-2'); // the cell is marked
    key(grid, 'Enter');
    expect(onTaskClick).toHaveBeenCalledTimes(1);
    expect(onTaskClick.mock.calls[0][0].id).toBe('b');
    key(grid, 'F2');
    expect(onTaskClick).toHaveBeenCalledTimes(2);
    expect(container.querySelector('[role="treegrid"] input[type="text"]')).toBeNull(); // never an edit box
  });

  it('Enter on any other cell opens nothing and edits nothing', () => {
    const { grid, onTaskClick, focused, container } = mount();
    act(() => { grid.focus(); });
    key(grid, 'ArrowRight');
    expect(focused()).not.toBe('gantt-grid-cell-a-name');
    key(grid, 'Enter');
    expect(onTaskClick).not.toHaveBeenCalled();
    expect(container.querySelector('[role="treegrid"] input[type="text"], [role="treegrid"] select')).toBeNull();
  });

  it('the help read to a screen reader names the keys', () => {
    mount();
    const help = document.getElementById('gantt-grid-keys-help')!.textContent!;
    expect(help).toContain('You can view this plan but not change it.');
    expect(help).toContain("Enter or F2 on a task's name opens the task");
  });

  it('Escape leaves the list, and Tab is never taken', () => {
    const { grid, focused } = mount();
    act(() => { grid.focus(); });
    expect(key(grid, 'Tab').defaultPrevented).toBe(false);
    key(grid, 'Escape');
    expect(focused()).toBeNull();
  });

  it('after a mouse click in the list, Tab still moves on (it is never an indent for them)', () => {
    const { grid, getAllByText } = mount({ ...changers(), activeTaskId: 'b' });
    const cell = getAllByText('Bravo')[0];
    act(() => { cell.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); cell.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(key(document.body, 'Tab').defaultPrevented).toBe(false);
    expect(key(document.body, 'Tab', { shiftKey: true }).defaultPrevented).toBe(false);
    expect(key(grid, 'Tab').defaultPrevented).toBe(false);
  });

  it('with nothing to open (no onTaskClick), Enter on a name does nothing and breaks nothing', () => {
    const { grid, container } = mount({ onTaskClick: undefined });
    act(() => { grid.focus(); });
    key(grid, 'Enter');
    expect(container.querySelector('[role="treegrid"] input[type="text"]')).toBeNull();
  });

  it.each([
    ['Alt+Up (reorder)', 'ArrowUp', { altKey: true }],
    ['Alt+Down (reorder)', 'ArrowDown', { altKey: true }],
    ['Alt+Shift+Right (indent)', 'ArrowRight', { altKey: true, shiftKey: true }],
    ['Alt+Shift+Left (outdent)', 'ArrowLeft', { altKey: true, shiftKey: true }],
    ['Ctrl+C (copy)', 'c', { ctrlKey: true }],
    ['Ctrl+V (paste)', 'v', { ctrlKey: true }],
    ['Ctrl+D (duplicate)', 'd', { ctrlKey: true }],
    ['Cmd+V (paste)', 'v', { metaKey: true }],
    ['Delete', 'Delete', {}],
    ['typing a letter (no listener takes it today: kept so one cannot be added for viewers)', 'x', {}],
  ] as const)('%s changes nothing, even when a parent hands in the change functions', (_name, k, opts) => {
    const fns = changers();
    const { grid, focused, container, queryByText } = mount({ ...fns, activeTaskId: 'b' });
    act(() => { grid.focus(); });
    key(grid, 'ArrowDown');
    const before = focused();
    key(grid, 'c', { ctrlKey: true }); // something on the "clipboard" first, so a paste would have work to do
    const e = key(grid, k, opts);
    for (const fn of Object.values(fns)) expect(fn).not.toHaveBeenCalled();
    expect(queryByText('Delete Task')).toBeNull();        // no delete confirmation either
    expect(container.querySelector('[role="treegrid"] input[type="text"]')).toBeNull();
    expect(queryByText(/^Copied \d+ task/)).toBeNull();
    expect(focused()).toBe(before);                       // the marked cell did not move
    expect(e.defaultPrevented).toBe(false);               // the key is left to the browser
  });
});

describe('Gantt, someone who can change the plan: unchanged', () => {
  it('Enter on a name edits it and does not open the task', () => {
    const { grid, onTaskClick, container } = mount({ onTaskUpdate: vi.fn() });
    act(() => { grid.focus(); });
    key(grid, 'Enter');
    expect(onTaskClick).not.toHaveBeenCalled();
    expect(container.querySelector('[role="treegrid"] input')).not.toBeNull();
  });
});
