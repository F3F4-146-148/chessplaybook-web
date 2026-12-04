/**
 * Which /play arrangement a visitor sees (board pages plan C1).
 *
 * `c`: the board with the players above and below it and one panel beside it (the owner's mock frames 7-7f,
 * 2026-12-04), everyone's page while `PLAY_ONE_PANEL_LIVE` is on. `b`: the two-lane page (Game settings, the players
 * and Go to on the left), the way back for a tab with `?layout=b`. The tab's choice is kept in sessionStorage, which
 * is why the built page's hydrate check (`app/hydrateCheck.js`) also reads it.
 */
import { PLAY_ONE_PANEL_LIVE } from '@/design/designFlags';

export type PlayLayoutArm = 'b' | 'c';

const OVERRIDE_KEY = 'cp_play_layout';

function override(): PlayLayoutArm | null {
  if (typeof window === 'undefined') return null;
  try {
    const q = new URLSearchParams(window.location.search).get('layout');
    if (q === 'b' || q === 'c') {
      window.sessionStorage.setItem(OVERRIDE_KEY, q);
      return q;
    }
    const kept = window.sessionStorage.getItem(OVERRIDE_KEY);
    return kept === 'b' || kept === 'c' ? kept : null;
  } catch {
    return null;
  }
}

export function playLayoutArm(): PlayLayoutArm {
  return override() ?? (PLAY_ONE_PANEL_LIVE ? 'c' : 'b');
}
