/**
 * The opening trainer's text helpers and constants, shared by its model and its views (one-panel plan A2).
 * Moved verbatim from `pages/OpeningTrainer.tsx`.
 */
import type { TrainingScope } from '../services/openingsApi';

/** E7 v1 (owner, 2026-11-11): what a session trains, on the D4 main / secondary flags. */
export const SCOPES: ReadonlyArray<{ id: TrainingScope; label: string }> = [
  { id: 'main', label: 'Main lines' },
  { id: 'secondary', label: 'Sidelines' },
  { id: 'both', label: 'All lines' },
];
export const NO_PATHS: string[] = [];

/** Scroll a row into view inside its scrolling list only (scrollIntoView would also scroll the page). */
export function scrollChosenIntoList(el: HTMLElement | null) {
  if (!el) return;
  const list = el.closest('[data-workspace-list]') as HTMLElement | null;
  if (!list) return;
  const top = el.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
  if (top < list.scrollTop || top + el.offsetHeight > list.scrollTop + list.clientHeight) {
    list.scrollTop = Math.max(0, top - (list.clientHeight - el.offsetHeight) / 2);
  }
}

/** A move with no reason found (#173): one true line rather than an empty card (owner, 2026-11-10). */
export const NO_REASON = 'A book move here.';

/** A book move is played in some games, so a share that rounds to 0 reads "under 1%", never "0%". */
export const pct = (share: number) => (share > 0 && share < 0.005 ? 'under 1%' : `${Math.round(share * 100)}%`);
/** The evaluation after a move, White's point of view, as the analysis card prints it (+0.15, M3, M-3). */
export const evalText = (m: { cp?: number | null; mate?: number | null }) => {
  if (m.mate != null) return m.mate > 0 ? `M${m.mate}` : `M-${Math.abs(m.mate)}`;
  if (m.cp == null) return null; // missing (an older response or side table): the share alone
  return m.cp > 0 ? `+${(m.cp / 100).toFixed(2)}` : (m.cp / 100).toFixed(2);
};
/** A move's share of the GM games, then its evaluation (owner, 2026-11-13: the evaluation on every move, not the
 *  word "engine"); an engine move, which no GM game played, has the evaluation alone. */
export const gamesShare = (m: { share: number; games: number; cp?: number | null; mate?: number | null }, ofGames = '') =>
  [m.games > 0 ? `${pct(m.share)}${ofGames}` : null, evalText(m)].filter(Boolean).join(' · ') || 'engine';

/** A line as chess books write it: "1.e4 e6 2.Nf3", with "1...e5" only when it starts on Black's move. */
export function lineText(sans: string[], startPly = 0): string {
  return sans.map((san, i) => {
    const ply = startPly + i;
    if (ply % 2 === 0) return `${Math.floor(ply / 2) + 1}.${san}`;
    return i === 0 ? `${Math.floor(ply / 2) + 1}...${san}` : san;
  }).join(' ');
}

/** "9.Ne5" or "9...Nf6", from the half-moves played before it since the start of the game. */
export function numbered(pliesBefore: number, san: string): string {
  const n = Math.floor(pliesBefore / 2) + 1;
  return pliesBefore % 2 === 0 ? `${n}.${san}` : `${n}...${san}`;
}
