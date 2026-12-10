/**
 * Every game recap of the 2026 World Championship (owner, 2026-11-23). A recap is published by adding it to
 * PUBLISHED_RECAPS together with its route-meta.json entry (`news/world-championship-2026/game-N`); a test checks the
 * two lists agree, and the News list, the sitemap and the hub's game rows read from here.
 *
 * DRAFTS are drawn on the dev server only (`import.meta.env.DEV`): the format, and the explainer's moments, are shown
 * to the owner on a past game before anything is published.
 */

import type { GameRecap } from './types';
import { DRAFT_WCH2024_GAME_14 } from './drafts/wch2024-game-14';
import { GAME_1_RECAP } from './game-1';
import { GAME_2_RECAP } from './game-2';
import { GAME_3_RECAP } from './game-3';
import { GAME_4_RECAP } from './game-4';
import { GAME_5_RECAP } from './game-5';
import { GAME_6_RECAP } from './game-6';
import { GAME_7_RECAP } from './game-7';
import { GAME_8_RECAP } from './game-8';
import { GAME_9_RECAP } from './game-9';
import { GAME_10_RECAP } from './game-10';
import { GAME_11_RECAP } from './game-11';
import { GAME_12_RECAP } from './game-12';
import { GAME_13_RECAP } from './game-13';

/** Published recaps, in game order. Each is read by the owner before it goes here (owner, 2026-11-23). */
export const PUBLISHED_RECAPS: readonly GameRecap[] = [GAME_1_RECAP, GAME_2_RECAP, GAME_3_RECAP, GAME_4_RECAP, GAME_5_RECAP, GAME_6_RECAP, GAME_7_RECAP, GAME_8_RECAP, GAME_9_RECAP, GAME_10_RECAP, GAME_11_RECAP, GAME_12_RECAP, GAME_13_RECAP];

const DRAFTS: readonly GameRecap[] = import.meta.env.DEV ? [DRAFT_WCH2024_GAME_14] : [];

export const RECAP_PATH_PREFIX = '/news/world-championship-2026/';

export function recapPath(recap: Pick<GameRecap, 'slug'>): string {
  return RECAP_PATH_PREFIX + recap.slug;
}

/** The recap at this slug: a published one anywhere, a draft only on the dev server. */
export function recapBySlug(slug: string | undefined): GameRecap | undefined {
  if (!slug) return undefined;
  return PUBLISHED_RECAPS.find((r) => r.slug === slug) ?? DRAFTS.find((r) => r.slug === slug);
}

/** The published recap of match game n, if there is one (the hub's game rows link to it). */
export function recapOfGame(n: number): GameRecap | undefined {
  return PUBLISHED_RECAPS.find((r) => r.game === n);
}
