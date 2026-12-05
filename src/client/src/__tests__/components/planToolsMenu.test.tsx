import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { PlanToolsMenu, planToolItems, type PlanToolItem } from '../../components/schedule/PlanToolsMenu';

/** The toolbar's "Plan tools" menu (2026-12-05): role=menu, keyboard, switches, folds to "More" when narrow. */
afterEach(cleanup);

const items = (spy = vi.fn()): PlanToolItem[] => [
  { key: 'calendar', label: 'Working calendar', onSelect: () => spy('calendar') },
  { key: 'history', label: 'History', onSelect: () => spy('history') },
  { key: 'overbooked', label: 'Overbooked people', pressed: false, onSelect: () => spy('overbooked') },
];

describe('PlanToolsMenu', () => {
  it('shows nothing when there are no items', () => {
    const { container } = render(<PlanToolsMenu items={[]} narrow={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('is called Plan tools, or More tools when the toolbar is narrow', () => {
    render(<PlanToolsMenu items={items()} narrow={false} />);
    expect(screen.getByRole('button', { name: /Plan tools/ })).toHaveAttribute('aria-expanded', 'false');
    cleanup();
    render(<PlanToolsMenu items={items()} narrow />);
    expect(screen.getByRole('button', { name: 'More tools' })).toBeInTheDocument();
  });

  it('opens a menu of items, runs the chosen one and closes', () => {
    const spy = vi.fn();
    render(<PlanToolsMenu items={items(spy)} narrow={false} />);
    fireEvent.click(screen.getByRole('button', { name: /Plan tools/ }));
    expect(screen.getByRole('menu', { name: 'Plan tools' })).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem').map(i => i.textContent)).toEqual([expect.stringContaining('Working calendar'), expect.stringContaining('History')]);
    expect(screen.getByRole('menuitemcheckbox', { name: /Overbooked people/ })).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(screen.getByRole('menuitem', { name: /History/ }));
    expect(spy).toHaveBeenCalledWith('history');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('keyboard: the first item is focused, arrows and End move, Escape closes and the focus returns to the button', () => {
    render(<PlanToolsMenu items={items()} narrow={false} />);
    const trigger = screen.getByRole('button', { name: /Plan tools/ });
    trigger.focus();
    fireEvent.click(trigger);
    const [first, second] = screen.getAllByRole('menuitem');
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: 'ArrowDown' });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: 'End' });
    expect(screen.getByRole('menuitemcheckbox')).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menuitemcheckbox'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger).toHaveFocus();
  });
});

describe('PlanToolsMenu: keyboard and names', () => {
  it('Tab closes the menu; Home and ArrowUp wrap around the list', () => {
    render(<PlanToolsMenu items={items()} narrow={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Plan tools' }));
    const [first] = screen.getAllByRole('menuitem');
    fireEvent.keyDown(first, { key: 'ArrowUp' });
    expect(screen.getByRole('menuitemcheckbox')).toHaveFocus(); // up from the first wraps to the last
    fireEvent.keyDown(screen.getByRole('menuitemcheckbox'), { key: 'Home' });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: 'Tab' });
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('after Escape the focus is on the button even if the focus was somewhere else when it opened', () => {
    render(<div><button>other</button><PlanToolsMenu items={items()} narrow={false} /></div>);
    screen.getByRole('button', { name: 'other' }).focus();
    fireEvent.click(screen.getByRole('button', { name: 'Plan tools' }));
    fireEvent.keyDown(screen.getAllByRole('menuitem')[0], { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Plan tools' })).toHaveFocus();
  });

  it('a hint is not part of the item name; a switch says whether it is on', () => {
    render(<PlanToolsMenu items={[{ key: 'h', label: 'History', hint: 'See and undo', onSelect: () => {} }, { key: 'o', label: 'Overbooked people', hint: 'Marks tasks over 100%', pressed: true, onSelect: () => {} }]} narrow={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Plan tools' }));
    expect(screen.getByRole('menuitem', { name: 'History' })).toBeInTheDocument();
    expect(screen.getByRole('menuitemcheckbox', { name: 'Overbooked people' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('Working calendar keeps its explanation, guide link and open state', () => {
  const none = () => {};
  const open = (calendarOpen: boolean) => {
    render(<PlanToolsMenu items={planToolItems({ canEdit: false, calendarOpen, onCalendar: none, onHistory: none, onReschedule: none })} narrow={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Plan tools' }));
  };
  it('describes it in Microsoft Project terms and links to the guide', () => {
    open(false);
    const item = screen.getByRole('menuitem', { name: 'Working calendar' });
    expect(item).toHaveAccessibleDescription(expect.stringContaining('Change Working Time in Microsoft Project'));
    expect(screen.getByRole('menuitem', { name: 'About the working calendar' })).toHaveAttribute('href', expect.stringContaining('#working-calendar-and-company-holidays'));
  });
  it('is marked current while its panel is open, and only then', () => {
    open(true);
    expect(screen.getByRole('menuitem', { name: 'Working calendar' })).toHaveAttribute('aria-current', 'true');
    cleanup();
    open(false);
    expect(screen.getByRole('menuitem', { name: 'Working calendar' })).not.toHaveAttribute('aria-current');
  });
});

describe('planToolItems: who gets what', () => {
  const none = () => {};
  it('someone who can only look gets Working calendar and History, not AI Reschedule', () => {
    expect(planToolItems({ canEdit: false, onCalendar: none, onHistory: none, onReschedule: none }).map(i => i.label)).toEqual(['Working calendar', 'About the working calendar', 'History']);
  });
  it('someone who can change the plan also gets AI Reschedule', () => {
    expect(planToolItems({ canEdit: true, onCalendar: none, onHistory: none, onReschedule: none }).map(i => i.label)).toEqual(['Working calendar', 'About the working calendar', 'History', 'AI Reschedule']);
  });
});
