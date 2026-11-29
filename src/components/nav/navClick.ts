import { logGA4Event } from '@/services/analytics';

/**
 * Every link pressed in the nav, as one event (owner, 2026-11-29, for the improver campaign's readout): the homepage
 * chooser reports its own cards (`home_choice_click`), but a visitor who lands on `/` and picks Analysis, Play or Live
 * from the nav sent nothing, so a choice made there was invisible.
 *
 * One listener on the `<nav>` element instead of one per link: it sees the row, the Play and Puzzles lists, the logo
 * and the phone menu alike, and a link added later is counted without anyone remembering to. `from` is the page the
 * press happened on, so the readout can keep presses made on `/`.
 *
 * NOT `defaultPrevented`: React Router's `<Link>` always prevents the default (it navigates without a page load), so
 * that flag is true for every press in the nav and skipped them all (found on the real page, 2026-11-29). The one
 * press that goes nowhere, a first tap on touch that only opens a list (`NavMenu`), marks itself instead.
 */
const openOnlyPresses = new WeakSet<Event>();

/** A press that only opened a nav list and went nowhere: not counted as a choice. */
export function markNavOpenOnly(event: Event): void {
  openOnlyPresses.add(event);
}

export function navLinkTarget(target: EventTarget | null, origin: string): string | null {
  if (!(target instanceof Element)) return null;
  const link = target.closest('a[href]');
  if (!link) return null;
  let url: URL;
  try {
    url = new URL(link.getAttribute('href') ?? '', origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) return null;
  return url.pathname;
}

export function reportNavClick(event: Event, from: string): void {
  if (openOnlyPresses.has(event)) return;
  const to = navLinkTarget(event.target, window.location.origin);
  if (to === null) return;
  logGA4Event({ name: 'nav_link_clicked', params: { to, from } });
}
