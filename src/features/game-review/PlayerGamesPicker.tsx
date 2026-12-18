/**
 * A player's last 20 games from Lichess or Chess.com, by username, to pick ONE to review (#897, owner 2026-12-13).
 *
 * The owner's design: the list shows the last twenty finished games (ten until 2026-12-18); the player picks one; its PGN goes into the review
 * exactly as a pasted game does; "Review another game" brings the box back to pick again. Free players see only these
 * twenty; going further back is for Premium, later. The server asks the two sites (backend services/import/playerGames.ts,
 * its rules from #896); the browser never talks to them.
 *
 * The site and username are remembered in this browser only, so the list comes back without typing.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Loader2, Search } from 'lucide-react';
import env from '@/config/env';
import { logGA4Event } from '@/services/analytics';

export type PlayerSite = 'lichess' | 'chesscom';

export interface PlayerGame {
  site: PlayerSite;
  id: string;
  url: string;
  white: string;
  black: string;
  whiteElo: number | null;
  blackElo: number | null;
  result: '1-0' | '0-1' | '1/2-1/2';
  speed: string;
  timeControl: string;
  playedAt: number;
  opening: string | null;
  pgn: string;
}

const STORE_KEY = 'cp_import_player';
const SITE_NAME: Record<PlayerSite, string> = { lichess: 'Lichess', chesscom: 'Chess.com' };
/** A first visit to /game-review opens on a player to try it with, one press away (owner, 2026-12-18). */
export const EXAMPLE_PLAYER: { site: PlayerSite; username: string } = { site: 'chesscom', username: 'Javokhir_Sindarov05' };
const isExamplePlayer = (site: PlayerSite, username: string) =>
  site === EXAMPLE_PLAYER.site && username.trim().toLowerCase() === EXAMPLE_PLAYER.username.toLowerCase();
const VALID_USERNAME = /^[A-Za-z0-9_-]{2,30}$/;

export function rememberedPlayer(): { site: PlayerSite; username: string } | null {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (v && (v.site === 'lichess' || v.site === 'chesscom') && typeof v.username === 'string' && VALID_USERNAME.test(v.username)) return v;
  } catch { /* nothing remembered */ }
  return null;
}

/* The lists already read in this tab: "Review another game" shows the list again without a request. */
const lists = new Map<string, PlayerGame[]>();

/** "180+2" -> "3+2", "600" -> "10+0", "1/86400" -> "Daily". */
export function clockLabel(timeControl: string, speed: string): string {
  if (speed === 'daily' || timeControl.includes('/')) return 'Daily';
  const m = /^(\d+)(?:\+(\d+))?$/.exec(timeControl);
  if (!m) return '';
  const base = Number(m[1]);
  const minutes = base >= 60 ? String(Math.round((base / 60) * 10) / 10) : `${base}s`;
  return `${minutes}+${m[2] ?? '0'}`;
}

/** The game from the player's side: who they played and how it went. */
export function fromPlayerSide(g: PlayerGame, username: string) {
  const me = username.toLowerCase();
  const asWhite = g.white.toLowerCase() === me;
  const asBlack = !asWhite && g.black.toLowerCase() === me;
  if (!asWhite && !asBlack) return { outcome: null, opponent: `${g.white} vs ${g.black}`, opponentElo: null };
  const outcome = g.result === '1/2-1/2' ? 'Draw' : (g.result === '1-0') === asWhite ? 'Won' : 'Lost';
  return {
    outcome: outcome as 'Won' | 'Lost' | 'Draw',
    opponent: asWhite ? g.black : g.white,
    opponentElo: asWhite ? g.blackElo : g.whiteElo,
  };
}

