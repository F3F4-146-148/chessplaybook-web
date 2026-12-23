/**
 * The cookie consent banner (#564, COOKIE_CONSENT_ANALYSIS section 4.4).
 *
 * Shown to a visitor from the EEA, the UK or Switzerland who has not answered yet, and to anyone
 * who opens "Cookie settings" (the footer, the Privacy page). A bar over the foot of the window:
 * it never moves the page (a Workspace page still fits) and it does not block it.
 *
 * It never MOVES the page, but while it is open it publishes its height (`--consent-banner-h` on the root) and the
 * pages add that much room at their foot, so what it covers can be scrolled above it: on a phone it covered the
 * puzzle card's main button (Next puzzle, See Premium) with nowhere to scroll (owner, 2026-11-28). Shrinking the page
 * instead was rejected: every first visit from the UK and EEA would shift the layout as the banner appeared.
 *
 * Accept all and Reject all have the same size and the same look, on the first layer: refusing must
 * be as easy as accepting. Choose shows the two purposes, both off until the visitor turns one on.
 * In the Android app advertising cookies are always off, so the banner there asks about analytics only.
 * Renders nothing until the state is known, so the built (prerendered) HTML never contains it.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { isAppMode } from '@/app/appMode';
import {
  closeConsentSettings, getConsentState, isSettingsOpen, saveConsent, startConsent, subscribeConsent,
} from '@/services/consent';

type Snapshot = { show: boolean; fromSettings: boolean; measurement: boolean; advertising: boolean };

function snapshot(): Snapshot {
  const state = getConsentState();
  const fromSettings = isSettingsOpen();
  if (state.status !== 'resolved') return { show: false, fromSettings, measurement: false, advertising: false };
  return {
    show: fromSettings || (state.required && state.choice === null),
    fromSettings,
    measurement: state.choice?.measurement ?? false,
    advertising: state.choice?.advertising ?? false,
  };
}

// useSyncExternalStore needs a stable value between changes.
let last: Snapshot = snapshot();
function stableSnapshot(): Snapshot {
  const next = snapshot();
  if (next.show !== last.show || next.fromSettings !== last.fromSettings || next.measurement !== last.measurement || next.advertising !== last.advertising) last = next;
  return last;
}
/* Three equal buttons on one row; a long label wraps inside its button on a small phone instead of spilling out. */
const BUTTON = 'h-auto min-h-9 whitespace-normal leading-tight py-1.5 px-2';
const HIDDEN: Snapshot = { show: false, fromSettings: false, measurement: false, advertising: false };

/*
  THE BANNER GOES IN THE TAP'S OWN FRAME; THE ANSWER IS APPLIED IN THE NEXT ONE (#762).
  Measured on production, a Pixel 7 window with the CPU slowed 8x: Accept all took 232-376 ms to answer, over Google's
  200 ms line, on every page. The handlers were most of it: Consent Mode's update inside gtag.js (~100 ms) and React
  redrawing every part of the page that listens for consent (~100 ms), all before the browser could draw the closed
  banner. Now the banner is hidden at once and the choice is saved, told to gtag and logged right after that frame.
  The timeout is for a tab hidden straight after the tap, where animation frames stop.
*/
function afterNextPaint(fn: () => void): void {
  let done = false;
  const run = () => { if (!done) { done = true; fn(); } };
  requestAnimationFrame(() => setTimeout(run, 0));
  setTimeout(run, 300);
}

