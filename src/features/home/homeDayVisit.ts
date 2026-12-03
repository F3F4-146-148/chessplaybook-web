/**
 * Whether this visit shows "Your day" (#662 Phase D): the pre-paint mark (homeDayPrePaint.ts), or on the dev server
 * `?day=1` (your own record) and `?day=demo` (the guest seeded in the local test database).
 */
export function returningVisit(dev: boolean): boolean {
  if (typeof document === 'undefined') return false;
  const day = dev ? new URLSearchParams(window.location.search).get('day') : null;
  // `?day=demo`: the guest seeded in the local test database (yesterday's puzzles, a paused London), for a look.
  if (day === 'demo') localStorage.setItem('cp_anonymous_id', '22222222-3333-4444-8555-666666666666');
  if (day === '1' || day === 'demo') document.documentElement.setAttribute('data-home', 'returning');
  return document.documentElement.getAttribute('data-home') === 'returning';
}
