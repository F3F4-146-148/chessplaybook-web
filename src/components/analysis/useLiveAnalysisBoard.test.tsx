/**
 * #732: a move played after stepping back on /analysis's live board was lost
 * (the history gained it, the board did not), so the other side's pieces would
 * not drop and every Back threw "Invalid move" replaying the history.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { Chess } from 'chess.js';
import type { ReactNode } from 'react';

const boardProps: { current: Record<string, any> } = { current: {} };
const controlProps: { current: Record<string, any> } = { current: {} };

vi.mock('@/components/chess/ChessBoard', () => ({
  ChessBoard: (props: Record<string, any>) => {
    boardProps.current = props;
    return null;
  },
}));
vi.mock('@/components/chess/BoardControls', () => ({
  BoardControls: (props: Record<string, any>) => {
    controlProps.current = props;
    return null;
  },
}));
vi.mock('@/components/chess/useBoardStepInput', () => ({ useBoardStepInput: () => () => {} }));

import { useLiveAnalysisBoard } from './useLiveAnalysisBoard';

let positions: string[] = [];
let pgnOf: () => string = () => '';
const record = (fen: string) => { positions.push(fen); }; // stable, like the page's setLiveFen

function Host({ initialFen }: { initialFen?: string }) {
  const { board, toolbar, pgn } = useLiveAnalysisBoard({
    initialFen,
    onPositionChange: record,
  });
  pgnOf = pgn;
  return <>{board as ReactNode}{toolbar as ReactNode}</>;
}

const play = (from: string, to: string) => act(() => { boardProps.current.onMove(from, to); });
const back = () => act(() => { controlProps.current.onBack(); });
const forward = () => act(() => { controlProps.current.onForward(); });
const fenAfter = (...sans: string[]) => {
  const c = new Chess();
  for (const s of sans) c.move(s);
  return c.fen();
};

describe('useLiveAnalysisBoard (#732)', () => {
  beforeEach(() => { positions = []; boardProps.current = {}; controlProps.current = {}; });

  it('a move played after stepping back goes on the board and replaces the rest of the line', () => {
    render(<Host />);
    play('e2', 'e4');
    play('e7', 'e5');
    play('g1', 'f3');
    back(); // e4 e5 on the board
    play('f1', 'c4'); // a different third move

    expect(boardProps.current.fen).toBe(fenAfter('e4', 'e5', 'Bc4'));
    expect(boardProps.current.turnColor).toBe('black');
    // Black's pieces can move now (the report: they would not drop).
    expect(boardProps.current.dests.get('b8')).toEqual(expect.arrayContaining(['c6']));

    play('b8', 'c6');
    expect(boardProps.current.fen).toBe(fenAfter('e4', 'e5', 'Bc4', 'Nc6'));

    // Back walks the new line without throwing.
    expect(() => { back(); back(); back(); back(); }).not.toThrow();
    expect(boardProps.current.fen).toBe(new Chess().fen());
    back(); // nothing before the start
    expect(boardProps.current.fen).toBe(new Chess().fen());
    forward(); forward(); forward();
    expect(boardProps.current.fen).toBe(fenAfter('e4', 'e5', 'Bc4'));
    expect(pgnOf()).toContain('1. e4 e5 2. Bc4 Nc6');
  });

  it('a held Back (repeated calls before a re-render) never steps from a stale ply', () => {
    render(<Host />);
    play('e2', 'e4');
    play('e7', 'e5');
    play('g1', 'f3');
    const onBack = controlProps.current.onBack;
    act(() => { onBack(); onBack(); }); // the same handler twice, as a hold-to-repeat timer does
    expect(boardProps.current.fen).toBe(fenAfter('e4'));
  });

  it('works from a linked position (Full analysis opens a game position)', () => {
    const start = fenAfter('d4', 'd5', 'c4');
    render(<Host initialFen={start} />);
    play('d5', 'c4');
    back();
    play('e7', 'e6');
    play('b1', 'c3');
    expect(() => { back(); back(); forward(); }).not.toThrow();
    const c = new Chess(start);
    c.move('e6');
    expect(boardProps.current.fen).toBe(c.fen());
    expect(positions[positions.length - 1]).toBe(c.fen());
  });
});
