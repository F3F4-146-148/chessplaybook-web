/**
 * The two sites a player's games are read from, and the player remembered in this browser. Apart from the picker so the
 * home page's "Review your last game" (#1319) can use them without loading the picker.
 */
export type PlayerSite = 'lichess' | 'chesscom';
export interface Player { site: PlayerSite; username: string }

export const PLAYER_STORE_KEY = 'cp_import_player';
export const SITE_NAME: Record<PlayerSite, string> = { lichess: 'Lichess', chesscom: 'Chess.com' };
export const VALID_USERNAME = /^[A-Za-z0-9_-]{2,30}$/;

export function rememberedPlayer(): Player | null {
  try {
    const v = JSON.parse(localStorage.getItem(PLAYER_STORE_KEY) || 'null');
    if (v && (v.site === 'lichess' || v.site === 'chesscom') && typeof v.username === 'string' && VALID_USERNAME.test(v.username)) return v;
  } catch { /* nothing remembered */ }
  return null;
}

/** What is wrong with a typed name, in words, or null. */
export function usernameProblem(site: PlayerSite, name: string): string | null {
  if (VALID_USERNAME.test(name)) return null;
  return name ? 'That is not a username. Check it and try again.' : `Type a ${SITE_NAME[site]} username first.`;
}
