/**
 * A game handed to the review in the address (#901 step 1): `/game-review/game#pgn=<encodeURIComponent(PGN)>`.
 * The browser extension opens this; any other tool may too.
 *
 * The PGN sits after `#`, so it never reaches CloudFront's logs or our server, and it is removed from the address bar
 * BEFORE the first render and before analytics starts (main.tsx), so no page_view sees it (the invitation link's
 * pattern). It is kept in this tab's session storage until the review page takes it, checks it and opens it.
 *
 * NO IMPORTS: main.tsx imports this before rendering, so anything here lands in the entry chunk. The checks (a legal
 * game with a result) are in the review page, which already loads the PGN reader.
 */

export const INCOMING_KEY = 'game_review_incoming';
/** Longer than any real game's PGN (a 300-move game with clocks is about 15 KB). */
const MAX_LENGTH = 50_000;

let memory: string | null = null;

/** Read `#pgn=` on the review page, keep it and remove the fragment. Any other fragment or page is left alone. */
export function captureIncomingGame(loc: Location = window.location): boolean {
  if (loc.pathname.replace(/\/+$/, '') !== '/game-review/game') return false;
  const match = /^#pgn=([^&]*)/.exec(loc.hash);
  if (!match) return false;
  try { window.history.replaceState(window.history.state, '', loc.pathname + loc.search); } catch { /* none */ }
  let pgn = '';
  try { pgn = decodeURIComponent(match[1]); } catch { pgn = ''; }
  /* An unreadable or empty value is still kept as '' so the page can say it could not read the game. */
  const value = pgn.length > MAX_LENGTH ? '' : pgn;
  memory = value;
  try { sessionStorage.setItem(INCOMING_KEY, value); } catch { /* blocked: kept in memory for this page */ }
  return true;
}

/**
 * The game handed in, or null. It stays until `settleIncomingGame()`: React's development mode runs a state
 * initialiser twice, and a take that cleared it would hand the second run nothing.
 */
export function takeIncomingGame(): string | null {
  let value: string | null = null;
  try { value = sessionStorage.getItem(INCOMING_KEY); } catch { /* blocked */ }
  return value ?? memory;
}

/** The review page has opened (or refused) the handed game: it is not handed again on a reload. */
export function settleIncomingGame(): void {
  memory = null;
  try { sessionStorage.removeItem(INCOMING_KEY); } catch { /* blocked */ }
}
