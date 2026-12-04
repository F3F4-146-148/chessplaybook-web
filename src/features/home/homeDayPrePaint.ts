/**
 * "Your day"'s pre-paint mark (#662, plan HOMEPAGE_PREMIUM D3). On "/" only: `data-home="returning"` on <html> when
 * the browser used the site in the last 14 days (`cp_last_activity`, src/services/lastActivity.ts), so the space for
 * "Your day" is held from the first paint and nothing moves when it fills in. An older date is deleted. Set by use,
 * not by a second visit or a stored session (owner, 2026-12-02 and 2026-12-03).
 *
 * Folded by the visitor (`cp_your_day_folded`, YourDay.tsx): `data-home-folded` too, so a phone holds the folded height.
 *
 * Imported by vite.config.ts (checked without the DOM's types): no imports, no DOM. The visit's check is homeDayVisit.ts.
 */
export const HOME_DAY_WINDOW_DAYS = 14;

/** Whether a stored `cp_last_activity` (YYYY-MM-DD, UTC) is within the window. */
export function isRecentActivity(value: string | null, now: number = Date.now()): boolean {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const t = Date.parse(`${value}T00:00:00Z`);
  return t > now - (HOME_DAY_WINDOW_DAYS + 1) * 86_400_000 && t <= now + 86_400_000;
}

export function homeDayPrePaintScript(): string {
  const days = HOME_DAY_WINDOW_DAYS + 1;
  return `<script>try{if(location.pathname==='/'){var v=localStorage.getItem('cp_last_activity'),t=v&&/^\\d{4}-\\d{2}-\\d{2}$/.test(v)?Date.parse(v+'T00:00:00Z'):NaN,n=Date.now();if(t>n-${days}*864e5&&t<=n+864e5){document.documentElement.setAttribute('data-home','returning');if(localStorage.getItem('cp_your_day_folded')==='1')document.documentElement.setAttribute('data-home-folded','')}else if(v)localStorage.removeItem('cp_last_activity')}}catch(e){}</script>`;
}
