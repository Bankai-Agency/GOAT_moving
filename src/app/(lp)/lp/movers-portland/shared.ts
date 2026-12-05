/**
 * Small pieces the client parts of /lp/movers-portland share.
 */

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

/** Push one event into the GTM dataLayer (created if GTM has not loaded yet). */
export function pushEvent(data: Record<string, unknown>) {
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push(data);
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * True while a finger or the mouse holds the hours slider. The header reads
 * it and stays put: the page creeps a few pixels under the finger while
 * dragging, and a header that hid and came back on that made the
 * calculator jump.
 */
export const sliderDrag = { active: false };

/** Name of the hidden form field that carries the calculator choice to the CRM note. */
export const CALC_SUMMARY_FIELD = "calc_summary";

/* The calculator choice, kept outside React so the calculator and the form
   (two separate client components) share it. The form renders it into the
   hidden field; a value written straight into the DOM would be wiped by
   the form's next render. Empty until the visitor touches the calculator. */
let calcSummary = "";
const summaryListeners = new Set<() => void>();

export function writeCalcSummary(summary: string) {
  if (summary === calcSummary) return;
  calcSummary = summary;
  summaryListeners.forEach((notify) => notify());
}

export function readCalcSummary(): string {
  return calcSummary;
}

export function subscribeCalcSummary(notify: () => void): () => void {
  summaryListeners.add(notify);
  return () => {
    summaryListeners.delete(notify);
  };
}
