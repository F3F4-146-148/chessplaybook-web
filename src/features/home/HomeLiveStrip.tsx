import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  MATCH_LAST_DAY,
  MATCH_PATH,
  SCHEDULED_GAMES,
  calendarState,
  gamePath,
  genevaDate,
} from '@/features/world-championship/match';
import { endLiveWithResult } from '@/features/world-championship/finishedGames';
import { logHomeSection } from './homeEvents';

/**
 * THE LIVE ENTRY ON A PHONE'S FIRST SCREEN (owner, 2026-11-29). Below the nav row's breakpoint Live is only in
 * the hamburger, so a visitor who lands on the homepage never sees that a World Championship is on. This strip sits
 * in the band of photo between the headline and the cards, the one free space on every phone's first screen
 * (measured: y 137-289 at every phone size), so nothing moves and the cookie banner never covers it.
 *
 * UPRIGHT TABLETS TOO (owner, 2026-11-30): the nav row needs a landscape window, so every portrait tablet, an iPad
 * Pro included, hides Live as well. There the strip sits left under the subtitle, one card wide, in the ~100px of
 * photo above the cards. It is hidden exactly where the nav row shows Live (`navrow`), so no window has it twice.
 *
 * Shown only while an event is on (owner): during the match, rest days included; hidden after it, because a Live
 * link that leads to an empty page teaches visitors to ignore it. It depends on the clock and the homepage is
 * built at deploy time, so it renders after the page is taken over (as the nav's Live state does), never in the
 * built HTML. Measured as its own section, so `home_choice_click` keeps counting exactly the six cards.
 */

interface StripState {
  to: string;
  live: boolean;
  text: string;
}

function localTime(at: Date): string {
  return at.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function localDay(at: Date): string {
  return at.toLocaleDateString(undefined, { weekday: 'long' });
}

export function stripState(now: Date): StripState | null {
  if (genevaDate(now) > MATCH_LAST_DAY) return null;
  const { duringMatch, todaysGame, liveNow, nextGame } = calendarState(now);
  if (!duringMatch) return null;
  if (todaysGame) {
    const to = gamePath(todaysGame.game);
    if (liveNow) return { to, live: true, text: `Game ${todaysGame.game} is live now` };
    if (now < todaysGame.startsAt) {
      return { to, live: false, text: `Game ${todaysGame.game} today at ${localTime(todaysGame.startsAt)}` };
    }
    return { to, live: false, text: `Game ${todaysGame.game} is over. See how it went` };
  }
  if (nextGame) {
    return { to: MATCH_PATH, live: false, text: `Rest day. Game ${nextGame.game} on ${localDay(nextGame.startsAt)}` };
  }
  return { to: MATCH_PATH, live: false, text: 'See the final result' };
}

export function HomeLiveStrip() {
  const [state, setState] = useState<StripState | null>(null);

  useEffect(() => {
    const tick = () => {
      const next = stripState(previewNow() ?? new Date());
      setState(next);
      // The live line ends with the result, not seven hours after the start.
      endLiveWithResult(next?.live ?? false, tick);
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  if (!state) return null;

  return (
    <Link
      to={state.to}
      onClick={() => logHomeSection('live', state.to, 0)}
      className="navrow:hidden v2-card-glass v2-glass-light absolute inset-x-4 bottom-3 md:right-auto md:left-6 lg:left-[3.5vw] md:bottom-6 md:w-[26rem] flex items-center gap-3 px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring active:translate-y-px"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden>
        {state.live && <span className="absolute inline-flex h-full w-full rounded-full bg-live opacity-75 animate-ping" />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${state.live ? 'bg-live' : 'bg-muted-foreground'}`} />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-[11px] uppercase tracking-wider text-foreground">World Championship</span>
        <span className="block truncate text-[15px] font-semibold text-foreground">{state.text}</span>
      </span>
      <span className="v2-arrow" aria-hidden>
        <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
      </span>
    </Link>
  );
}

/** DEV only: `?liveAt=2026-11-29T15:30:00Z` previews the strip at another moment. */
function previewNow(): Date | null {
  if (!import.meta.env.DEV) return null;
  const at = new URLSearchParams(window.location.search).get('liveAt');
  if (!at) return null;
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? null : d;
}
