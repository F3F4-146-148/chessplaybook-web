import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { CHAMPION_ROSTER } from '@/features/champions/championRoster';
import * as challengeApi from '../services/ChampionChallengeApi';
import {
  championPlayerFixture,
  championRosterFixture,
  TEST_CHAMPION,
} from '../testFixtures';
import { ChampionPicker } from './ChampionPicker';

afterEach(() => vi.restoreAllMocks());

function arrangeLoadedPicker() {
  vi.spyOn(challengeApi, 'fetchChampions').mockResolvedValue(championRosterFixture);
}

describe('ChampionPicker', () => {
  it('renders portrait cards on the shared Puzzles surface', async () => {
    arrangeLoadedPicker();
    render(<ChampionPicker length={10} onSelect={vi.fn()} />, { wrapper: MemoryRouter });

    const action = await screen.findByRole('button', {
      name: `Take the ${championPlayerFixture.fullName} challenge`,
    });
    const card = action.closest('.surface-card');
    expect(card).not.toBeNull();
    expect(card).toHaveClass('rounded-lg', 'p-2.5', 'h-32', 'overflow-hidden');
    // #68: the whole round studio disc, never a photo cropped to the panel.
    const portrait = screen.getByRole('img', { name: championPlayerFixture.fullName });
    expect(portrait).toHaveClass('rounded-full', 'h-24', 'w-24');
    expect(portrait).not.toHaveClass('object-cover');
    expect(portrait.parentElement).toHaveClass('w-28', 'border-r');
    expect(action).toHaveTextContent('Challenge');
    expect(await screen.findByText('64 positions')).toBeVisible();
  });

  it('draws every champion before the server answers, and says nothing about the counts yet', () => {
    vi.spyOn(challengeApi, 'fetchChampions').mockReturnValue(new Promise(() => {}));
    const { container } = render(<ChampionPicker length={10} onSelect={vi.fn()} />, { wrapper: MemoryRouter });
    expect(screen.getAllByRole('button')).toHaveLength(Object.keys(CHAMPION_ROSTER).length);
    expect(container.textContent).not.toMatch(/Loading|positions/);
  });

  it('keeps the explicit CTA as the only champion-selection action', async () => {
    arrangeLoadedPicker();
    const onSelect = vi.fn();
    render(<ChampionPicker length={20} onSelect={onSelect} />, { wrapper: MemoryRouter });

    fireEvent.click(await screen.findByRole('button', {
      name: `Take the ${championPlayerFixture.fullName} challenge`,
    }));
    await screen.findByText('64 positions');
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(TEST_CHAMPION, 20, CHAMPION_ROSTER[TEST_CHAMPION]);
    const actions = screen.getAllByRole('button');
    expect(actions).toHaveLength(championRosterFixture.length);
    expect(actions.map(button => button.getAttribute('aria-label'))).toEqual([
      'Take the Magnus Carlsen challenge',
      `Take the ${championPlayerFixture.fullName} challenge`,
    ]);
  });

  it('keeps an honest empty state when the server has no challenges', async () => {
    vi.spyOn(challengeApi, 'fetchChampions').mockResolvedValue([]);
    render(<ChampionPicker length={10} onSelect={vi.fn()} />, { wrapper: MemoryRouter });

    await waitFor(() => {
      expect(screen.getByText(/No champion challenges are available yet/).closest('.surface-card')).not.toBeNull();
    });
  });

  it('keeps an honest error state when the challenge roster fails', async () => {
    vi.spyOn(challengeApi, 'fetchChampions').mockRejectedValue(new Error('offline'));
    render(<ChampionPicker length={10} onSelect={vi.fn()} />, { wrapper: MemoryRouter });

    const message = await screen.findByText(/Could not load the challenge list/);
    expect(message).toHaveClass('text-destructive');
    expect(screen.getAllByRole('img')).toHaveLength(Object.keys(CHAMPION_ROSTER).length); // the cards stay
    expect(message.closest('.surface-card')).not.toBeNull();
  });
});
