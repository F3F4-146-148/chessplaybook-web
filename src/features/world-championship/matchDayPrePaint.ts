/**
 * THE MATCH DAY IS KNOWN BEFORE THE FIRST PAINT (#662 A5, 2026-12-02).
 *
 * On a phone, the header shows a thin Live line under the bar while the World Championship is on (plan task A3).
 * It used to be rendered only once the app had read the calendar in the browser, so on every match day it appeared
 * after the page had painted and pushed the whole page down 33px: CLS 0.000 -> 0.038 on `/` and `/puzzles` on
 * staging, over the plan's 0.02 limit.
 *
 * Now the line is always in the HTML, hidden by CSS unless `<html data-match-day>` is set (index.css). This script,
 * generated at build time by the `match-day-prepaint` Vite plugin from the same event dates as the nav
 * (features/live-events/liveCalendar.ts), sets it before the first paint. `Navigation` keeps it current afterwards (across midnight, or
 * when the match ends).
 */
import { LIVE_EVENTS } from '../live-events/liveCalendar';

/** The marker in `index.html` the plugin replaces. The build fails if it is missing. */
export const MATCH_DAY_PREPAINT_MARKER = '<!-- match-day-prepaint -->';

/** The attribute on `<html>` that shows the Live line. */
export const MATCH_DAY_ATTRIBUTE = 'data-match-day';

export function matchDayPrePaintScript(): string {
  const spans = JSON.stringify(LIVE_EVENTS.map((e) => [Date.parse(e.from), Date.parse(e.to)]));
  const attr = JSON.stringify(MATCH_DAY_ATTRIBUTE);
  return `<script>try{var n=Date.now();if(${spans}.some(function(s){return n>=s[0]&&n<s[1]}))document.documentElement.setAttribute(${attr},'')}catch(e){}</script>`;
}
