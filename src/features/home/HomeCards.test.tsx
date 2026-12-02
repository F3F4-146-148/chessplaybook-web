/**
 * The cards' plan lines (#662). A visitor sees the free amount and what Premium adds on every card, with no switch
 * (owner, 2026-12-02); a Premium member sees only their own plan.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomeCards } from './HomeCards';

vi.mock('@/services/analytics', () => ({ logGA4Event: vi.fn() }));
let member = false;
vi.mock('./useIsMember', () => ({ useIsMember: () => member }));

beforeEach(() => { member = false; });
const renderCards = () => render(<MemoryRouter><HomeCards /></MemoryRouter>);

describe('HomeCards', () => {
  it('a visitor sees no switch, and both lines on each card', () => {
    renderCards();
    expect(screen.queryByRole('group', { name: 'Show the cards for' })).toBeNull();
    expect(screen.getByText(/^Free: 1 guided game a day/)).toBeTruthy();
    expect(screen.getByText('Premium: Every game guided')).toBeTruthy();
    expect(screen.getByText('Free, always')).toBeTruthy();
  });

  it('a member sees only their plan', () => {
    member = true;
    renderCards();
    expect(screen.queryByText(/^Free: 1 guided game a day/)).toBeNull();
    expect(screen.getByText('Every game guided')).toBeTruthy();
  });
});
