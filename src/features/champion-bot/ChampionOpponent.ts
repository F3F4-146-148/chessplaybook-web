/**
 * A champion bot on /play (#654, plan D2): his own move from his book while the game is in positions he reached
 * in 3+ of his classical games; after that the engine's 12 candidates, Maia-1 1900's probabilities and the frozen
 * chooser (chooser.ts). At full strength it plays the chooser's most likely move.
 *
 * What the tests measured (CHAMPION_BOT_STYLE_MODEL_ANALYSIS section 12): the chooser picks the champion's own
 * move more often than the engine alone, for all five champions, with one shared set of weights. It is not his
 * personal style past the book: the same weights serve every champion.
 */
import { MaiaOpponent } from '@/features/master/maia/MaiaOpponent';
import type { GameHistory } from '@/features/master/maia/encode';
import { ChampionSearch } from './championSearch';
import { chooseMove, chooserProbabilities, type Candidate } from './chooser';

export type ChampionSlug = 'fischer' | 'carlsen' | 'sindarov';

const BOOKS: Record<ChampionSlug, () => Promise<{ default: Record<string, string> }>> = {
  fischer: () => import('./books/fischer.json'),
  carlsen: () => import('./books/carlsen.json'),
  sindarov: () => import('./books/sindarov.json'),
};

/** A FEN's first four fields with no en passant square: the book's key (no book position has one). */
export function bookKey(fen: string): string {
  const [board, turn, castling] = fen.split(' ');
  return `${board} ${turn} ${castling} -`;
}

export interface ChampionMove {
  uci: string;
  source: 'book' | 'chooser';
  /** The chooser's candidates and their probabilities; empty for a book move. */
  candidates: Array<Candidate & { p: number }>;
}

export class ChampionOpponent {
  private readonly search = new ChampionSearch();
  private readonly maia = new MaiaOpponent(1900);
  private book: Record<string, string> | null = null;
  private loading: Promise<void> | null = null;

  constructor(readonly champion: ChampionSlug) {}

  ready(): Promise<void> {
    this.loading ??= Promise.all([
      BOOKS[this.champion]().then((m) => { this.book = m.default; }),
      this.search.init(),
      this.maia.ready(),
    ]).then(() => undefined);
    return this.loading;
  }

  /** His move in the position `fen`, reached by `history` (Maia reads the history, the engine the FEN). */
  async getMove(fen: string, history: GameHistory): Promise<ChampionMove> {
    await this.ready();
    const fromBook = this.book?.[bookKey(fen)];
    if (fromBook) {
      if (import.meta.env.DEV) console.info(`[champion] ${this.champion} book ${fromBook}`);
      return { uci: fromBook, source: 'book', candidates: [] };
    }
    const started = performance.now();
    const [candidates, evaluation] = await Promise.all([this.search.search(fen), this.maia.evaluate(history)]);
    const maia = Object.fromEntries(evaluation.moves.map((m) => [m.uci, m.p]));
    const uci = chooseMove(candidates, maia);
    if (!uci) throw new Error('No candidates from the engine');
    const p = chooserProbabilities(candidates, maia);
    const scored = candidates.map((c, i) => ({ ...c, p: p[i] }));
    // On the dev server only: what he chose and from what, to read while the owner plays him (plan D4).
    if (import.meta.env.DEV) {
      console.info(`[champion] ${this.champion} chooser ${uci} in ${Math.round(performance.now() - started)} ms`,
        scored.slice(0, 5).map((c) => `${c.uci} ${c.cp} ${(c.p * 100).toFixed(0)}%`).join(', '));
    }
    return { uci, source: 'chooser', candidates: scored };
  }

  dispose(): void {
    this.search.dispose();
    this.maia.dispose();
  }
}
