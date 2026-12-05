/**
 * The funnel's visit record (#46, FUNNEL_EVENT_CONTRACT §2 and §5).
 *
 * - THE FIRST TOUCH is read from the first page this browser ever loads: the path, the
 *   utm values, whether the click was paid, the referrer's host. Kept in localStorage
 *   until the server has it, then never sent again.
 * - THE VISIT goes once per Europe/Bucharest day: the server's "this player was here today".
 *
 * Only a path and a host leave the browser (owner decision Q3): no query string, no full
 * referrer, no click id. Every failure is swallowed: measuring must never break a page.
 */
import env from '@/config/env';
import { measurementAllowed } from '@/services/consent';

const FIRST_TOUCH_KEY = 'cp_first_touch';
const FIRST_TOUCH_SENT_KEY = 'cp_first_touch_sent';
const VISIT_DAY_KEY = 'cp_visit_day';
/* The browser's first day, for the first-day count below; written only with a first touch. */
const FIRST_DAY_KEY = 'cp_first_day';
const FIRST_DAY_ATTEMPTS_KEY = 'cp_first_day_attempts';
const FIRST_DAY_FIVE_KEY = 'cp_first_day_five';

/*
  WAS THIS BROWSER HERE BEFORE THIS PAGE LOAD? Read when this module loads, which is before React
  draws anything, so before any component creates an anonymous id: a guest id, or a stored sign-in
  (Amplify's `...LastAuthUser`), means a returning player. The funnel's cohort leaves those out
  (FunnelReport's existed_before), so the first-day count below must too. The first-touch keys alone
  cannot tell: they were first written on 2026-11-12, so every browser from before looks new.
*/
export function seenBeforeThisLoad(): boolean {
  try {
    if (localStorage.getItem('cp_anonymous_id')) return true;
    for (let i = 0; i < localStorage.length; i++) {
      if (localStorage.key(i)?.endsWith('.LastAuthUser')) return true;
    }
  } catch { /* no storage: nothing can be counted anyway */ }
  return false;
}
const SEEN_BEFORE_LOAD = typeof window === 'undefined' ? true : seenBeforeThisLoad();

export interface FirstTouch {
  touchedAt: string;
  landingPath: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  /** The ad keyword that matched (Google Ads `{keyword}`), so return can be read by keyword. */
  utmTerm?: string;
  paidClick: boolean;
  referrerHost?: string;
}

/** The server's patterns (backend/src/routes/funnel.ts); anything else is left out. */
const UTM_VALUE = /^[A-Za-z0-9._~+\- ]{1,100}$/;
const PATH = /^\/[^?#\s]{0,199}$/;
const HOST = /^[A-Za-z0-9.-]{1,120}$/;
const PAID_MEDIA = new Set(['cpc', 'ppc', 'paid', 'paidsearch', 'paid_search', 'paid-social', 'paid_social', 'display']);
/** Google Ads and Meta click ids: their presence marks a paid click; the value is never kept. */
const CLICK_IDS = ['gclid', 'gbraid', 'wbraid', 'fbclid'];

function utm(params: URLSearchParams, name: string): string | undefined {
  const value = params.get(name)?.trim();
  return value && UTM_VALUE.test(value) ? value : undefined;
}

/** What a first page load says about where the visitor came from. */
export function readFirstTouch(location: { pathname: string; search: string; host: string }, referrer: string, now: Date): FirstTouch {
  const params = new URLSearchParams(location.search);
  const medium = utm(params, 'utm_medium');
  let referrerHost: string | undefined;
  try {
    const host = referrer ? new URL(referrer).hostname.toLowerCase() : '';
    // Our own pages are not a source.
    if (host && host !== location.host.toLowerCase() && HOST.test(host)) referrerHost = host;
  } catch { /* an unreadable referrer is no referrer */ }
  return {
    touchedAt: now.toISOString(),
    landingPath: PATH.test(location.pathname) ? location.pathname : '/',
    utmSource: utm(params, 'utm_source'),
    utmMedium: medium,
    utmCampaign: utm(params, 'utm_campaign'),
    utmContent: utm(params, 'utm_content'),
    utmTerm: utm(params, 'utm_term'),
    paidClick: CLICK_IDS.some(id => params.has(id)) || (medium !== undefined && PAID_MEDIA.has(medium.toLowerCase())),
    referrerHost,
  };
}

/** Today in Europe/Bucharest, the day every reporting figure uses. */
export function bucharestDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/*
  CONSENT (#564, owner decision D3): these keys are measurement, so a UK or EEA visitor's browser
  keeps them only once Measurement is accepted. Until then (and while the answer is not known yet)
  they live in this page's memory: the first touch is still read from the URL and SENT with the
  visit, without being stored, which the server keeps first-one-wins (INSERT OR IGNORE). When
  Measurement is allowed, what is in memory is written through.
*/
const memory = new Map<string, string>();

function storageAllowed(): boolean {
  return measurementAllowed();
}
function read(key: string): string | null {
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) return stored;
  } catch { /* fall through to memory */ }
  return memory.get(key) ?? null;
}
function write(key: string, value: string): void {
  memory.set(key, value);
  if (!storageAllowed()) return;
  try { localStorage.setItem(key, value); } catch { /* private mode: the next visit tries again */ }
}

