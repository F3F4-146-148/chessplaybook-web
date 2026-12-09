import type { Chapter, ToldGame } from '../../story/types';
import { BROOKLYN } from './brooklyn';
import { GRANDMASTER } from './grandmaster';
import { CANDIDATES } from './candidates';
import { AWAY } from './awayFromTheCycle';
import { TWENTY } from './twentyWins';
import { REYKJAVIK } from './reykjavik';
import { NEVER_DEFENDED } from './titleNeverDefended';
import { LAST_YEARS } from './lastYears';
import { GAME_6 } from './game6';
import { GAME_OF_THE_CENTURY } from './gameOfTheCentury';
import { FISCHER_LARSEN } from './fischerLarsen';
import { FISCHER_TAL } from './fischerTal';
import { BYRNE_FISCHER } from './byrneFischer';
import { FISCHER_PETROSIAN } from './fischerPetrosian';
import { FISCHER_SPASSKY_1992 } from './fischerSpassky1992';

/* Fischer's written chapters and told games, in order. Only written ones are listed (analysis v2 section 4). */
export const CHAMPION_BASE = '/dev/champions/fischer';
export const FISCHER_CHAPTERS: Chapter[] = [BROOKLYN, GRANDMASTER, CANDIDATES, AWAY, TWENTY, REYKJAVIK, NEVER_DEFENDED, LAST_YEARS];
export const FISCHER_TOLD: ToldGame[] = [GAME_OF_THE_CENTURY, FISCHER_LARSEN, FISCHER_TAL, BYRNE_FISCHER, FISCHER_PETROSIAN, GAME_6, FISCHER_SPASSKY_1992];
