/**
 * The list page's side of one page per games collection (plan A3): `?game=<key>` in the address opens the game
 * layer over the list. Opening from the list adds a history entry (Back closes the game), Previous and Next replace
 * it, and closing goes back when the entry before is this list without a game, else replaces the address.
 */
import { Suspense, lazy, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { ChampionList } from './ChampionGameLayer';
import { lazyRetry } from '@/app/prerenderable';

/* The board, the engine and the report load when a game is first opened: the list page, which Google indexes and
   which is built into its HTML, carries none of them (plan A3, performance). */
const ChampionGameLayer = lazy(() => lazyRetry(() => import('./ChampionGameLayer').then((m) => ({ default: m.ChampionGameLayer }))));

interface Options {
  slug: string | undefined;
  list: ChampionList;
  /** Every game's key in the list's own order (ids for games, ranks for best games); empty until it loads. */
  keys: number[];
}

const OPENED_FROM_LIST = 'openedFromList';

export function useChampionGameLayer({ slug, list, keys }: Options) {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const raw = params.get('game');
  const gameKey = raw !== null && /^\d+$/.test(raw) ? Number(raw) : null;
  const ply = Number(params.get('ply'));
  const openAtPly = Number.isInteger(ply) && ply > 0 ? ply : undefined;

  const addressWith = useCallback((key: number | null) => {
    const next = new URLSearchParams(location.search);
    if (key === null) next.delete('game'); else next.set('game', String(key));
    next.delete('ply');
    const query = next.toString();
    return `${location.pathname}${query ? `?${query}` : ''}`;
  }, [location.pathname, location.search]);

  const openGame = useCallback((key: number) => {
    if (!Number.isInteger(key) || key < 0) return;
    navigate(addressWith(key), { state: { [OPENED_FROM_LIST]: true } });
  }, [navigate, addressWith]);

  const selectGame = useCallback((key: number) => {
    navigate(addressWith(key), { replace: true, state: location.state });
  }, [navigate, addressWith, location.state]);

  const closeGame = useCallback(() => {
    const fromList = (location.state as Record<string, unknown> | null)?.[OPENED_FROM_LIST] === true;
    if (fromList) navigate(-1);
    else navigate(addressWith(null), { replace: true });
  }, [navigate, addressWith, location.state]);

  const position = gameKey === null ? -1 : keys.indexOf(gameKey);
  const layer = slug && gameKey !== null ? (
    <Suspense fallback={null}>
    <ChampionGameLayer
      slug={slug}
      list={list}
      gameKey={gameKey}
      position={position}
      previousKey={position > 0 ? keys[position - 1] : undefined}
      nextKey={position >= 0 && position + 1 < keys.length ? keys[position + 1] : undefined}
      openAtPly={openAtPly}
      onSelect={selectGame}
      onClose={closeGame}
    />
    </Suspense>
  ) : null;

  return { openGame, layer };
}