/** Write what this page kept in memory once Measurement is allowed (consent.ts calls subscribers). */
export function flushFunnelMemory(): void {
  if (!storageAllowed()) return;
  try { for (const [key, value] of memory) localStorage.setItem(key, value); } catch { /* nothing to do */ }
}

/** For tests. */
export function resetFunnelMemoryForTests(): void {
  memory.clear();
}

/** Keep the first touch, once, on the first page this browser loads. */
export function captureFirstTouch(now = new Date(), seenBefore = SEEN_BEFORE_LOAD): void {
  if (read(FIRST_TOUCH_SENT_KEY) || read(FIRST_TOUCH_KEY)) return;
  write(FIRST_TOUCH_KEY, JSON.stringify(readFirstTouch(window.location, document.referrer, now)));
  // Only a browser new to the site has a first day (see SEEN_BEFORE_LOAD).
  if (!seenBefore) write(FIRST_DAY_KEY, bucharestDay(now));
}

/*
  FIVE PUZZLES ON THE FIRST DAY (2026-11-21): the admin funnel's stage 3b (5+ puzzle attempts on
  the cohort day, FunnelReport.ts) as a GA4 event. A browser with no first day recorded never counts: a returning
  player is not a new one. Still not the same set as the funnel's, by what a browser can know:
  a returning player who cleared their storage, or a signed-in player on a new device who has not
  signed in there yet, counts here and not in the funnel. Expect GA4 slightly above the Funnel
  view, never below it (attempts are counted only once the server has stored them).
  Call once per recorded attempt; true exactly once, on the fifth attempt of the first day.
*/
export function countFirstDayAttempt(now = new Date()): boolean {
  const firstDay = read(FIRST_DAY_KEY);
  if (!firstDay || firstDay !== bucharestDay(now) || read(FIRST_DAY_FIVE_KEY)) return false;
  const attempts = (Number(read(FIRST_DAY_ATTEMPTS_KEY)) || 0) + 1;
  write(FIRST_DAY_ATTEMPTS_KEY, String(attempts));
  if (attempts < 5) return false;
  write(FIRST_DAY_FIVE_KEY, '1');
  return true;
}

/*
  THE VISIT WAITS FOR A PERSON (2026-11-13). Most early visits came from crawlers
  that run scripts: one deep page each, no referrer, through the night, and they present an
  ordinary browser's user agent, so the server's crawler filter lets them in. They load a
  page and never touch it. So nothing is sent until the page sees a real input: a pointer
  press (a click or a tap, which also starts every touch scroll), a key, or a mouse wheel.
  `scroll` is NOT one: a script can scroll a page. The first touch is still READ at load
  (above), so the landing page and a paid click are kept whatever happens first.
  The cost, accepted by the owner: a visitor who reads without touching anything is not
  counted. GA4 still sees them.
*/
const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'wheel'] as const;
let interacted = false;

