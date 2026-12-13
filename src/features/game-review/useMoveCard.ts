/**
 * #761 E2: the card of the move on the board (owner, 2026-12-09). The browser grades (rule R1): the Game report's class
 * and best move, and for a mistake its own short search of the position after the move, whose line says what the
 * move allowed. The server words it (`fetchMoveCard`). One card per move, kept for the review's life; a step away
 * aborts the request in flight, and a quick run through the moves asks only for the move it stops on.
 */
import { useEffect, useRef, useState } from 'react';
import { analysisService } from '@/services/AnalysisService';
import type { ClassifiedMove } from '@/services/GameAnalysisService';
import { fetchMoveCard, type CardClass, type MoveCardData } from './moveCardApi';

/** The pause before asking, so holding the arrow key asks once, where it stops. */
const SETTLE_MS = 250;
/** A mistake's search of the position after it, as the guided game's confirmation search. */
const SEARCH_MS = 1000;
/** The report stores a forced mate as +-10000 (White's side, GameAnalysisService); anything near it is a mate. */
const MATE_FLOOR = 9000;

export function cardClassOf(c: ClassifiedMove['classification']): CardClass {
  if (c === 'inaccuracy') return 'inaccuracy';
  if (c === 'mistake' || c === 'blunder' || c === 'severe_blunder') return 'mistake';
  return 'good';
}

export type MoveCardState =
  | { status: 'none' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; card: MoveCardData };

export function useMoveCard({ ply, moves, classified, fenAfter, enabled }: {
  ply: number;
  moves: string[];
  classified: ClassifiedMove | undefined;
  fenAfter: string;
  enabled: boolean;
}): MoveCardState {
  const cache = useRef(new Map<number, MoveCardData>());
  /* The state is kept with the move it belongs to: on a step, the render before the effect runs must not show the
     previous move's card under the new move's name. */
  const [held, setHeld] = useState<{ ply: number; state: MoveCardState }>({ ply: -2, state: { status: 'none' } });
  const setState = (state: MoveCardState) => setHeld({ ply, state });

  useEffect(() => {
    if (!enabled || ply < 0 || !classified) { setState({ status: 'none' }); return; }
    const kept = cache.current.get(ply);
    if (kept) { setState({ status: 'ready', card: kept }); return; }
    setState({ status: 'loading' });
    const ctl = new AbortController();
    const timer = window.setTimeout(async () => {
      const cls = cardClassOf(classified.classification);
      const best = classified.isBestMove ? undefined : classified.bestMove || undefined;
      let pv: string[] | undefined;
      let mateForOpponent = false;
      if (cls === 'mistake') {
        const s = await analysisService.searchScore(fenAfter, SEARCH_MS, SEARCH_MS + 1500);
        if (ctl.signal.aborted) return;
        pv = s?.pv;
        mateForOpponent = !!s && s.mate !== null && s.mate > 0;
      }
      /* #874: the report scores a forced mate for the mover after this move (Opera Game, 16.Qb8+): the same short search
         gives the mating line, which the server checks and says first. */
      let mateLine: string[] | undefined;
      const forMover = ply % 2 === 0 ? classified.evalAfter : -classified.evalAfter;
      if (cls !== 'mistake' && forMover >= MATE_FLOOR) {
        const s = await analysisService.searchScore(fenAfter, SEARCH_MS, SEARCH_MS + 1500);
        if (ctl.signal.aborted) return;
        if (s && s.mate !== null && s.mate < 0) mateLine = s.pv;
      }
      const card = await fetchMoveCard({ moves: moves.slice(0, ply + 1), cls, best, pv, mateForOpponent, mateLine }, ctl.signal);
      if (ctl.signal.aborted) return;
      if (!card) { setState({ status: 'error' }); return; }
      cache.current.set(ply, card);
      setState({ status: 'ready', card });
    }, SETTLE_MS);
    return () => { ctl.abort(); window.clearTimeout(timer); };
  }, [enabled, ply, classified, fenAfter, moves]);

  if (!enabled || ply < 0 || !classified) return { status: 'none' };
  if (held.ply === ply) return held.state;
  const kept = cache.current.get(ply);
  return kept ? { status: 'ready', card: kept } : { status: 'loading' };
}
