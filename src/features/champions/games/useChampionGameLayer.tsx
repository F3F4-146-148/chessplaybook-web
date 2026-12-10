/**
 * The list page's side of one page per games collection (plan A3): `?game=<key>` in the address opens the game
 * layer over the list. The address rules are the shared ones (useLayerAddress): opening from the list adds a history
 * entry (Back closes the game), Previous and Next replace it, closing goes back when the game was opened here, else
 * replaces the address.
 */
import { Suspense, lazy, useCallback } from 'react';
import type { ChampionList } from './ChampionGameLayer';
import { lazyRetry } from '@/app/prerenderable';
import { intParam, useLayerAddress } from '@/features/game-layer/useLayerAddress';

/* The board, the engine and the report load when a game is first opened: the list page, which Google indexes and
   which is built into its HTML, carries none of them (plan A3, performance). */
const ChampionGameLayer = lazy(() => lazyRetry(() => import('./ChampionGameLayer').then((m) => ({ default: m.ChampionGameLayer }))));

interface Options {
  slug: string | undefined;
  list: ChampionList;
  /** Every game's key in the list's own order (ids for games, ranks for best games); empty until it loads. */
  keys: number[];
}

export function useChampionGameLayer({ slug, list, keys }: Options) {
  const { params, open, select, close } = useLayerAddress();
  const gameKey = intParam(params.get('game'));
  const ply = Number(params.get('ply'));
  const openAtPly = Number.isInteger(ply) && ply > 0 ? ply : undefined;

  // A game changes, so its opening ply no longer applies.
  const openGame = useCallback((key: number) => {
    if (Number.isInteger(key) && key >= 0) open({ game: String(key), ply: null });
  }, [open]);
  const selectGame = useCallback((key: number) => select({ game: String(key), ply: null }), [select]);
  const closeGame = useCallback(() => close(['game', 'ply']), [close]);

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
