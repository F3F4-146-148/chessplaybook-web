/**
 * The game under review (#761), in the tab's session storage under its own key, so /game-review/game survives a
 * reload and never touches /analysis's (Fable, 2026-12-08). Never in the URL: a PGN is long and would reach GA4's
 * page paths. Storage that cannot be read (a private window's quota) reads as no game: the page sends the reader
 * back to the landing.
 */
import type { ImportedGame } from './useGameImport';

const KEY = 'game_review_game';

export function saveReviewGame(game: ImportedGame): void {
  try { sessionStorage.setItem(KEY, JSON.stringify(game)); } catch { /* full or blocked: the page keeps it in memory */ }
}

export function readReviewGame(): ImportedGame | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const game = JSON.parse(raw) as ImportedGame;
    return typeof game?.pgn === 'string' && game.pgn.trim() ? game : null;
  } catch {
    return null;
  }
}
