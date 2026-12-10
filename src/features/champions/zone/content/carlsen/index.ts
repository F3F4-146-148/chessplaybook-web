import type { Chapter, ToldGame } from '../../story/types';
import { LATE_START } from './lateStart';
import { MOZART } from './mozart';
import { CANDIDATES } from './candidates';
import { NUMBER_ONE } from './numberOne';
import { RECORD } from './record';
import { CHAMPION } from './champion';
import { DEFENDING } from './defending';
import { AFTER } from './after';
import { CARLSEN_ERNST } from './carlsenErnst';
import { CARLSEN_TOPALOV } from './carlsenTopalov';
import { ANAND_CARLSEN_CHENNAI_9 } from './anandCarlsenChennai9';
import { CARLSEN_ANAND_SOCHI_11 } from './carlsenAnandSochi11';
import { CARLSEN_KARJAKIN_TB4 } from './carlsenKarjakinTiebreak4';
import { CARLSEN_NEPOMNIACHTCHI_DUBAI_6 } from './carlsenNepomniachtchiDubai6';

/* Carlsen's chapters and told games, in the order of his life (#654, Carlsen plan B4, D7). */
export const CARLSEN_CHAPTERS: Chapter[] = [LATE_START, MOZART, CANDIDATES, NUMBER_ONE, RECORD, CHAMPION, DEFENDING, AFTER];
export const CARLSEN_TOLD: ToldGame[] = [
  CARLSEN_ERNST,
  CARLSEN_TOPALOV,
  ANAND_CARLSEN_CHENNAI_9,
  CARLSEN_ANAND_SOCHI_11,
  CARLSEN_KARJAKIN_TB4,
  CARLSEN_NEPOMNIACHTCHI_DUBAI_6,
];
