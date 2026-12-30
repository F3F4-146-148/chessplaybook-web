import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Chess } from 'chess.js';
import { EXAMPLE_FEN, EXAMPLE_LINE, ExplanationExample } from './ExplanationExample';

vi.mock('@/components/chess/ChessBoard', () => ({ ChessBoard: () => null }));

describe('ExplanationExample', () => {
  it('shows the position its moves reach', () => {
    const game = new Chess();
    EXAMPLE_LINE.split(' ').forEach((m) => game.move(m));
    expect(game.fen()).toBe(EXAMPLE_FEN);
  });

  it('starts on the first reason, and a press selects another', () => {
    render(<ExplanationExample />);
    const reasons = screen.getAllByRole('button');
    expect(reasons).toHaveLength(6);
    expect(reasons[0]).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(reasons[4]);
    expect(reasons[4]).toHaveAttribute('aria-pressed', 'true');
    expect(reasons[0]).toHaveAttribute('aria-pressed', 'false');
  });
});
