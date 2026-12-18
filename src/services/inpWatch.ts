import { onINP, type INPMetricWithAttribution } from 'web-vitals/attribution';

/**
 * WHICH TAP IS SLOW FOR REAL VISITORS (#762).
 *
 * Google rates a site by INP, the slowest tap, click or key press of a visit: how long until the screen changes. Its
 * report gives one number for the whole site and never says which tap. The lab probe
 * (scripts/measure-inp-mobile.mjs) times only the taps somebody thought of. This reports the visit's own slowest
 * one: the page, the item, how slow, and where the time went.
 *
 * `web-vitals` is Google's library for the same measure, so the figures compare with Search Console's. It answers when
 * the page is hidden, and again later if the visitor comes back and a slower tap follows (`mode` 'update').
 *
 * THE ITEM IS NOTED AT THE TAP, not read afterwards: the browser forgets an element that its own tap removed, which
 * is every cookie banner answer and every menu item.
 *
 * NO PERSONAL DATA: no text, no label (both can hold a player's name), and an address that names a person or a game is
 * reduced to its kind. Whether anything is sent is the visitor's cookie choice, as for every event (Consent Mode).
 *
 * The parameters reuse names already registered in GA4, which has no free places left.
 */
export interface InpReport {
  /** The page the tap was made on. */
  route: string;
  /** What was tapped, e.g. `button 3 in cookie banner`. */
  item: string;
  /** The time in ms, as a band: GA4 can then list them and a 75th percentile be read from the counts. */
  level: string;
  /** The longest part: waiting for the page (`delay`), our code (`handlers`) or drawing the result (`paint`). */
  reason: 'delay' | 'handlers' | 'paint';
  /** How far the page had loaded. */
  state: string;
  kind: 'pointer' | 'keyboard' | 'unknown';
  mode: 'first' | 'update';
}

const MAX_LEN = 100; // GA4 cuts a parameter's value here
const MAX_TAPS = 500;

export function bandOf(ms: number): string {
  if (ms >= 1000) return '1000+';
  const step = ms < 300 ? 50 : 100;
  const from = Math.floor(ms / step) * step;
  const pad = (n: number) => String(n).padStart(3, '0');
  return `${pad(from)}-${pad(from + step - 1)}`;
}

/** An address without its query, and without the name or id in the ones that belong to a person or a game. */
export function safePath(pathname: string): string {
  return pathname.replace(/^\/(player|game|puzzle|live-game)\/.+$/, '/$1/:id').slice(0, MAX_LEN);
}

const PRESSABLE = 'a,button,summary,label,input,select,textarea,[role=button],[role=option],[role=menuitem],[role=tab],[role=switch],[data-testid],.cg-wrap';

function placeOf(el: Element): string {
  if (el.closest('[data-consent-banner]')) return 'cookie banner';
  if (el.closest('[role=dialog]')) return 'dialog';
  return el.closest('nav,footer,main')?.tagName.toLowerCase() ?? 'page';
}

export function describeItem(node: Node | null): string {
  const el = node instanceof Element ? node : node?.parentElement;
  if (!el) return 'unknown';
  const item = el.closest(PRESSABLE) ?? el;
  const place = placeOf(item);
  const tag = item.tagName.toLowerCase();
  let what = tag;
  const testId = item.getAttribute('data-testid');
  if (item.classList.contains('cg-wrap')) what = 'board';
  else if (testId) what = `${tag} ${testId}`;
  else if (item instanceof HTMLAnchorElement) {
    what = item.origin === window.location.origin ? `a ${safePath(item.pathname)}${item.hash ? ' (jump)' : ''}` : 'a (other site)';
  } else if (tag === 'button') {
    // Without a name of its own, a button is known by its place among the others there.
    const scope = item.closest('[data-consent-banner],[role=dialog],nav,footer,main') ?? document.body;
    what = `button ${Array.from(scope.querySelectorAll('button')).indexOf(item as HTMLButtonElement) + 1}`;
  }
  return `${what} in ${place}`.slice(0, MAX_LEN);
}

interface Tap { at: number; route: string; item: string }

export function reportOf(metric: Pick<INPMetricWithAttribution, 'value' | 'attribution'>, taps: Tap[], first: boolean, route: string): InpReport {
  const a = metric.attribution;
  const at = a.interactionTime;
  // The press that began this interaction: the last one not after it (a `click` entry starts at the release).
  const tap = at === undefined ? undefined : taps.filter((t) => t.at <= at + 8).pop();
  const parts = [['delay', a.inputDelay], ['handlers', a.processingDuration], ['paint', a.presentationDelay]] as const;
  return {
    route: tap?.route ?? route,
    item: tap?.item ?? (a.interactionTarget || 'unknown').slice(0, MAX_LEN),
    level: bandOf(metric.value),
    reason: parts.reduce((m, p) => (p[1] > m[1] ? p : m))[0],
    state: a.loadState,
    kind: a.interactionType ?? 'unknown',
    mode: first ? 'first' : 'update',
  };
}

export function watchInp(report: (r: InpReport) => void): void {
  const taps: Tap[] = [];
  const startRoute = safePath(window.location.pathname);
  const note = (e: Event) => {
    taps.push({ at: e.timeStamp, route: safePath(window.location.pathname), item: describeItem(e.target as Node | null) });
    if (taps.length > MAX_TAPS) taps.shift();
  };
  window.addEventListener('pointerdown', note, { capture: true, passive: true });
  window.addEventListener('keydown', note, { capture: true, passive: true });
  let first = true;
  onINP((metric) => {
    report(reportOf(metric, taps, first, startRoute));
    first = false;
  }, { generateTarget: describeItem });
}