const capital = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function PlayerGamesPicker({
  idPrefix, onPick, autoShow, autoFocus, initialUsername, example, surface,
}: {
  idPrefix: string;
  onPick: (game: PlayerGame) => void;
  /** Show the remembered player's list at once (the review's "Review another game"). */
  autoShow?: boolean;
  /** Focus the username field on opening. */
  autoFocus?: boolean;
  /** A username typed in the paste box, carried over. */
  initialUsername?: string | null;
  /** With nobody remembered, start with the example player filled in. */
  example?: boolean;
  /** Where the list is, for GA4's pick event. */
  surface: 'game_review' | 'analysis';
}) {
  const remembered = useRef(rememberedPlayer()).current;
  const start = remembered ?? (example && !initialUsername ? EXAMPLE_PLAYER : null);
  const [site, setSite] = useState<PlayerSite>(start?.site ?? 'lichess');
  const [username, setUsername] = useState(initialUsername ?? start?.username ?? '');
  /* The example is nobody's own name: a press in the field selects it, so typing replaces it, and it is not carried to
     the other site. */
  const isExample = isExamplePlayer(site, username);
  const startedOnExample = useRef(isExample).current;
  const selectExample = () => { if (isExample) nameRef.current?.select(); };
  const nameRef = useRef<HTMLInputElement>(null);
  /* After the frame, as the paste box does: the panel around it takes focus first. */
  useEffect(() => {
    if (!autoFocus) return;
    const id = requestAnimationFrame(() => nameRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [autoFocus]);
  const [games, setGames] = useState<PlayerGame[] | null>(null);
  const [shownFor, setShownFor] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const asked = useRef(0);

  /* Every press lands visibly on the list (owner, 2026-12-13: with the list already loaded a press changed nothing, so
     he kept pressing): the list scrolled into view if it is not, then shown again with a short glow. */
  const listRef = useRef<HTMLDivElement>(null);
  const [shownTimes, setShownTimes] = useState(0);
  const landOnList = () => {
    setShownTimes((n) => n + 1);
    requestAnimationFrame(() => {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const el = listRef.current;
      if (!el) return;
      /* Only when its first rows are not in sight; then its top is brought up (never its bottom, which would push
         the box away above a tall list). */
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    });
  };
  /* The list on screen is this site and username's: the button then says where the games are. */
  const listIsCurrent = !!games && !loading && shownFor.toLowerCase() === username.trim().toLowerCase();

  const show = async (s: PlayerSite = site, name: string = username.trim()) => {
    if (!VALID_USERNAME.test(name)) {
      setError(name ? 'That is not a username. Check it and try again.' : `Type a ${SITE_NAME[s]} username first.`);
      return;
    }
    const key = `${s}:${name.toLowerCase()}`;
    const ask = ++asked.current;
    setError(null);
    let list = lists.get(key);
    if (!list) {
      setLoading(true);
      try {
        const res = await fetch(`${env.apiBaseUrl}/api/import/games/${s}/${encodeURIComponent(name)}`);
        const body = await res.json().catch(() => null);
        if (!res.ok) throw new Error(body?.error || `Could not reach ${SITE_NAME[s]}. Try again, or paste the PGN.`);
        list = Array.isArray(body?.games) ? (body.games as PlayerGame[]) : [];
        lists.set(key, list);
      } catch (err) {
        if (ask !== asked.current) return;
        setLoading(false);
        setGames(null);
        setError(err instanceof Error ? err.message : `Could not reach ${SITE_NAME[s]}. Try again, or paste the PGN.`);
        logGA4Event({ name: 'game_import_list', params: { site: s, state: 'failed' } });
        return;
      }
    }
    if (ask !== asked.current) return;
    setLoading(false);
    setGames(list);
    setShownFor(name);
    if (list.length) landOnList();
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ site: s, username: name })); } catch { /* private mode */ }
    logGA4Event({ name: 'game_import_list', params: { site: s, state: !list.length ? 'empty' : isExamplePlayer(s, name) ? 'example' : 'shown' } });
  };

  useEffect(() => {
    if (autoShow && remembered) void show(remembered.site, remembered.username);
    // Once, on opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickSite = (s: PlayerSite) => {
    if (s === site) return;
    asked.current++;
    if (isExample) setUsername('');
    setSite(s);
    setGames(null);
    setError(null);
    setLoading(false);
  };

  /* Kept while a name is typed over the example, so the box does not shrink under the reader's finger. */
  const showHint = startedOnExample && site === EXAMPLE_PLAYER.site && !error && !games;

  return (
    <div className="player-games">
      <div className="player-games-sites" role="radiogroup" aria-label="Site">
        {(['lichess', 'chesscom'] as const).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={site === s}
            className={`player-games-site${site === s ? ' is-on' : ''}`} onClick={() => pickSite(s)}>
            {SITE_NAME[s]}
          </button>
        ))}
      </div>
      <form className="player-games-ask" onSubmit={(e) => { e.preventDefault(); if (listIsCurrent && games!.length) landOnList(); else void show(); }}>
        <label htmlFor={`${idPrefix}-username`} className="sr-only">Any player's {SITE_NAME[site]} username</label>
        <input
          ref={nameRef} id={`${idPrefix}-username`} value={username} autoComplete="off" spellCheck={false} maxLength={30}
          onChange={(e) => { setUsername(e.target.value); setError(null); }}
          onFocus={selectExample} onClick={selectExample}
          placeholder="Any player's username" className="game-review-input player-games-username"
          aria-describedby={error ? `${idPrefix}-games-error` : undefined}
        />
        <button type="submit" className="home-btn home-btn-gold" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            : listIsCurrent && games!.length ? <ArrowDown key={shownTimes} className="h-4 w-4 player-games-arrow" aria-hidden />
            : <Search className="h-4 w-4" aria-hidden />}
          {loading ? 'Finding the games' : listIsCurrent && games!.length ? 'The games are below' : 'Show games'}
        </button>
      </form>
      {showHint && <p className="game-review-text">Try it with world champion Javokhir Sindarov's games, or type your own username.</p>}
      <p id={`${idPrefix}-games-error`} role="alert" className={showHint ? 'sr-only' : 'game-review-error'}>{error ?? ''}</p>
      {games && !loading && (
        games.length === 0 ? (
          <p className="game-review-text">No finished games found for {shownFor} on {SITE_NAME[site]}.</p>
        ) : (
          <div ref={listRef} key={shownTimes} className="player-games-shown">
            <p className="game-review-text">{shownFor}'s last {games.length} games. Pick one to review.</p>
            <ul className="player-games-list">
              {games.map((g) => {
                const side = fromPlayerSide(g, shownFor);
                const clock = clockLabel(g.timeControl, g.speed);
                const kind = [capital(g.speed === 'daily' ? '' : g.speed), clock].filter(Boolean).join(' ');
                const date = new Date(g.playedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
                return (
                  <li key={g.id}>
                    <button type="button" className="player-games-row" onClick={() => {
                      logGA4Event({ name: 'game_import_picked', params: { site: g.site, surface } });
                      onPick(g);
                    }}>
                      <span className="player-games-line">
                        {side.outcome && <span className={`player-games-outcome is-${side.outcome.toLowerCase()}`}>{side.outcome}</span>}
                        <span className="player-games-opponent">
                          {side.outcome ? 'vs ' : ''}{side.opponent}{side.opponentElo ? ` (${side.opponentElo})` : ''}
                        </span>
                        <span className="player-games-date">{date}</span>
                      </span>
                      <span className="player-games-detail">{[kind, g.opening].filter(Boolean).join(' · ')}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )
      )}
    </div>
  );
}
