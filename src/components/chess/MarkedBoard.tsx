/**
 * A board with marks, read and not played (shared since 2026-12-08: the match recaps and the champion pages' chapters).
 */
import { useMemo } from 'react';
import type { Key } from '@lichess-org/chessground/types';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { reasonBrushes } from '@/features/openings/reasonBoardMarks';
import { GIFT_BADGE_SVG } from '@/features/world-championship/recaps/giftIcon';

export interface BoardMarks {
  fen: string;
  lastMove?: [string, string];
  arrows?: Array<[string, string]>;
  badge?: { square: string; text: string };
}

/* An arrow's colour is the side whose piece it moves: the piece on its start square (a move to come, 13...bxc4), else
   the piece on its end square (the move just played, 31...Qd2, owner 2026-11-29), else the side to move. */
function arrowSide(fen: string, from: string, to: string, fallback: 'white' | 'black'): 'white' | 'black' {
  const rows = fen.split(' ')[0].split('/');
  const pieceAt = (sq: string): string | undefined => {
    let file = 0;
    for (const c of rows[8 - Number(sq[1])]) {
      if (/\d/.test(c)) file += Number(c);
      else if (file++ === sq.charCodeAt(0) - 97) return c;
    }
    return undefined;
  };
  const p = pieceAt(from) ?? pieceAt(to);
  return p ? (p === p.toUpperCase() ? 'white' : 'black') : fallback;
}

/* The badge in a square's corner, drawn by chessground in the square's own 0-100 box (the wrong-move cross's way). */
function badgeSvg(text: string): string {
  // a gift (game 5's queen trade): a white disc with a gold ring and the gift inside
  if (text === 'gift') {
    return GIFT_BADGE_SVG;
  }
  const safe = text.replace(/[^!?+=#]/g, '');
  // a guide colours the sign of a bad move by its grade (chessboard.css); elsewhere the badge keeps its one colour
  const grade = ({ '?!': 'inaccuracy', '?': 'mistake', '??': 'blunder' } as Record<string, string>)[safe];
  return `<circle class="recap-badge"${grade ? ` data-grade="${grade}"` : ''} cx="76" cy="24" r="27" stroke-width="5"/>`
    + `<text class="recap-badge-text" x="76" y="35" text-anchor="middle" font-size="32" font-weight="800">${safe}</text>`;
}

/* A recap's board with the marks of the Shorts (owner, 2026-11-29): the move that led here with its landing square
   strong and its starting square soft, in the colour of the side that moved (White blue, Black red), arrows in the
   colour of the piece they move (the opening trainer's marks, a knight's move drawn as an L), and a corner badge. */
export function MarkedBoard({ fen, lastMove, arrows, badge }: BoardMarks) {
  const brushes = useMemo(() => reasonBrushes(), []);
  const mover = fen.split(' ')[1] === 'b' ? 'black' : 'white';
  const shapes = [
    ...(arrows ?? []).map(([from, to]) => ({ orig: from as Key, dest: to as Key, brush: `mark-${arrowSide(fen, from, to, mover)}` })),
    ...(badge ? [{ orig: badge.square as Key, brush: '', customSvg: { html: badgeSvg(badge.text) } }] : []),
  ];
  const moved = mover === 'white' ? 'black' : 'white';
  const squareClasses = useMemo(() => {
    const m = new Map<Key, string>();
    if (lastMove) {
      m.set(lastMove[0] as Key, `reason-mark-soft-${moved}`);
      m.set(lastMove[1] as Key, `reason-mark-${moved}`);
    }
    return m;
  }, [lastMove, moved]);
  /* Coordinates on (a reader could not tell the squares apart, 2026-12-02): `.recap-diagram` places them in the
     squares' corners at any board size (chessboard.css). */
  return (
    <div className="recap-diagram">
      <ChessBoard fen={fen} squareClasses={squareClasses} shapes={shapes} brushes={brushes} viewOnly coordinates className="w-full aspect-square" />
    </div>
  );
}

