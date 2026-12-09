/**
 * The event filter matches whole event names (2026-12-09, #654). It matched any substring, so choosing
 * "USA-ch" in the list's Event menu also showed "USA-chJ" games, and "New York" the "New York Rosenwald" ones.
 * Several names may be given separated by "|": an Olympiad's two stages are two events in the PGN.
 */
import { describe, expect, it } from 'vitest';
import { GameFilterService } from './GameFilterService';
import { DEFAULT_FILTER_STATE } from '@/types/filter';
import type { GameMetadata } from '@/types/chess';

const game = (event: string): GameMetadata =>
  ({ white: 'Fischer, Robert James', black: 'X', result: '1-0', event, date: '1957' } as GameMetadata);

const games = [game('USA-ch'), game('USA-chJ'), game('New York'), game('New York Rosenwald'), game('Leipzig olm prel'), game('Leipzig olm fin-A')];
const events = (eventType: string) =>
  GameFilterService.filterGames(games, { ...DEFAULT_FILTER_STATE, eventType }, 'Fischer').map((g) => g.event);

describe('the event filter', () => {
  it('matches the whole name, not a part of it', () => {
    expect(events('USA-ch')).toEqual(['USA-ch']);
    expect(events('new york')).toEqual(['New York']);
  });

  it('takes several names separated by |', () => {
    expect(events('Leipzig olm prel|Leipzig olm fin-A')).toEqual(['Leipzig olm prel', 'Leipzig olm fin-A']);
  });
});
