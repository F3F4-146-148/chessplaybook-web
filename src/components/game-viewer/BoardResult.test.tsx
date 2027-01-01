import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { EndCard, KingResults, kingAt } from './BoardResult';

afterEach(cleanup);
const FEN = '6k1/8/8/8/8/8/8/K7 w - - 0 1';

it('finds the kings from either side of the board', () => {
  expect(kingAt(FEN, 'white', 'white')).toEqual({ col: 0, row: 7 });
  expect(kingAt(FEN, 'black', 'white')).toEqual({ col: 6, row: 0 });
  expect(kingAt(FEN, 'white', 'black')).toEqual({ col: 7, row: 0 });
});

it("puts each side's points at its king", () => {
  const { container, rerender } = render(<KingResults fen={FEN} orientation="white" result="0-1" />);
  expect([...container.querySelectorAll('span')].map((s) => s.textContent)).toEqual(['0', '1']);
  rerender(<KingResults fen={FEN} orientation="white" result="1/2-1/2" />);
  expect([...container.querySelectorAll('span')].map((s) => s.textContent)).toEqual(['\u00bd', '\u00bd']);
});

it('says who won, or that it is a draw, until it is closed', () => {
  const close = vi.fn();
  const { rerender } = render(<EndCard result="0-1" white="Leon Livaic" black="Arjun Erigaisi" onClose={close} />);
  expect(screen.getByRole('status').textContent).toBe('0-1Arjun Erigaisi won');
  rerender(<EndCard result="1/2-1/2" white="A" black="B" onClose={close} />);
  expect(screen.getByRole('status').textContent).toBe('\u00bd-\u00bdThe game is a draw');
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(close).toHaveBeenCalled();
});

it('offers the review, and opening it is not closing the card', () => {
  const close = vi.fn(), open = vi.fn();
  render(<EndCard result="1-0" white="A" black="B" onClose={close} review={{ label: 'Where did Black go wrong?', onOpen: open }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Where did Black go wrong?' }));
  expect([open.mock.calls.length, close.mock.calls.length]).toEqual([1, 0]);
});
