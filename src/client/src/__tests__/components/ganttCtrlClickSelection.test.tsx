// @vitest-environment happy-dom
/**
 * Gantt task list, Ctrl+click and Shift+click (rule agreed with the user 2026-12-13):
 * a row the user highlighted themself (a click, or the keyboard) joins the selection, as in a file
 * list or a spreadsheet. A row the app highlighted by itself does not: when the focus comes back to
 * the list on its own (a dialog or the History panel closing) the first row is highlighted for the
 * keyboard, and Ctrl+click on two other rows used to give "3 selected".
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { useState } from 'react';
import { render, cleanup, act, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('../../services/api', () => ({ apiService: new Proxy({}, { get: () => vi.fn(async () => ({})) }) }));

import { GanttChart, type GanttTask } from '../../components/schedule/GanttChart';

const TASKS: GanttTask[] = [
  { id: 'a', name: 'Alpha', status: 'pending', startDate: '2026-03-02', endDate: '2026-03-06', sortOrder: 10 },
  { id: 'b', name: 'Bravo', status: 'pending', startDate: '2026-03-09', endDate: '2026-03-13', sortOrder: 20 },
  { id: 'c', name: 'Charlie', status: 'pending', startDate: '2026-03-16', endDate: '2026-03-20', sortOrder: 30 },
  { id: 'd', name: 'Delta', status: 'pending', startDate: '2026-03-23', endDate: '2026-03-27', sortOrder: 40 },
];

/** The Gantt with the page's part: the highlighted row is whatever the Gantt last asked for */
function Page() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <QueryClientProvider client={new QueryClient()}>
      <GanttChart tasks={TASKS} scheduleName="Plan" scheduleId="s-ctrl-click" activeTaskId={active}
        onTaskSelect={t => setActive(t.id)} onTaskClick={vi.fn()} onTaskUpdate={vi.fn()} onBulkUpdate={vi.fn(async () => {})} />
    </QueryClientProvider>
  );
}
function mount() {
  const utils = render(<Page />);
  const grid = utils.container.querySelector('[role="treegrid"]') as HTMLElement;
  const row = (id: string) => document.getElementById(`gantt-grid-cell-${id}-name`)!.closest('[role="row"]') as HTMLElement;
  // a real click: the press comes first (it is what starts work in the list by mouse), then the click
  const click = (id: string, mods: MouseEventInit = {}) => { const el = row(id).querySelector(':scope > div')!; fireEvent.mouseDown(el, mods); fireEvent.click(el, mods); };
  const ticked = () => TASKS.filter(t => (row(t.id).querySelector('input[type="checkbox"]') as HTMLInputElement).checked).map(t => t.id);
  const key = (k: string, opts: KeyboardEventInit = {}) => act(() => { grid.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...opts })); });
  return { ...utils, grid, click, ticked, key };
}

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); localStorage.clear(); document.body.innerHTML = ''; });

describe('Gantt: which highlighted row Ctrl+click and Shift+click pull into the selection', () => {
  it('a row the user clicked joins: click one row, Ctrl+click another, both are selected', () => {
    const { click, ticked } = mount();
    click('b');
    click('d', { ctrlKey: true });
    expect(ticked()).toEqual(['b', 'd']);
  });

  it('a row the app highlighted itself does not join: focus returns to the list, Ctrl+click two rows, only those two', () => {
    const { grid, click, ticked, key, getByText } = mount();
    act(() => { grid.focus(); }); // the focus lands on the list by itself: the first row is highlighted
    key('Control');               // holding Ctrl is not working with that row
    click('c', { ctrlKey: true });
    click('d', { ctrlKey: true });
    expect(ticked()).toEqual(['c', 'd']);
    expect(getByText('2 selected')).toBeTruthy();
  });

  it('the same for Shift+click: the row the app highlighted is not added', () => {
    const { grid, click, ticked, key } = mount();
    act(() => { grid.focus(); });
    key('Shift');
    click('c', { shiftKey: true });
    expect(ticked()).toEqual(['c']);
  });

  it('once the user works with that row on the keyboard it is theirs: arrow down and back up, then Ctrl+click adds it', () => {
    const { grid, click, ticked, key } = mount();
    act(() => { grid.focus(); });
    key('ArrowDown');
    key('ArrowUp');
    click('d', { ctrlKey: true });
    expect(ticked()).toEqual(['a', 'd']);
  });

  it('or clicks it: a plain click on the row the app highlighted, then Ctrl+click adds it', () => {
    const { grid, click, ticked } = mount();
    act(() => { grid.focus(); });
    click('a');
    click('c', { ctrlKey: true });
    expect(ticked()).toEqual(['a', 'c']);
  });

  it('Escape is not working with that row: focus returns, Escape, Ctrl+click two rows, only those two', () => {
    const { grid, click, ticked, key } = mount();
    act(() => { grid.focus(); });
    key('Escape');
    click('c', { ctrlKey: true });
    click('d', { ctrlKey: true });
    expect(ticked()).toEqual(['c', 'd']);
  });

  it('after Clear, Shift+click does not range from the last row ticked before', () => {
    const { grid, click, ticked, getByText } = mount();
    click('b', { ctrlKey: true });
    click('d', { ctrlKey: true });
    fireEvent.click(getByText('Clear'));
    expect(ticked()).toEqual([]);
    act(() => { grid.blur(); grid.focus(); });
    click('a', { shiftKey: true });
    expect(ticked()).toEqual(['a']);
  });

  it('a highlighted row the search has hidden does not join', () => {
    const { click, ticked, container } = mount();
    click('a');
    const search = container.querySelector('input[placeholder^="Search tasks"]') as HTMLInputElement;
    fireEvent.change(search, { target: { value: 'l' } }); // Alpha, Charlie, Delta stay; then narrow to hide Alpha
    fireEvent.change(search, { target: { value: 'lt' } }); // only Delta
    click('d', { ctrlKey: true });
    fireEvent.change(search, { target: { value: '' } });
    expect(ticked()).toEqual(['d']);
  });
});
