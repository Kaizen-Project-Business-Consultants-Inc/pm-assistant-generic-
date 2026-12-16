/**
 * Pictures of a part of the page, for the PNG and PDF exports (Gantt, Earned Value dashboard).
 * The picture is taken by the browser itself (html-to-image) and, for a PDF, laid on pages by
 * html2pdf. html2pdf's own capture (html2canvas) draws text lower than the browser does, so the
 * bottom of every clipped label was cut off (Gantt 2026-12-13, Earned Value dashboard 2026-12-15).
 */

import { useThemeStore } from '../stores/themeStore';

/** html-to-image shrinks a picture whose side passes 16,384 px, blurring all of it. Lower the
 *  sharpness ourselves for a very tall or wide element, so the limit is a known number. */
const MAX_PICTURE_SIDE = 16_000;
export const sharpRatio = (el: HTMLElement, wanted: number) =>
  Math.min(wanted, MAX_PICTURE_SIDE / Math.max(el.scrollWidth, el.scrollHeight, 1));

/** What every picture is taken with: white behind anything see-through, and no outer margin on the
 *  copy (a margin, e.g. from the parent's spacing, pushes the copy down and cuts off its bottom). */
export const PICTURE_OPTIONS = { backgroundColor: '#ffffff', style: { margin: '0' } };

/**
 * Get the page ready while `capture` takes a picture of `el`, and always put it back:
 * - the light look, whatever the screen is set to (a PDF or picture is sent on and printed);
 * - no scrollbars in the picture (index.css .taking-picture), and no colour fades anywhere on the page
 *   (.taking-picture-page): going light would start a fade on every ancestor with a transition, and the
 *   picture would catch the inherited text colour half way, nearly white on a white page;
 * - a style sheet of our own, first in the page, for html-to-image to put the app font in: it adds the
 *   fonts it fetched to the first style sheet written in the page, and when the page has none (the
 *   Earned Value dashboard) the picture came out in a stand-in font. Ours goes away with its rules (while
 *   it is there the browser may report those data: fonts against the page's font-src rule: harmless);
 * - with `expand`, the whole element (no height limit, nothing scrolled away).
 */
export async function takingPicture<T>(el: HTMLElement, capture: () => Promise<T>, expand = false): Promise<T> {
  const { maxHeight, overflow } = el.style;
  const root = document.documentElement;
  const fontSheet = document.createElement('style');
  document.head.prepend(fontSheet);
  el.classList.add('taking-picture');
  root.classList.add('taking-picture-page');
  root.classList.remove('dark');
  if (expand) {
    el.style.maxHeight = 'none';
    el.style.overflow = 'visible';
  }
  try {
    return await capture();
  } finally {
    fontSheet.remove();
    // back to what the theme is now (the user may have switched it while the picture was being made)
    root.classList.toggle('dark', useThemeStore.getState().isDark);
    // the class goes one frame later, so going back to dark does not fade either
    requestAnimationFrame(() => root.classList.remove('taking-picture-page'));
    el.classList.remove('taking-picture');
    el.style.maxHeight = maxHeight;
    el.style.overflow = overflow;
  }
}

interface PdfOptions {
  filename: string;
  /** page margins in mm */
  margin: number;
  /** show the whole element first (the Gantt's 70vh limit) */
  expand?: boolean;
}

/** An A3 page is 400 mm across: this many pixels keep small text sharp when printed (about 150 dpi) */
const PDF_PICTURE_WIDTH = 2400;
/** ... but a phone-width element is not blown up more than this */
const MAX_PDF_RATIO = 4;

/** Save a picture of `el` as an A3 landscape PDF (a long one runs onto further pages) */
export async function elementToPdf(el: HTMLElement, { filename, margin, expand }: PdfOptions): Promise<void> {
  const [{ toCanvas }, { default: html2pdf }] = await Promise.all([import('html-to-image'), import('html2pdf.js')]);
  // The picture is as wide as the element is on screen, then stretched to the page: on a narrow window
  // 1.5× would print blurred, so take it sharper there
  const wanted = Math.min(MAX_PDF_RATIO, Math.max(1.5, PDF_PICTURE_WIDTH / Math.max(el.scrollWidth, 1)));
  const canvas = await takingPicture(el, () => toCanvas(el, { ...PICTURE_OPTIONS, pixelRatio: sharpRatio(el, wanted) }), expand);
  const opts: any = {
    margin: [margin, margin, margin, margin],
    filename,
    image: { type: 'jpeg', quality: 0.95 },
    jsPDF: { unit: 'mm', format: 'a3', orientation: 'landscape' },
    // a picture has no links; left on, html2pdf would stamp the links of an earlier PDF export onto this one
    enableLinks: false,
  };
  await html2pdf().set(opts).from(canvas).save();
}
