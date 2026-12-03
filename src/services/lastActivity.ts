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

const WINDOW_MS = 14 * 86_400_000;

/**
 * After sign-in (AuthContext): the account's last use (GET /api/me/last-activity), written into this browser when it
 * is within 14 days and newer than what is stored, so "Your day" follows the account to a new device (owner,
 * 2026-12-03). Any failure leaves the browser as it was.
 */
export async function rememberAccountActivity(now: number = Date.now()): Promise<void> {
  try {
    const [{ default: env }, { getRequestHeaders }] = await Promise.all([
      import('@/config/env'),
      import('@/features/auth/utils/getAuthToken'),
    ]);
    const res = await fetch(`${env.apiBaseUrl}/api/me/last-activity`, { headers: await getRequestHeaders() });
    const json = await res.json().catch(() => null);
    const lastAt: unknown = json?.data?.lastAt;
    if (!res.ok || typeof lastAt !== 'string' || Number.isNaN(Date.parse(lastAt)) || now - Date.parse(lastAt) >= WINDOW_MS) return;
    const day = lastAt.slice(0, 10);
    const stored = localStorage.getItem(LAST_ACTIVITY_KEY);
    if (!stored || stored < day) localStorage.setItem(LAST_ACTIVITY_KEY, day);
  } catch { /* the first-visit page until this browser is used */ }
}
