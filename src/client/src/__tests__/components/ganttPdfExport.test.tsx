import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * Gantt PDF export (2026-12-13): html2pdf's own capture drew text lower than the browser, so the
 * bottom of task names, week labels and names on bars was cut off in the PDF. The picture is now
 * taken by html-to-image (as the PNG export does) and only laid on pages by html2pdf.
 */
const mocks = vi.hoisted(() => {
  const chain: any = {};
  chain.set = vi.fn(() => chain);
  chain.from = vi.fn(() => chain);
  chain.save = vi.fn(async () => {});
  return { chain, toCanvas: vi.fn(), toPng: vi.fn(), canvas: { fake: 'canvas' } };
});
vi.mock('html-to-image', () => ({ toCanvas: mocks.toCanvas, toPng: mocks.toPng }));
vi.mock('html2pdf.js', () => ({ default: () => mocks.chain }));
vi.mock('../../services/api', () => ({ apiService: { getResources: vi.fn(async () => ({ resources: [] })) } }));

import { GanttExportDropdown } from '../../components/schedule/gantt/GanttExportDropdown';

function setup(item = 'PDF (A3 Landscape)') {
  const el = document.createElement('div');
  el.id = 'gantt-under-test';
  el.style.maxHeight = '70vh';
  el.style.overflow = 'hidden';
  document.body.appendChild(el);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={qc}><GanttExportDropdown ganttContainerId="gantt-under-test" scheduleName="Plan" tasks={[]} /></QueryClientProvider>);
  fireEvent.click(screen.getByRole('button', { name: /export/i }));
  fireEvent.click(screen.getByText(item));
  return el;
}

afterEach(() => { cleanup(); vi.clearAllMocks(); document.body.innerHTML = ''; });

describe('Gantt PDF export', () => {
  it('lays the browser\'s own picture of the chart on A3 pages (no html2canvas capture)', async () => {
    mocks.toCanvas.mockResolvedValue(mocks.canvas);
    const el = setup();
    await waitFor(() => expect(mocks.chain.save).toHaveBeenCalledTimes(1));
    expect(mocks.toCanvas).toHaveBeenCalledWith(el, { pixelRatio: 1.5, backgroundColor: '#ffffff' });
    expect(mocks.chain.from).toHaveBeenCalledWith(mocks.canvas);
    const opts = mocks.chain.set.mock.calls[0][0];
    expect(opts.html2canvas).toBeUndefined();
    // a picture has no links; html2pdf would otherwise stamp an earlier export's links onto it
    expect(opts.enableLinks).toBe(false);
    expect(opts.jsPDF).toEqual({ unit: 'mm', format: 'a3', orientation: 'landscape' });
    expect(opts.filename).toBe('Plan-gantt.pdf');
    // the chart is back to its on-screen size
    await waitFor(() => expect(el.style.maxHeight).toBe('70vh'));
    expect(el.style.overflow).toBe('hidden');
  });

  it('puts the chart back to its on-screen size when the export fails', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.toCanvas.mockRejectedValue(new Error('no picture'));
    const el = setup();
    await waitFor(() => expect(err).toHaveBeenCalled());
    expect(mocks.chain.save).not.toHaveBeenCalled();
    await waitFor(() => expect(el.style.maxHeight).toBe('70vh'));
    expect(el.style.overflow).toBe('hidden');
    err.mockRestore();
  });

  it('a very tall plan is drawn less sharply instead of being shrunk and blurred by the picture library', async () => {
    mocks.toCanvas.mockResolvedValue(mocks.canvas);
    const proto = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, get() { return this.id === 'gantt-under-test' ? 32_000 : 0; } });
    try {
      setup();
      await waitFor(() => expect(mocks.chain.save).toHaveBeenCalledTimes(1));
      expect(mocks.toCanvas.mock.calls[0][1].pixelRatio).toBe(0.5);
    } finally {
      if (proto) Object.defineProperty(HTMLElement.prototype, 'scrollHeight', proto); else delete (HTMLElement.prototype as any).scrollHeight;
    }
  });

  it('the picture (PNG) export also puts the chart back when it fails', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.toPng.mockRejectedValue(new Error('no picture'));
    const el = setup('PNG Image');
    await waitFor(() => expect(err).toHaveBeenCalled());
    expect(el.style.maxHeight).toBe('70vh');
    expect(el.style.overflow).toBe('hidden');
    err.mockRestore();
  });
});
