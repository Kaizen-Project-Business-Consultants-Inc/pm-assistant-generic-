import React, { useState, useRef, useEffect } from 'react';
import { Download, ChevronDown } from 'lucide-react';
import { exportTasksCSV } from '../../../utils/exportUtils';
import { downloadTasksExcel, basicValue, BASIC_COLUMNS } from '../../../utils/exportExcel';
import { useResourceNameMap } from '../shared/hooks/useResourceNameMap';
import { TIMELINE_STRIP_ID } from './GanttTimelineStrip';

interface GanttExportDropdownProps {
  ganttContainerId: string;
  scheduleName: string;
  tasks: any[];
  /** the Timeline strip is on — offer it as an image */
  timelineShown?: boolean;
}

/** Show the whole chart (no 70vh limit, nothing scrolled away) while `capture` takes its picture; always put it back */
async function withExpanded<T>(el: HTMLElement, capture: () => Promise<T>): Promise<T> {
  const { maxHeight, overflow } = el.style;
  el.style.maxHeight = 'none';
  el.style.overflow = 'visible';
  try {
    return await capture();
  } finally {
    el.style.maxHeight = maxHeight;
    el.style.overflow = overflow;
  }
}

/** html-to-image shrinks a picture whose side passes 16,384 px, blurring all of it. Lower the
 *  sharpness ourselves for a very tall or wide plan, so the limit is a known number. */
const MAX_PICTURE_SIDE = 16_000;
const sharpRatio = (el: HTMLElement, wanted: number) =>
  Math.min(wanted, MAX_PICTURE_SIDE / Math.max(el.scrollWidth, el.scrollHeight, 1));

export const GanttExportDropdown = React.memo(function GanttExportDropdown({ ganttContainerId, scheduleName, tasks, timelineShown }: GanttExportDropdownProps) {
  const resourceNames = useResourceNameMap();
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handlePrint = () => {
    setOpen(false);
    const el = document.getElementById(ganttContainerId);
    if (el) { el.style.maxHeight = 'none'; el.style.overflow = 'visible'; }
    window.print();
    if (el) { el.style.maxHeight = '70vh'; el.style.overflow = 'hidden'; }
  };

  const handlePdfExport = async () => {
    setExporting('pdf');
    setOpen(false);
    try {
      const el = document.getElementById(ganttContainerId);
      if (!el) return;
      // The picture is taken by the browser itself (html-to-image), the same way as the PNG
      // export, then laid on A3 pages. html2pdf's own capture (html2canvas) drew the text lower
      // than the browser does, so the bottom of every clipped label (task names, week labels,
      // names on bars) was cut off (found 2026-12-13).
      const [{ toCanvas }, { default: html2pdf }] = await Promise.all([import('html-to-image'), import('html2pdf.js')]);
      const canvas = await withExpanded(el, () => toCanvas(el, { pixelRatio: sharpRatio(el, 1.5), backgroundColor: '#ffffff' }));
      const opts: any = {
        margin: [5, 5, 5, 5],
        filename: `${scheduleName}-gantt.pdf`,
        image: { type: 'jpeg', quality: 0.95 },
        jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' },
        // a picture has no links; left on, html2pdf would stamp the links of an earlier PDF export onto this one
        enableLinks: false,
      };
      await html2pdf().set(opts).from(canvas).save();
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setExporting(null);
    }
  };

  const handlePngExport = async () => {
    setExporting('png');
    setOpen(false);
    try {
      const el = document.getElementById(ganttContainerId);
      if (!el) return;
      const { toPng } = await import('html-to-image');
      const dataUrl = await withExpanded(el, () => toPng(el, { quality: 1, pixelRatio: sharpRatio(el, 2), backgroundColor: '#ffffff' }));

      // Trigger download
      const link = document.createElement('a');
      link.download = `${scheduleName}-gantt.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('PNG export failed:', err);
    } finally {
      setExporting(null);
    }
  };

  const handleTimelinePng = async () => {
    setExporting('timeline');
    setOpen(false);
    try {
      const el = document.getElementById(TIMELINE_STRIP_ID);
      if (!el) return;
      const { toPng } = await import('html-to-image');
      const dark = document.documentElement.classList.contains('dark');
      const dataUrl = await toPng(el, { pixelRatio: 2, backgroundColor: dark ? '#1f2937' : '#ffffff' });
      const link = document.createElement('a');
      link.download = `${scheduleName}-timeline.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Timeline image export failed:', err);
    } finally {
      setExporting(null);
    }
  };

  const handleCsvExport = () => {
    setOpen(false);
    exportTasksCSV(tasks, scheduleName, resourceNames);
  };

  const handleExcelExport = async () => {
    setOpen(false);
    setExporting('excel');
    try {
      await downloadTasksExcel({ tasks, columns: BASIC_COLUMNS, value: basicValue(resourceNames), canSeePay: false }, scheduleName);
    } finally {
      setExporting(null);
    }
  };

  const btnClass = 'w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors';

  return (
    <div className="relative print:hidden" ref={dropdownRef}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        title="Export Gantt chart"
      >
        <Download className="w-3.5 h-3.5" />
        Export
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
        {exporting && <span className="ml-1 w-3 h-3 border-2 border-gray-300 border-t-primary-600 rounded-full animate-spin" />}
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1">
          <button onClick={handlePdfExport} className={btnClass} disabled={!!exporting}>
            PDF (A3 Landscape)
          </button>
          <button onClick={handlePngExport} className={btnClass} disabled={!!exporting}>
            PNG Image
          </button>
          {timelineShown && (
            <button onClick={handleTimelinePng} className={btnClass} disabled={!!exporting}>
              Timeline as image
            </button>
          )}
          <button onClick={handlePrint} className={btnClass}>
            Print
          </button>
          <div className="border-t border-gray-100 dark:border-gray-700 my-0.5" />
          <button onClick={handleCsvExport} className={btnClass}>
            CSV (Task Data)
          </button>
          <button onClick={handleExcelExport} className={btnClass}>
            Excel (.xlsx)
          </button>
        </div>
      )}
    </div>
  );
});
