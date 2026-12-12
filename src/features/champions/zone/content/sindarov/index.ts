import type { Chapter, ToldGame } from '../../story/types';
import { GRANDFATHER } from './grandfather';
import { YOUNGEST } from './youngest';
import { OLYMPIAD } from './olympiad';
import { ALMOST } from './almost';
import { GOA } from './goa';
import { STAR } from './star';
import { GENEVA } from './geneva';
import { WEI_YI_SINDAROV_WORLD_CUP_2025 } from './weiYiSindarovWorldCup2025';
import { PRAGGNANANDHAA_SINDAROV_CANDIDATES_2026 } from './praggnanandhaaSindarovCandidates2026';
import { SINDAROV_CARUANA_CANDIDATES_2026 } from './sindarovCaruanaCandidates2026';
import { SINDAROV_GUKESH_GAME_5 } from './sindarovGukeshGame5';
import { GUKESH_SINDAROV_GAME_6 } from './gukeshSindarovGame6';
import { GUKESH_SINDAROV_GAME_12 } from './gukeshSindarovGame12';

/* Sindarov's chapters and told games, in the order of his life (W4, Sindarov plan B4 and B5, D6 agreed by the owner
   12 Dec). */
export const SINDAROV_CHAPTERS: Chapter[] = [GRANDFATHER, YOUNGEST, OLYMPIAD, ALMOST, GOA, STAR, GENEVA];
export const SINDAROV_TOLD: ToldGame[] = [
  WEI_YI_SINDAROV_WORLD_CUP_2025,
  PRAGGNANANDHAA_SINDAROV_CANDIDATES_2026,
  SINDAROV_CARUANA_CANDIDATES_2026,
  SINDAROV_GUKESH_GAME_5,
  GUKESH_SINDAROV_GAME_6,
  GUKESH_SINDAROV_GAME_12,
];
