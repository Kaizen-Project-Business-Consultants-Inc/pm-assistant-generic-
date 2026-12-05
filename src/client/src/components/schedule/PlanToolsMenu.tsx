import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { CalendarRange, ChevronDown, History, Sparkles } from 'lucide-react';
import { useMenuKeyboard } from './shared/hooks/useMenuKeyboard';
import { ROUTES } from '../../routes';

/**
 * One line in the schedule toolbar's "Plan tools" menu (Table, Kanban, Gantt: one shared set).
 * `pressed` makes it a switch (Overbooked people, Timeline); `current` marks the one whose panel is open
 * (Working calendar); `href` makes it a link (the guide); a plain item just opens something.
 */
export interface PlanToolItem {
  key: string;
  label: string;
  /** Small grey words after the label (how many, or what it does): not part of the item's name, shown as its description */
  hint?: string;
  /** One line under the label that explains it (Working calendar: what it is in Microsoft Project terms) */
  description?: string;
  onSelect?: () => void;
  /** A link to the guide: the item opens it in the same way a link would */
  href?: string;
  pressed?: boolean;
  /** The panel this item opens is open now */
  current?: boolean;
  icon?: ReactNode;
}

/** What the old Working calendar button's (i) said (U64): it stays, now as the menu item's description and a guide link */
const WORKING_CALENDAR_WORDS = 'Your project calendar, like Change Working Time in Microsoft Project. Set working days, company holidays and this project\'s days off; task dates skip them.';

/**
 * The items every schedule view's Plan tools menu starts with. Working calendar (with its explanation and a link to
 * the guide) and History are for everyone (History is a read-only record; its Undo is for editors only); AI Reschedule
 * changes the plan, so it is left out (hidden, not greyed) for anyone who cannot change it.
 */
export function planToolItems(o: { canEdit: boolean; calendarOpen?: boolean; onCalendar: () => void; onHistory: () => void; onReschedule: () => void }): PlanToolItem[] {
  return [
    { key: 'calendar', label: 'Working calendar', description: WORKING_CALENDAR_WORDS, current: !!o.calendarOpen, onSelect: o.onCalendar, icon: <CalendarRange className="w-3.5 h-3.5" /> },
    { key: 'calendar-guide', label: 'About the working calendar', href: `${ROUTES.helpFull}#working-calendar-and-company-holidays` },
    { key: 'history', label: 'History', hint: 'See and undo', onSelect: o.onHistory, icon: <History className="w-3.5 h-3.5" /> },
    ...(o.canEdit ? [{ key: 'ai-reschedule', label: 'AI Reschedule', onSelect: o.onReschedule, icon: <Sparkles className="w-3.5 h-3.5" /> }] : []),
  ];
}

/** Below this toolbar width the extra controls fold into the one menu, called "More tools" (mock 2026-12-05) */
const NARROW_TOOLBAR_PX = 760;

/**
 * True while the toolbar's available width is under NARROW_TOOLBAR_PX (watched, so it follows the side panels opening).
 * `ofParent`: measure the element's parent (the full-width row the toolbar sits in) — the Table / Kanban toolbar is
 * only as wide as its own buttons, so measuring it would say "narrow" on any screen.
 */
export function useNarrowToolbar(ref: RefObject<HTMLElement>, ofParent = false): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ofParent ? ref.current?.parentElement : ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries?: ResizeObserverEntry[]) => {
      const width = entries?.[0]?.contentRect.width ?? NARROW_TOOLBAR_PX;
      setNarrow(width > 0 && width < NARROW_TOOLBAR_PX);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, ofParent]);
  return narrow;
}

const ITEM_CLASS = 'w-full flex items-center gap-2 px-3 py-1.5 text-left text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus-visible:bg-gray-100 dark:focus-visible:bg-gray-700';

function PlanToolsItem({ item, onClose, onKeyDown }: { item: PlanToolItem; onClose: () => void; onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void }) {
  const descId = useId();
  const words = item.description ?? item.hint;
  const body = (
    <>
      {item.icon && <span aria-hidden="true" className="w-3.5 h-3.5 shrink-0 self-start mt-0.5">{item.icon}</span>}
      <span className="flex-1 min-w-0">
        <span className="block whitespace-nowrap">{item.label}</span>
        {item.description && <span id={descId} aria-hidden="true" className="block text-xs text-gray-500 dark:text-gray-400 max-w-[260px] whitespace-normal">{item.description}</span>}
      </span>
      {item.pressed !== undefined && (
        <span aria-hidden="true" className={`text-xs font-semibold ${item.pressed ? 'text-primary-700 dark:text-primary-300' : 'text-gray-500 dark:text-gray-400'}`}>{item.pressed ? 'On' : 'Off'}</span>
      )}
      {item.hint && <span aria-hidden="true" className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{item.hint}</span>}
    </>
  );
  if (item.href) {
    return <a role="menuitem" href={item.href} onKeyDown={onKeyDown} onClick={onClose} className={ITEM_CLASS}>{body}</a>;
  }
  return (
    <button
      type="button"
      role={item.pressed === undefined ? 'menuitem' : 'menuitemcheckbox'}
      aria-checked={item.pressed === undefined ? undefined : item.pressed}
      aria-current={item.current ? 'true' : undefined}
      aria-describedby={item.description ? descId : undefined}
      title={item.description ? undefined : words}
      onKeyDown={onKeyDown}
      onClick={() => { onClose(); item.onSelect?.(); }}
      className={ITEM_CLASS}
    >
      {body}
    </button>
  );
}

function OpenPlanTools({ items, onClose, trigger }: { items: PlanToolItem[]; onClose: () => void; trigger: RefObject<HTMLButtonElement> }) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onKeyDown = useMenuKeyboard(menuRef, onClose, trigger);
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !trigger.current?.contains(t)) onClose();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [trigger, onClose]);
  return (
    <div
      ref={menuRef}
      role="menu"
      tabIndex={-1}
      aria-label="Plan tools"
      onKeyDown={e => {
        if (e.key === 'Escape') { e.stopPropagation(); onClose(); trigger.current?.focus(); }
      }}
      className="absolute right-0 top-full mt-1 z-30 min-w-[220px] py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg"
    >
      {items.map(item => <PlanToolsItem key={item.key} item={item} onClose={onClose} onKeyDown={onKeyDown} />)}
    </div>
  );
}

/**
 * The toolbar's "Plan tools" menu (named "More tools" when the toolbar is narrow): the things you do now and then
 * (Working calendar, History, AI Reschedule, Overbooked people ...) so the row keeps only what is used all
 * day. role="menu", Arrow / Home / End move, Escape closes and puts the focus back on the button. Nothing
 * is shown when there are no items (a role that can use none of them gets no button). `triggerRef` lets the
 * toolbar put the focus back here when a button it replaces goes away (Overbooked people switched off).
 */
export function PlanToolsMenu({ items, narrow, triggerRef }: { items: PlanToolItem[]; narrow: boolean; triggerRef?: RefObject<HTMLButtonElement> }) {
  const [open, setOpen] = useState(false);
  const ownRef = useRef<HTMLButtonElement>(null);
  const trigger = triggerRef ?? ownRef;
  if (items.length === 0) return null;
  return (
    <div className="relative print:hidden">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
          open
            ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-primary-300 dark:border-primary-700'
            : 'text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
        }`}
      >
        {narrow ? 'More tools' : 'Plan tools'}
        <ChevronDown className="w-3 h-3" aria-hidden="true" />
      </button>
      {open && <OpenPlanTools items={items} onClose={() => setOpen(false)} trigger={trigger} />}
    </div>
  );
}