/** Whether this page has seen a real input yet. */
export function hasInteracted(): boolean {
  return interacted;
}

/** Run `callback` once, on the page's first real input (at once if there has been one). */
export function onFirstInteraction(callback: () => void, target: Pick<Window, 'addEventListener' | 'removeEventListener'> = window): () => void {
  if (interacted) {
    callback();
    return () => {};
  }
  const handler = (event: Event) => {
    if (!event.isTrusted) return;
    interacted = true;
    stop();
    callback();
  };
  const stop = () => {
    for (const name of INTERACTION_EVENTS) target.removeEventListener(name, handler, true);
  };
  for (const name of INTERACTION_EVENTS) target.addEventListener(name, handler, { capture: true, passive: true });
  return stop;
}

/** For tests. */
export function resetInteractionForTests(): void {
  interacted = false;
}

let inFlight = false;

/** Record today's visit (and the first touch, until the server has it). At most once a day. */
export async function recordVisit(options: { fetchImpl?: typeof fetch; now?: Date } = {}): Promise<void> {
  const now = options.now ?? new Date();
  const day = bucharestDay(now);
  if (inFlight || read(VISIT_DAY_KEY) === day) return;
  inFlight = true;
  try {
    // Lazy, like the presence heartbeat: the auth module is not part of every page's first load.
    const { getRequestHeaders } = await import('@/features/auth/utils/getAuthToken');
    const headers = await getRequestHeaders();
    // Signed in but no token right now: send nothing rather than a guest's identity.
    if (!headers.Authorization && !headers['X-Anonymous-Id']) return;
    let firstTouch: FirstTouch | undefined;
    if (!read(FIRST_TOUCH_SENT_KEY)) {
      try { firstTouch = JSON.parse(read(FIRST_TOUCH_KEY) ?? 'null') ?? undefined; } catch { firstTouch = undefined; }
    }
    const response = await (options.fetchImpl ?? fetch)(`${env.apiBaseUrl}/api/funnel/visit`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(firstTouch ? { firstTouch } : {}),
      keepalive: true,
    });
    if (response.status === 204) {
      write(VISIT_DAY_KEY, day);
      if (firstTouch) write(FIRST_TOUCH_SENT_KEY, '1');
    } else if (response.status === 400 && firstTouch) {
      // A stored touch the server refuses would be refused for ever: drop it, keep the visits.
      write(FIRST_TOUCH_SENT_KEY, '1');
    }
  } catch {
    // Offline or blocked: tried again on the next page load.
  } finally {
    inFlight = false;
  }
}

/** Where a Premium price was on screen (backend/src/routes/funnel.ts `PREMIUM_VIEW_PLACES`). */
export type PremiumViewPlace = 'puzzle_ask' | 'limit_dialog' | 'premium_page' | 'membership' | 'guided_ask';

const premiumSeen = new Set<string>();

/**
 * A Premium price was on screen at `place` (2026-12-03, the sales test): the server keeps who saw one, where and on
 * which day, which the campaign's readout joins to the first touch. Sent once per place and page load, and only
 * after the page's first real input, as the visit: a crawler that runs scripts records nothing.
 */
export function recordPremiumSeen(place: PremiumViewPlace, options: { fetchImpl?: typeof fetch } = {}): () => void {
  return onFirstInteraction(() => {
    if (premiumSeen.has(place)) return;
    premiumSeen.add(place);
    void (async () => {
      try {
        const { getRequestHeaders } = await import('@/features/auth/utils/getAuthToken');
        const headers = await getRequestHeaders();
        if (!headers.Authorization && !headers['X-Anonymous-Id']) { premiumSeen.delete(place); return; }
        const response = await (options.fetchImpl ?? fetch)(`${env.apiBaseUrl}/api/funnel/premium-seen`, {
          method: 'POST',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ place }),
          keepalive: true,
        });
        if (response.status !== 204) premiumSeen.delete(place);
      } catch {
        premiumSeen.delete(place); // offline or blocked: the next showing tries again
      }
    })();
  });
}

/** For tests. */
export function resetPremiumSeenForTests(): void {
  premiumSeen.clear();
}
