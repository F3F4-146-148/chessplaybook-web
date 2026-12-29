/** "Review your last game" on the home page (#1319): a username opens the review page with that player's games. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HomeReviewBox } from './HomeReview';

const logGA4Event = vi.fn();
vi.mock('@/services/analytics', () => ({ logGA4Event: (...a: unknown[]) => logGA4Event(...a) }));

const Landed = () => <p data-testid="landed">{JSON.stringify(useLocation().state)}</p>;
const show = () => render(
  <MemoryRouter><Routes><Route path="/" element={<HomeReviewBox />} /><Route path="/game-review" element={<Landed />} /></Routes></MemoryRouter>);
beforeEach(() => { logGA4Event.mockClear(); localStorage.clear(); });

describe('HomeReviewBox', () => {
  it('takes the site and the name to the review page', () => {
    show();
    fireEvent.click(screen.getByRole('radio', { name: 'Lichess' }));
    fireEvent.change(screen.getByLabelText('Your Lichess username'), { target: { value: ' some_player ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show my games' }));
    expect(screen.getByTestId('landed').textContent).toBe('{"player":{"site":"lichess","username":"some_player"}}');
    expect(logGA4Event).toHaveBeenCalledWith({ name: 'home_review_submitted', params: { site: 'lichess' } });
  });

  it('says what is missing and stays', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Show my games' }));
    expect(screen.getByRole('alert').textContent).toBe('Type a Chess.com username first.');
    expect(logGA4Event).not.toHaveBeenCalled();
  });

  it('is filled with the player remembered in this browser', () => {
    localStorage.setItem('cp_import_player', '{"site":"lichess","username":"me_again"}');
    show();
    expect((screen.getByLabelText('Your Lichess username') as HTMLInputElement).value).toBe('me_again');
  });
});
