/**
 * Which /openings arrangement a visitor sees (opening trainer one-panel plan A3).
 *
 * `c`: the board and one panel (the owner's mock, 2026-12-04), everyone's page once `OPENINGS_ONE_PANEL_LIVE` is on.
 * `b`: the two-lane page. `?layout=b` or `?layout=c` sets a tab's choice, kept in sessionStorage, which is why the
 * built page's hydrate check (`app/hydrateCheck.js`) also reads it. As /play's `playLayoutArm.ts`.
 */
import { OPENINGS_ONE_PANEL_LIVE } from '@/design/designFlags';

export type OpeningsLayoutArm = 'b' | 'c';

export const OPENINGS_LAYOUT_KEY = 'cp_openings_layout';

function override(): OpeningsLayoutArm | null {
  if (typeof window === 'undefined') return null;
  try {
    const q = new URLSearchParams(window.location.search).get('layout');
    if (q === 'b' || q === 'c') {
      window.sessionStorage.setItem(OPENINGS_LAYOUT_KEY, q);
      return q;
    }
    const kept = window.sessionStorage.getItem(OPENINGS_LAYOUT_KEY);
    return kept === 'b' || kept === 'c' ? kept : null;
  } catch {
    return null;
  }
}

export function openingsLayoutArm(): OpeningsLayoutArm {
  return override() ?? (OPENINGS_ONE_PANEL_LIVE ? 'c' : 'b');
}
