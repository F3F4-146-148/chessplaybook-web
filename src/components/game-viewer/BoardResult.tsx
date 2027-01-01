/**
 * THE RESULT ON THE BOARD (owner, 2026-12-27: on a phone the moves and the result are below the fold, and a live game
 * ended in a draw unseen). `EndCard` comes over the board when a game ends while it is being watched and stays until it
 * is closed or a move is stepped to. `KingResults` stays on the final position: 1, 0 or ½ at each king. `ResultPoints`
 * is the same on the players' lines, at every move.
 */
import { X } from 'lucide-react';

export type GameResult = '1-0' | '0-1' | '1/2-1/2';

const POINTS: Record<GameResult, { white: string; black: string; score: string }> = {
  '1-0': { white: '1', black: '0', score: '1-0' },
  '0-1': { white: '0', black: '1', score: '0-1' },
  '1/2-1/2': { white: '\u00bd', black: '\u00bd', score: '\u00bd-\u00bd' },
};

/** The king's column and row on the drawn board, from its top left corner. */
export function kingAt(fen: string, side: 'white' | 'black', orientation: 'white' | 'black'): { col: number; row: number } | null {
  const rows = fen.split(' ')[0].split('/');
  for (let row = 0; row < rows.length; row++) {
    let col = 0;
    for (const c of rows[row]) {
      if (c === (side === 'white' ? 'K' : 'k')) return orientation === 'white' ? { col, row } : { col: 7 - col, row: 7 - row };
      col += /\d/.test(c) ? Number(c) : 1;
    }
  }
  return null;
}

const TONE: Record<string, string> = {
  '1': 'bg-success text-success-foreground',
  '0': 'bg-destructive text-destructive-foreground',
  '\u00bd': 'bg-card text-foreground',
};

/** One side's points, on the player's line. */
export function ResultPoints({ result, side }: { result: GameResult; side: 'white' | 'black' }) {
  const points = POINTS[result][side];
  return <span className={`inline-flex h-[1.5em] w-[1.5em] items-center justify-center rounded-full border border-border font-bold leading-none ${TONE[points]}`} data-result-points>{points}</span>;
}

export function KingResults({ fen, orientation, result }: { fen: string; orientation: 'white' | 'black'; result: GameResult }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 [container-type:inline-size]" aria-hidden data-king-results>
      {(['white', 'black'] as const).map((side) => {
        const at = kingAt(fen, side, orientation);
        if (!at) return null;
        const points = POINTS[result][side];
        // The square's top right corner, kept on the board at its edges.
        return (
          <span
            key={side}
            className={`absolute flex items-center justify-center rounded-full border border-background font-bold leading-none shadow-md ${TONE[points]}`}
            style={{ width: '6cqw', height: '6cqw', fontSize: '4cqw', left: `${Math.min(at.col * 12.5 + 8, 94)}%`, top: `${Math.max(at.row * 12.5 - 1.5, 0)}%` }}
          >
            {points}
          </span>
        );
      })}
    </div>
  );
}

/** `review`: the game's review, one press away at the moment it ends (#1308). */
export function EndCard({ result, white, black, onClose, review }: { result: GameResult; white: string; black: string; onClose: () => void; review?: { label: string; onOpen: () => void } }) {
  const winner = result === '1-0' ? white : result === '0-1' ? black : null;
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-4" onClick={onClose} data-end-card>
      <div className="relative w-full max-w-[17rem] rounded-xl border border-border bg-card py-4 text-center shadow-2xl">
        <div className="px-10" role="status">
        <p className="text-3xl font-bold tabular-nums text-foreground">{POINTS[result].score}</p>
        <p className="mt-1 text-base font-semibold text-foreground">{winner ? `${winner} won` : 'The game is a draw'}</p>
        </div>
        {review && (
          <button type="button" onClick={(e) => { e.stopPropagation(); review.onOpen(); }} data-end-card-review
            className="mx-auto mt-3 inline-flex min-h-11 items-center justify-center rounded-md border border-primary/60 bg-primary/10 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-primary/20">
            {review.label}
          </button>
        )}
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-1 top-1 inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
