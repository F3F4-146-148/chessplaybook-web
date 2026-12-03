/**
 * "Your day"'s clicks are how its use is read (GA4 `home_day_click`), so each link must send what was pressed,
 * the tile and the path, once.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { YourDay, type YourDayData } from './YourDay';

const logGA4Event = vi.fn();
vi.mock('@/services/analytics', () => ({
  logGA4Event: (...args: unknown[]) => logGA4Event(...args),
}));

const DATA: YourDayData = {
  greeting: 'Welcome back.',
  continueTo: { label: 'London System', sub: 'You stopped at 2.Bf4', href: '/openings?repertoire=london&mode=train' },
  tiles: [
    { title: 'Puzzles', href: '/puzzles', rows: [{ left: 0, limit: 5 }] },
    { title: 'Guided game', href: '/play?guided=1', rows: [{ left: 1, limit: 1 }] },
  ],
  premiumPrice: '€22.49',
};

const clickParams = () => logGA4Event.mock.calls.map(([e]) => (e as { name: string; params: unknown }).params);

beforeEach(() => logGA4Event.mockClear());

describe('YourDay clicks', () => {
  it('Continue, a tile, a used tile\'s offer and the Premium line each send one home_day_click', () => {
    render(<MemoryRouter><YourDay data={DATA} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/Continue: London System/));
    fireEvent.click(screen.getByText('Guided game'));
    fireEvent.click(screen.getByText('Unlimited with Premium'));
    fireEvent.click(screen.getByText(/every guided game, opening and review/));
    expect(logGA4Event.mock.calls.every(([e]) => (e as { name: string }).name === 'home_day_click')).toBe(true);
    expect(clickParams()).toEqual([
      { card: 'continue', feature: '', to: '/openings' },
      { card: 'tile', feature: 'guided_game', to: '/play' },
      { card: 'tile_offer', feature: 'puzzles', to: '/premium' },
      { card: 'premium', feature: '', to: '/premium' },
    ]);
  });

  it('a member: no tiles, no Premium line, so nothing to click but Continue', () => {
    render(<MemoryRouter><YourDay data={{ ...DATA, tiles: [] }} member /></MemoryRouter>);
    expect(screen.queryByText('Unlimited with Premium')).toBeNull();
    expect(screen.queryByText(/every guided game/)).toBeNull();
  });
});
