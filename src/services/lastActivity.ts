/**
 * The day this browser last USED something (#662, plan HOMEPAGE_PREMIUM B6c, for Phase D's "Your day"): a puzzle solved
 * or failed, the home daily, an opening line learned or trained, a guided game, a game against the computer or online,
 * an explanation. Owner, 2026-12-02: "Your day" is for visitors who have used the product, not for a second visit, so a
 * page view never writes it.
 *
 * Only the UTC date (YYYY-MM-DD), nothing about what was done: the home page's pre-paint script reads it to decide the
 * layout before React runs, and the facts come from the server. Cleared on sign-out with the guest id (oauth.ts).
 */
export const LAST_ACTIVITY_KEY = 'cp_last_activity';

export function markActivity(now: Date = new Date()): void {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, now.toISOString().slice(0, 10));
  } catch { /* private mode or quota: the visitor sees the first-visit page */ }
}
