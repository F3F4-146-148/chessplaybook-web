import { ANALYSIS_CONFIG_KEY } from '@/services/analysisStorageKeys';
import { LIMIT_KEY } from '@/features/play/guided/useGuidedGame';
import { describe, expect, it } from 'vitest';
import { shouldHydrate } from './hydrateCheck.js';
import { LAST_REPERTOIRE_KEY } from '@/features/openings/welcome';
import { MASTER_VOICE_KEY, OPENINGS_VOICE_KEY, VOLUME_KEY } from '@/features/master/useMasterVoice';
import { FILTERS_KEY } from '@/features/puzzles/hooks/usePuzzleSettings';
import { PROGRESS_STORAGE_KEY } from '@/features/puzzles/hooks/usePuzzleRecord';
import { BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY } from '@/config/boardThemes';
import { OPENINGS_LAYOUT_KEY } from '@/features/openings/lib/openingsLayoutArm';

/**
 * The page part of the hydrate check (prerender plan B1b/B2b). hydrateCheck.js cannot import (its source is inlined into
 * each built page's head), so it names the keys itself; this test reads them from where the pages read them, so a renamed
 * key fails here instead of letting a returning visitor's page be taken over with someone else's first render.
 */
function storageWith(entries: Record<string, string>) {
  return { getItem: (k: string) => (k in entries ? entries[k] : null) };
}

const REMEMBERED: Record<string, string[]> = {
  openings: [LAST_REPERTOIRE_KEY, MASTER_VOICE_KEY, OPENINGS_VOICE_KEY, VOLUME_KEY, BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
  puzzles: [FILTERS_KEY, PROGRESS_STORAGE_KEY, BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
  // /play (2026-11-30): what its first render reads (the keys as each module names them).
  play: ['cp_guided_on', 'cp_guided_moves_open', 'chessplaybook_sounds_enabled', MASTER_VOICE_KEY, VOLUME_KEY, LIMIT_KEY,
    'cp_master_lines', BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
  // /analysis (2027-01-01).
  analysis: [ANALYSIS_CONFIG_KEY, 'cp_account_linked', BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
  // /play-online (2027-01-01).
  'play-online': ['chessplaybook_sounds_enabled', 'cp_account_linked', BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
  // E0: the round recaps' game viewer (its board theme; the analysis card left 2026-11-30).
  'news/candidates-2026-round-1': [BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
  'news/candidates-2026-round-3': [BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
  // The match recaps' game viewer (audit 2026-11-30: a chosen theme showed the default board), every game by prefix.
  'news/world-championship-2026/game-1': [BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
  'news/world-championship-2026/game-12': [BOARD_THEME_STORAGE_KEY, LEGACY_BOARD_THEME_STORAGE_KEY],
};

describe('shouldHydrate', () => {
  it('takes over a first visit with a plain address, or with tracking parameters only', () => {
    for (const route of ['openings', 'puzzles', 'terms']) {
      expect(shouldHydrate('', route, storageWith({}))).toBe(true);
      expect(shouldHydrate('?utm_source=x&gclid=1', route, storageWith({}))).toBe(true);
      // Google Ads appends gad_source and gad_campaignid to every auto-tagged click (2026-11-21).
      expect(shouldHydrate('?gad_source=1&gad_campaignid=123&gclid=1', route, storageWith({}))).toBe(true);
    }
  });

  it('builds from scratch for any other query string', () => {
    expect(shouldHydrate('?repertoire=french', 'openings', storageWith({}))).toBe(false);
    expect(shouldHydrate('?daily=2026-11-19', 'puzzles', storageWith({}))).toBe(false);
  });

  for (const [route, keys] of Object.entries(REMEMBERED)) {
    for (const key of keys) {
      it(`builds /${route} from scratch when "${key}" is saved, even as an empty string`, () => {
        expect(shouldHydrate('', route, storageWith({ [key]: '' }))).toBe(false);
      });
    }
  }

  it('does not apply one page\'s keys to another', () => {
    expect(shouldHydrate('', 'terms', storageWith({ [BOARD_THEME_STORAGE_KEY]: 'green' }))).toBe(true);
    expect(shouldHydrate('', 'openings', storageWith({ [FILTERS_KEY]: '{}' }))).toBe(true);
  });

  it('builds /openings from scratch in a tab that chose its arrangement (one-panel plan A3)', () => {
    // The arm is kept in sessionStorage, which the check reads itself (the key named as openingsLayoutArm.ts names it).
    try {
      for (const arm of ['b', 'c']) {
        sessionStorage.setItem(OPENINGS_LAYOUT_KEY, arm);
        expect(shouldHydrate('', 'openings', storageWith({}))).toBe(false);
      }
      expect(shouldHydrate('', 'puzzles', storageWith({}))).toBe(true);
    } finally {
      sessionStorage.removeItem(OPENINGS_LAYOUT_KEY);
    }
    expect(shouldHydrate('', 'openings', storageWith({}))).toBe(true);
  });

  it('takes over /play-online with its saved defaults, and rebuilds it for a choice or a finished game', () => {
    const saved = (tc: string, rated: string) => storageWith({ lastTimeControl: tc, lastRatedPreference: rated });
    expect(shouldHydrate('', 'play-online', saved('10+0', 'true'))).toBe(true);
    expect(shouldHydrate('', 'play-online', saved('3+2', 'true'))).toBe(false);
    expect(shouldHydrate('', 'play-online', saved('10+0', 'false'))).toBe(false);
    expect(shouldHydrate('?challenge=abc', 'play-online', storageWith({}))).toBe(false);
    try {
      sessionStorage.setItem('chessplaybook_last_game', '{}');
      expect(shouldHydrate('', 'play-online', storageWith({}))).toBe(false);
    } finally {
      sessionStorage.removeItem('chessplaybook_last_game');
    }
  });

  it('rebuilds /champion-challenge when a reload kept a chosen length', () => {
    try {
      history.replaceState({ usr: { length: 20 } }, '');
      expect(shouldHydrate('', 'champion-challenge', storageWith({}))).toBe(false);
    } finally {
      history.replaceState(null, '');
    }
    expect(shouldHydrate('', 'champion-challenge', storageWith({}))).toBe(true);
  });

  it('reads no storage as a first visit, and a storage that throws as a returning one', () => {
    expect(shouldHydrate('', 'puzzles', null)).toBe(true);
    const throwing = { getItem: () => { throw new Error('blocked'); } };
    expect(shouldHydrate('', 'puzzles', throwing)).toBe(false);
  });

  it('a view state after # rebuilds the page; an anchor hydrates (SEO plan B5)', () => {
    expect(shouldHydrate('', 'terms', storageWith({}), '#game=5')).toBe(false);
    expect(shouldHydrate('', 'terms', storageWith({}), '#round=round-1&game=a.b')).toBe(false);
    expect(shouldHydrate('', 'terms', storageWith({}), '#games')).toBe(true);
    expect(shouldHydrate('', 'terms', storageWith({}), '')).toBe(true);
    expect(shouldHydrate('', 'terms', storageWith({}))).toBe(true);
  });
});
