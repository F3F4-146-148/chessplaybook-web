/**
 * THE MATCH DAY IS KNOWN BEFORE THE FIRST PAINT (#662 A5, 2026-12-02).
 *
 * On a phone, the header shows a thin Live line under the bar while the World Championship is on (plan task A3).
 * It used to be rendered only once the app had read the calendar in the browser, so on every match day it appeared
 * after the page had painted and pushed the whole page down 33px: CLS 0.000 -> 0.038 on `/` and `/puzzles` on
 * staging, over the plan's 0.02 limit.
 *
 * Now the line is always in the HTML, hidden by CSS unless `<html data-match-day>` is set (index.css). This script,
 * generated at build time by the `match-day-prepaint` Vite plugin from the same days and time zone as
 * `calendarState`, sets it before the first paint. `Navigation` keeps it current afterwards (across midnight, or
 * when the match ends).
 */
import { GENEVA_TZ, MATCH_FIRST_DAY, MATCH_LAST_DAY } from './matchDays';

/** The marker in `index.html` the plugin replaces. The build fails if it is missing. */
export const MATCH_DAY_PREPAINT_MARKER = '<!-- match-day-prepaint -->';

/** The attribute on `<html>` that shows the Live line. */
export const MATCH_DAY_ATTRIBUTE = 'data-match-day';

export function matchDayPrePaintScript(): string {
  const tz = JSON.stringify(GENEVA_TZ);
  const first = JSON.stringify(MATCH_FIRST_DAY);
  const last = JSON.stringify(MATCH_LAST_DAY);
  const attr = JSON.stringify(MATCH_DAY_ATTRIBUTE);
  return `<script>try{var d=new Date().toLocaleDateString('en-CA',{timeZone:${tz}});if(d>=${first}&&d<=${last})document.documentElement.setAttribute(${attr},'')}catch(e){}</script>`;
}