export function ConsentBanner() {
  const view = useSyncExternalStore(subscribeConsent, stableSnapshot, () => HIDDEN);
  const [choosing, setChoosing] = useState(false);
  const [measurement, setMeasurement] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  // Answered, the choice not yet applied (one frame, see afterNextPaint).
  const [answered, setAnswered] = useState(false);

  useEffect(() => { void startConsent(); }, []);

  /* Its height while open, for the pages' room at their foot (index.css, workspace.css). Removed when it closes. */
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    const root = document.documentElement;
    if (!view.show || !el) { root.style.removeProperty('--consent-banner-h'); return; }
    const publish = () => root.style.setProperty('--consent-banner-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    return () => { observer.disconnect(); root.style.removeProperty('--consent-banner-h'); };
  }, [view.show]);

  // Opening the settings shows the visitor's current answer in the switches.
  useEffect(() => {
    if (!view.show) return;
    setMeasurement(view.measurement);
    setAdvertising(view.advertising);
    setChoosing(view.fromSettings);
  }, [view.show, view.fromSettings, view.measurement, view.advertising]);

  if (!view.show || answered) return null;

  // Safe to read here: nothing is drawn before the state is known, so the built page never reaches this line.
  const inApp = isAppMode();

  const answer = (m: boolean, a: boolean, how: 'accept_all' | 'reject_all' | 'choose') => {
    setAnswered(true);
    afterNextPaint(() => {
      saveConsent(m, a);
      // the banner is closed by the saved choice now, so it can show again from the cookie settings
      setAnswered(false);
      // After the update, so an accept is counted normally and a refusal as Consent Mode's cookieless ping.
      // Lazily: analytics.ts carries react-ga4, which the first load must not.
      void import('@/services/analytics').then(({ logGA4Event }) =>
        logGA4Event({ name: 'consent_choice', params: { choice: how, measurement: m, advertising: a && !inApp } }));
    });
  };

  /*
    A BAR DOCKED AT THE BOTTOM (#662 A4), not a card floating over the page: the text on the left and the three
    buttons on the right on a desktop, a compact block on a phone (at most about a fifth of a 390x844 screen closed).
    The purpose choices scroll inside their own area, so Save and the buttons stay reachable on a short screen, a
    phone held sideways and at 200% zoom. Wording, the three equal buttons and their order are unchanged (#564).
  */
  return (
    <div
      ref={box}
      role="region"
      aria-label="Cookies on Chess Playbook"
      data-consent-banner
      className="fixed inset-x-0 bottom-[var(--app-bottom,0px)] z-[60] pointer-events-none"
    >
      <div className="surface-card surface-banner pointer-events-auto w-full rounded-none border-x-0 border-b-0 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-center md:gap-6">
          <div className="min-w-0 flex-1 text-[13px] leading-snug sm:text-sm">
            <p>
              <span className="font-semibold">Cookies on <span translate="no">Chess Playbook</span>.</span>{' '}
              {inApp
                ? "We use some essential cookies to make this app work. We'd also like to use analytics cookies to understand how you use it."
                : "We use some essential cookies to make this site work. We'd also like to use analytics and advertising cookies to understand how you use the site and to measure our ads."}{' '}
              <Link to="/privacy" className="font-semibold text-banner-foreground underline underline-offset-2">View cookies</Link>
            </p>

            {choosing && (
              <div data-consent-choices className="mt-3 max-h-[min(40vh,16rem)] space-y-3 overflow-y-auto overscroll-contain pr-1">
                <div className="flex items-center justify-between gap-4">
                  <span>
                    <span className="font-medium">Essential cookies</span>
                    <span className="block text-muted-foreground">Needed for the site to work, for example to keep you signed in and save your puzzle progress.</span>
                  </span>
                  <span className="text-muted-foreground whitespace-nowrap">Always on</span>
                </div>
                <label className="flex items-center justify-between gap-4">
                  <span>
                    <span className="font-medium">Analytics cookies</span>
                    <span className="block text-muted-foreground">Help us understand how people use the site so we can improve it.</span>
                  </span>
                  <Switch checked={measurement} onCheckedChange={setMeasurement} aria-label="Analytics cookies" />
                </label>
                {!inApp && <label className="flex items-center justify-between gap-4">
                  <span>
                    <span className="font-medium">Advertising cookies</span>
                    <span className="block text-muted-foreground">Used by Google to measure our ads and show you relevant ads on other sites.</span>
                  </span>
                  <Switch checked={advertising} onCheckedChange={setAdvertising} aria-label="Advertising cookies" />
                </label>}
              </div>
            )}
          </div>

          <div className="shrink-0 md:w-[26rem]">
            {/* Accept all is the rightmost of the three (owner, 2026-11-28: the right side is where people press most
                easily). The three have one size and one look (owner, 2026-12-02, after the review: a gold Accept all went
                against the ICO's rule that refusing must be as easy as accepting, #564). */}
            <div className="grid grid-cols-3 gap-2">
              {choosing ? (
                <Button variant="secondary" size="sm" className={BUTTON} onClick={() => answer(measurement, advertising, 'choose')}>Save preferences</Button>
              ) : (
                <Button variant="secondary" size="sm" className={BUTTON} onClick={() => setChoosing(true)}>Manage cookies</Button>
              )}
              <Button variant="secondary" size="sm" className={BUTTON} onClick={() => answer(false, false, 'reject_all')}>Reject all</Button>
              <Button variant="secondary" size="sm" className={BUTTON} onClick={() => answer(true, true, 'accept_all')}>Accept all</Button>
            </div>
            {view.fromSettings && (
              <button type="button" onClick={closeConsentSettings} className="mt-2 text-sm text-muted-foreground underline underline-offset-2">
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
