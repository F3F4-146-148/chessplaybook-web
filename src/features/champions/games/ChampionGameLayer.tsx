/**
 * ONE PAGE PER GAMES COLLECTION (2026-12-10, plan ONE_PAGE_PER_GAMES_COLLECTION A3).
 *
 * A champion's game opens over its list page, at the list's own address with `?game=<key>`: the id of a game
 * (`/champions/:name/games`) or the rank of a best game (`/champions/:name/best-games`). There is no address per
 * game any more: about 42,000 of them were served the app's shell and reached Google as copies of the homepage
 * (SEO_RANKING_SLIP_2026-12-09_ANALYSIS F1). The list stays the page Google indexes; this layer is a view of it, so
 * it sets no title, canonical or robots tag of its own.
 *
 * The layer fills the window below the nav, as the game page did (a board page fits the window), and closes with
 * Escape, its Close row or Back (the list page owns the history entries).
 */
import { useEffect, useRef, useState } from 'react';
import type { PgnGame } from '@/types/chess';
import { backendAPIClient } from '@/services/BackendAPIClient';
import { GameViewerWorkspace, sideResult, type ViewerGoTo } from '@/components/game-viewer/GameViewerWorkspace';
import { logGA4Event } from '@/services/analytics';
import { gamePgnFileName, pgnTagDate } from '@/features/games/gamePgn';

export type ChampionList = 'games' | 'best-games';

/** "1954.11.23" stays; "1954.??.??" reads "1954". */
function readableDate(date: string | undefined): string | undefined {
  if (!date) return undefined;
  const parts = date.split('.').filter((p) => p && !p.includes('?'));
  return parts.length ? parts.join('.') : undefined;
}

function eloOf(value: string | undefined): number | undefined {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

async function loadGame(slug: string, list: ChampionList, key: number): Promise<PgnGame> {
  if (list === 'games') return backendAPIClient.getGame(key);
  const best = await backendAPIClient.getBestGameByIndex(slug, key - 1);
  return {
    pgn: best.pgn,
    metadata: {
      playerName: slug,
      event: best.event || '', site: best.site || '', date: best.date || '', round: best.round || '',
      white: best.whitePlayer, black: best.blackPlayer, result: best.result || '',
      whiteElo: best.whiteElo?.toString() || '', blackElo: best.blackElo?.toString() || '',
      eco: best.ecoCode || '', opening: best.openingName || '',
    },
  };
}

interface Props {
  slug: string;
  list: ChampionList;
  /** The game's id (games) or rank (best games). */
  gameKey: number;
  /** Its place in the champion's list (0-based), for the engagement events; -1 when the list has not loaded. */
  position: number;
  /** The keys of the games before and after it in the list, when there are any. */
  previousKey?: number;
  nextKey?: number;
  /** `?ply=` from the address: open the board after that many half-moves. */
  openAtPly?: number;
  onSelect: (key: number) => void;
  onClose: () => void;
}

export function ChampionGameLayer({ slug, list, gameKey, position, previousKey, nextKey, openAtPly, onSelect, onClose }: Props) {
  const [game, setGame] = useState<PgnGame | null>(null);
  const [failed, setFailed] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);
  const visited = useRef<Set<string>>(new Set());
  const fired5plus = useRef(false);

  useEffect(() => {
    let current = true;
    setGame(null);
    setFailed(false);
    visited.current = new Set();
    fired5plus.current = false;
    loadGame(slug, list, gameKey).then(
      (g) => {
        if (!current) return;
        setGame(g);
        logGA4Event({
          name: 'champion_game_opened',
          params: { champion: slug, game_index: position, from_best_games: list === 'best-games', game_id: gameKey },
        });
      },
      () => { if (current) setFailed(true); },
    );
    return () => { current = false; };
    // `position` is read when the game arrives; a new key is a new game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, list, gameKey]);

  // The page under the layer does not scroll while it is open; Escape closes it; focus starts in it.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    layerRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  const onPositionChange = (fen: string) => {
    if (!fen || fired5plus.current) return;
    visited.current.add(fen);
    if (visited.current.size >= 5) {
      fired5plus.current = true;
      logGA4Event({ name: 'move_played_5plus', params: { champion: slug, game_index: position } });
    }
  };

  const meta = game?.metadata;
  const label = meta ? `${meta.white} vs ${meta.black}` : 'Game';
  const goTo: ViewerGoTo[] = [
    ...(previousKey !== undefined ? [{ label: 'Previous game', onClick: () => onSelect(previousKey), direction: 'back' as const }] : []),
    ...(nextKey !== undefined ? [{ label: 'Next game', onClick: () => onSelect(nextKey), direction: 'forward' as const }] : []),
    { label: list === 'best-games' ? 'Back to the best games' : 'Back to all games', onClick: onClose, direction: 'back' as const },
  ];

  return (
    <div
      ref={layerRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="fixed inset-x-0 bottom-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-background outline-none"
      style={{ top: 'var(--nav-block)' }}
    >
      <h2 className="sr-only">{label}</h2>
      {!game ? (
        <div className="flex h-full items-center justify-center text-muted-foreground" role="status">
          {failed ? (
            <span>
              This game could not be loaded.{' '}
              <button type="button" className="text-link underline" onClick={onClose}>Back to the list</button>
            </span>
          ) : 'Loading the game...'}
        </div>
      ) : (
        <GameViewerWorkspace
          key={`${list}/${gameKey}`}
          pgn={game.pgn}
          info={{
            headline: meta!.event || 'Game',
            lines: [
              [readableDate(meta!.date), meta!.round && `Round ${meta!.round}`].filter(Boolean).join(' · '),
              [meta!.eco, meta!.opening].filter(Boolean).join(' · '),
            ],
            status: meta!.result || '*',
          }}
          players={{
            white: { name: meta!.white, rating: eloOf(meta!.whiteElo), detail: sideResult('white', meta!.result) },
            black: { name: meta!.black, rating: eloOf(meta!.blackElo), detail: sideResult('black', meta!.result) },
          }}
          goTo={goTo}
          initialPly={openAtPly ?? 'start'}
          review={{
            gameResult: meta!.result === '1-0' ? 'white' : meta!.result === '0-1' ? 'black' : 'draw',
            metadata: {
              playerName: '', white: meta!.white || '', black: meta!.black || '', result: meta!.result || '',
              event: meta!.event || '', site: '', date: meta!.date || '', eco: meta!.eco, opening: meta!.opening,
            },
          }}
          analyticsSurface="champion_game"
          boardLabel={`Chess board, ${meta!.white} against ${meta!.black}`}
          onPositionChange={onPositionChange}
          pgnExport={{ fileName: gamePgnFileName(meta!.white || 'white', meta!.black || 'black', pgnTagDate(game.pgn)), mode: 'champion', surface: 'champion_game' }}
        />
      )}
    </div>
  );
}
