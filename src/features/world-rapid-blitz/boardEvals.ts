/**
 * THE EVALUATION BESIDE EACH SMALL BOARD (#1196, owner 2026-12-27: in the browser, a fixed depth, six boards within two
 * seconds). The broadcast carries no evaluation while a game is in play, so the visitor's own browser works it out: depth
 * 16, 0.9 to 1.8 seconds for six boards on a computer when all are new; later only the boards that moved.
 *
 * ITS OWN WORKER, as the champion bots have: AnalysisService's engine is taken from other tabs when a page claims it, and
 * a page left open on the boards must not take it from an analysis. Only positions not searched yet, one after the other;
 * nothing while the tab is hidden or a game is open over the boards; the engine is loaded only when there is a game in
 * play, never for a visitor who asked their browser to save data, and it goes when the boards do.
 */
import { useEffect, useRef, useState } from 'react';
import type { ReviewEval } from '@/features/game-review/reviewBoardEval';
import type { RelayBoard } from './relay';

export const EVAL_DEPTH = 16;
/** A game is searched again after this long at the earliest: the blitz boards are read every 3 s, and a phone's battery pays. */
export const EVAL_AGAIN_MS = 10_000;
const ENGINE_URL = '/stockfish/stockfish-18-lite-single.js';
/** A slow phone's first search waits for the engine's download. */
const ANSWER_MS = 60_000;

/** A position the engine can be given: eight ranks, one king each, a side to move. A broken one could stop it. */
export function playableFen(fen: string): boolean {
  const [ranks = '', side = ''] = fen.split(' ');
  return /^[1-8pnbrqkPNBRQK/]+$/.test(ranks) && ranks.split('/').length === 8 && (side === 'w' || side === 'b')
    && ranks.split('K').length === 2 && ranks.split('k').length === 2 && !/[\r\n]/.test(fen);
}

/** The last score among the engine's lines, from White's side; null when there is none (the game is over on the board). */
export function readScore(lines: string[], whiteToMove: boolean): ReviewEval | null {
  let found: RegExpExecArray | null = null;
  for (const line of lines) found = / score (cp|mate) (-?\d+)\b(?! (?:lower|upper)bound)/.exec(line) ?? found;
  if (!found) return null;
  const value = Number(found[2]) * (whiteToMove ? 1 : -1);
  if (found[1] === 'cp') return { cp: value, mate: null };
  return value === 0 ? null : { cp: value > 0 ? 10_000 : -10_000, mate: value };
}

class BoardEngine {
  private worker: Worker | null = null;
  private onLine: ((line: string) => void) | null = null;

  /** Rejects when the engine cannot start or does not answer. */
  private ask(commands: string[], until: string): Promise<string[]> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        this.worker = new Worker(ENGINE_URL);
        this.worker.onmessage = (e: MessageEvent) => { if (typeof e.data === 'string') this.onLine?.(e.data); };
      }
      const lines: string[] = [];
      const timer = setTimeout(() => reject(new Error('no answer')), ANSWER_MS);
      this.worker.onerror = () => { clearTimeout(timer); reject(new Error('engine failed')); };
      this.onLine = (line) => {
        lines.push(line);
        if (line.startsWith(until)) { clearTimeout(timer); this.onLine = null; resolve(lines); }
      };
      for (const c of commands) this.worker.postMessage(c);
    });
  }

  async evaluate(fen: string): Promise<ReviewEval | null> {
    if (!this.worker) await this.ask(['uci'], 'uciok');
    const lines = await this.ask(['ucinewgame', `position fen ${fen}`, `go depth ${EVAL_DEPTH}`], 'bestmove');
    return readScore(lines, fen.split(' ')[1] !== 'b');
  }

  close(): void {
    this.worker?.terminate();
    this.worker = null;
    this.onLine = null;
  }
}

const savesData = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
/** The game opened over the boards has an engine of its own. */
const busyElsewhere = () => document.visibilityState !== 'visible' || window.location.hash.startsWith('#game=');

/** By game: the last evaluation known, kept while the next position is searched. */
export function useBoardEvals(boards: RelayBoard[]): Map<string, ReviewEval | null> {
  const [known, setKnown] = useState(() => new Map<string, ReviewEval | null>());
  const latest = useRef(boards);
  latest.current = boards;
  const work = useRef<{ engine: BoardEngine; done: Map<string, { fen: string; at: number }>; running: boolean; off: boolean } | null>(null);

  useEffect(() => {
    if (typeof Worker === 'undefined' || savesData()) return;
    const w = { engine: new BoardEngine(), done: new Map<string, { fen: string; at: number }>(), running: false, off: false };
    work.current = w;
    return () => { w.off = true; w.engine.close(); work.current = null; };
  }, []);

  useEffect(() => {
    const w = work.current;
    if (!w || w.running) return;
    const next = () => latest.current.find((b) => {
      const last = w.done.get(b.gameId);
      return b.result === '*' && last?.fen !== b.fen && (!last || Date.now() - last.at >= EVAL_AGAIN_MS) && playableFen(b.fen);
    });
    void (async () => {
      w.running = true;
      try {
        for (let b = next(); b && !w.off && !busyElsewhere(); b = next()) {
          const { gameId, fen } = b;
          const value = await w.engine.evaluate(fen);
          if (w.off) return;
          w.done.set(gameId, { fen, at: Date.now() });
          setKnown((was) => new Map(was).set(gameId, value));
        }
      } catch {
        // No engine in this browser: the bars stay in the middle, the boards go on.
        w.off = true;
        w.engine.close();
      } finally {
        w.running = false;
      }
    })();
  }, [boards]);

  return known;
}
