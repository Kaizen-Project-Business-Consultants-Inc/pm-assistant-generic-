import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { useMenuKeyboard } from './shared/hooks/useMenuKeyboard';
import type { ColumnMenuAction, ColumnMenuLine } from './columnMenu';

/**
 * The column heading's menu, shared by the Table and the Gantt grid: a small always-visible ▾ button
 * on each heading, and the menu it opens (also opened by right-click or the context-menu key on the
 * heading). The headings decide which lines a column gets (columnMenu.ts) and do the acting.
 */

/** Which heading's menu is open, and the heading it hangs from */
interface OpenHeadingMenu { key: string; anchor: HTMLElement }

export function useHeadingMenu() {
  const [open, setOpen] = useState<OpenHeadingMenu | null>(null);
  const close = useCallback(() => setOpen(null), []);
  /** Open (or, on the same heading, close) the menu hanging from `cell` */
  const toggle = useCallback((key: string, cell: HTMLElement) => {
    setOpen(cur => (cur?.key === key ? null : { key, anchor: cell }));
  }, []);
  return { open, toggle, close };
}

/** The ▾ button on a heading */
export function ColumnMenuButton({ label, expanded, onOpen }: { label: string; expanded: boolean; onOpen: (cell: HTMLElement) => void }) {
  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={expanded}
      aria-label={`${label} column menu`}
      title={`${label} column menu`}
      onClick={(e) => { e.stopPropagation(); const cell = e.currentTarget.closest<HTMLElement>('th, [role="columnheader"]'); if (cell) onOpen(cell); }}
      className="shrink-0 rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-primary-600 hover:border-primary-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
    >
      <ChevronDown className="w-3 h-3" aria-hidden="true" />
    </button>
  );
}

/** What a heading does when it is right-clicked or gets the context-menu key: open its own menu, not the browser's */
export function headingContextMenu(e: React.MouseEvent<HTMLElement>, key: string, toggle: (key: string, cell: HTMLElement) => void) {
  e.preventDefault();
  toggle(key, e.currentTarget);
}

interface ColumnHeadingMenuProps {
  label: string;
  lines: ColumnMenuLine[];
  anchor: HTMLElement;
  onChoose: (action: ColumnMenuAction) => void;
  onClose: () => void;
}

export function ColumnHeadingMenu({ label, lines, anchor, onChoose, onClose }: ColumnHeadingMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const onKeyDown = useMenuKeyboard(menuRef, onClose);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 });

  // Under the heading, kept on the screen (a menu is portalled out so a scrolling grid can't clip it);
  // it follows its heading when the grid scrolls or the window is resized, and closes if the heading is gone
  const place = useCallback(() => {
    if (!anchor.isConnected) { onClose(); return; }
    const a = anchor.getBoundingClientRect();
    const w = menuRef.current?.offsetWidth ?? 220;
    setPos({ left: Math.max(4, Math.min(a.left, window.innerWidth - w - 4)), top: a.bottom + 2 });
  }, [anchor, onClose]);
  useLayoutEffect(place, [place]);

  useEffect(() => {
    const away = (e: Event) => { if (!menuRef.current?.contains(e.target as Node) && !anchor.contains(e.target as Node)) onClose(); };
    document.addEventListener('mousedown', away);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      document.removeEventListener('mousedown', away);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchor, onClose, place]);

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={`${label} column`}
      tabIndex={-1}
      onKeyDown={(e) => { onKeyDown(e); if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}
      className="fixed z-50 min-w-[210px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl py-1 normal-case tracking-normal font-normal"
      style={{ left: pos.left, top: pos.top }}
      onClick={(e) => e.stopPropagation()}
    >
      {lines.map(line => (
        <React.Fragment key={line.action}>
          {line.dividerBefore && <div role="separator" className="my-1 border-t border-gray-200 dark:border-gray-700" />}
          <button
            type="button"
            role="menuitem"
            className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between gap-3 hover:bg-gray-100 dark:hover:bg-gray-700 focus:bg-gray-100 dark:focus:bg-gray-700 focus:outline-none ${line.current ? 'text-primary-700 dark:text-primary-300 font-medium' : 'text-gray-700 dark:text-gray-200'}`}
            onClick={() => { onChoose(line.action); onClose(); }}
          >
            {line.label}
            {line.current && <><span className="sr-only">, in use</span><span aria-hidden="true" className="text-xs text-gray-500 dark:text-gray-400">now</span></>}
          </button>
        </React.Fragment>
      ))}
    </div>,
    document.body,
  );
}
