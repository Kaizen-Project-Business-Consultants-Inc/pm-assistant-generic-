// @vitest-environment happy-dom
/**
 * utils/exportPicture.ts: the picture for a PNG / PDF export (Gantt, Earned Value dashboard).
 * While it is taken the element has no scrollbars (class taking-picture) and, when asked, no height
 * limit; afterwards it is as it was, also when the picture fails. The PDF is that picture laid on A3
 * pages: never html2pdf's own capture (it cut off the bottom of clipped labels).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => {
  const chain: any = {};
  chain.set = vi.fn(() => chain);
  chain.from = vi.fn(() => chain);
  chain.save = vi.fn(async () => {});
  return { chain, toCanvas: vi.fn(), canvas: { fake: 'canvas' } };
});
vi.mock('html-to-image', () => ({ toCanvas: mocks.toCanvas }));
vi.mock('html2pdf.js', () => ({ default: () => mocks.chain }));

import { takingPicture, sharpRatio, elementToPdf } from '../../utils/exportPicture';
import { useThemeStore } from '../../stores/themeStore';

/** The app's theme: its setting and the class on <html> */
const goDark = (dark: boolean) => { useThemeStore.setState({ isDark: dark }); document.documentElement.classList.toggle('dark', dark); };

const makeEl = (width = 1600) => {
  const el = document.createElement('div');
  Object.defineProperty(el, 'scrollWidth', { value: width, configurable: true });
  el.style.maxHeight = '70vh';
  el.style.overflow = 'hidden';
  document.body.appendChild(el);
  return el;
};
beforeEach(() => { vi.clearAllMocks(); document.body.innerHTML = ''; });

describe('takingPicture', () => {
  it('hides scrollbars while the picture is taken and leaves the size alone unless asked', async () => {
    const el = makeEl();
    const seen = await takingPicture(el, async () => `${el.className}|${el.style.maxHeight}|${el.style.overflow}`);
    expect(seen).toBe('taking-picture|70vh|hidden');
    expect(el.className).toBe('');
  });

  it('with expand, shows the whole element, then puts it back', async () => {
    const el = makeEl();
    const seen = await takingPicture(el, async () => `${el.style.maxHeight}|${el.style.overflow}`, true);
    expect(seen).toBe('none|visible');
    expect(`${el.style.maxHeight}|${el.style.overflow}`).toBe('70vh|hidden');
  });

  it('takes the picture in the light look on a dark screen, then goes back to dark', async () => {
    goDark(true);
    const el = makeEl();
    const seen = await takingPicture(el, async () => document.documentElement.classList.contains('dark'));
    expect(seen).toBe(false);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    goDark(false);
    await takingPicture(el, async () => {});
    expect(document.documentElement.classList.contains('dark')).toBe(false); // a light screen stays light
  });

  it('goes back to the theme as it is now, if the user switched it while the picture was being made', async () => {
    goDark(true);
    const el = makeEl();
    await takingPicture(el, async () => { useThemeStore.setState({ isDark: false }); });
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('switches colour fades off for the whole page while the picture is taken', async () => {
    const el = makeEl();
    const seen = await takingPicture(el, async () => document.documentElement.classList.contains('taking-picture-page'));
    expect(seen).toBe(true);
    await new Promise<void>(done => { requestAnimationFrame(() => done()); });
    expect(document.documentElement.classList.contains('taking-picture-page')).toBe(false);
  });

  it('gives the picture library a style sheet of its own, first in the page, and takes it away after', async () => {
    const el = makeEl();
    const before = document.head.querySelectorAll('style').length;
    const seen = await takingPicture(el, async () => document.head.firstElementChild?.tagName);
    expect(seen).toBe('STYLE');
    expect(document.head.querySelectorAll('style').length).toBe(before);
  });

  it('puts everything back when the picture fails', async () => {
    goDark(true);
    const el = makeEl();
    await expect(takingPicture(el, async () => { throw new Error('no picture'); }, true)).rejects.toThrow('no picture');
    expect(el.className).toBe('');
    expect(`${el.style.maxHeight}|${el.style.overflow}`).toBe('70vh|hidden');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.head.querySelector('style')).toBeNull();
    goDark(false);
  });
});

describe('sharpRatio', () => {
  it('keeps the wanted sharpness for an ordinary element and lowers it for a very long one', () => {
    const el = makeEl();
    expect(sharpRatio(el, 1.5)).toBe(1.5);
    Object.defineProperty(el, 'scrollHeight', { value: 32_000 });
    expect(sharpRatio(el, 1.5)).toBe(0.5);
  });
});

describe('elementToPdf', () => {
  it('hands html2pdf the picture, not the element, with links off, on A3 landscape', async () => {
    mocks.toCanvas.mockResolvedValue(mocks.canvas);
    const el = makeEl();
    await elementToPdf(el, { filename: 'Report.pdf', margin: 10 });
    // white behind, and no outer margin on the copy (a margin cut off the bottom of the picture)
    expect(mocks.toCanvas).toHaveBeenCalledWith(el, { pixelRatio: 1.5, backgroundColor: '#ffffff', style: { margin: '0' } });
    const opts = mocks.chain.set.mock.calls[0][0];
    expect(opts).toMatchObject({ filename: 'Report.pdf', margin: [10, 10, 10, 10], enableLinks: false, jsPDF: { format: 'a3', orientation: 'landscape' } });
    expect(opts.html2canvas).toBeUndefined();
    expect(mocks.chain.from).toHaveBeenCalledWith(mocks.canvas);
    expect(mocks.chain.save).toHaveBeenCalledTimes(1);
    expect(el.style.maxHeight).toBe('70vh'); // not expanded unless asked
  });

  it('a narrow window gets a sharper picture, so the page does not print blurred (up to 4×)', async () => {
    mocks.toCanvas.mockResolvedValue(mocks.canvas);
    await elementToPdf(makeEl(1200), { filename: 'x.pdf', margin: 5 });
    expect(mocks.toCanvas.mock.calls[0][1].pixelRatio).toBe(2);
    await elementToPdf(makeEl(360), { filename: 'x.pdf', margin: 5 });
    expect(mocks.toCanvas.mock.calls[1][1].pixelRatio).toBe(4);
  });

});
