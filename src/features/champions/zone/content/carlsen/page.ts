import type { ChampionZoneContent } from '../../championZoneContent';
import { CARLSEN_ESSAY } from './essay';
import { CARLSEN_EVENTS } from './events';
import { CARLSEN_CAREER, CARLSEN_CLASSICAL_GAMES, CARLSEN_OPENINGS } from './numbers';
import { CARLSEN_CHAPTERS, CARLSEN_TOLD } from '.';
import { CARLSEN_FAQ } from './faq';

/* MAGNUS CARLSEN'S PAGE, /champions/carlsen (#654, Carlsen plan B). Figures are counted from our classical games with
   the D9 games left out (numbers.ts); facts come from his chapters, each sourced. The pictures are photos (D8): the
   story's are credited under each photo, all of them on /credits. */
export const CARLSEN_PAGE: ChampionZoneContent = {
  slug: 'carlsen',
  routeKey: 'champions/carlsen',
  name: 'Carlsen',
  heading: ['Magnus', 'Carlsen'],
  fullName: 'Magnus Carlsen',
  art: {
    folder: 'carlsen-v1',
    // Zagreb 2025; Dubai 2021 (game 1, Sergey Sobyanin makes the first move); Wijk aan Zee 2013; London 2018.
    hero: ['hero-960', 'hero-1600'],
    match: ['match-800', 'match-1600'],
    games: ['games-800', 'games-1600'],
    versus: ['versus-800', 'versus-1600'],
  },
  hero: {
    eyebrow: '16th World Champion · 2013-2023',
    lead: 'A grandmaster at thirteen, world champion at twenty-two, winner of all five of his title matches and number one in the world since July 2011.',
    record: [
      { year: '2013', value: '6½-3½', label: 'Chennai' },
      { year: '2014', value: '2882', label: 'Highest rating' },
      { year: '2018-20', value: '125', label: 'Games unbeaten' },
    ],
    rail: [
      { year: '1990', chapter: 'late-start-1990-2003' },
      { year: '2004', chapter: 'mozart-2004' },
      { year: '2007', chapter: 'candidates-2005-2007' },
      { year: '2010', chapter: 'number-one-2008-2010' },
      { year: '2011', chapter: 'record-2011-2013' },
      { year: '2013', chapter: 'champion-2013-2014' },
      { year: '2016', chapter: 'defending-2016-2021' },
      { year: '2022', chapter: 'after-2022-2026' },
    ],
    current: '2013',
    more: 'His story, his games, his record',
  },
  puzzleIntro: 'Positions from games he won.',
  essay: { title: 'Magnus Carlsen, born 1990', reviewed: CARLSEN_ESSAY.reviewed, blocks: CARLSEN_ESSAY.blocks },
  story: { title: 'From Lommedalen to the world title', chapters: CARLSEN_CHAPTERS, told: CARLSEN_TOLD },
  // The told games, in the order of his life, each shown at the moment its card names (half-moves played).
  cardMoment: {
    'wijk-aan-zee-2004-ernst': 35,
    'nanjing-2009-topalov': 81,
    'chennai-2013-game-9': 55,
    'sochi-2014-game-11': 54,
    'new-york-2016-tiebreak-4': 99,
  },
  // `id` is the game's database id: it opens over his games list at ?game=<id> (read from production, 2026-12-10).
  played: [
    { who: 'Carlsen - Kasparov', id: 53943, ply: 103, when: 'Reykjavik 2004, rapid', what: 'A draw with Kasparov at thirteen', fen: '8/8/2R2pk1/P5p1/8/5PK1/r4BP1/5b2 b - - 5 52', side: 'white' },
  ],
  // Chennai 2013 has no free photo; the banner is the match its photo shows (D8).
  match: {
    eyebrow: 'Carlsen defeats Nepomniachtchi · Dubai 2021',
    score: '7½ - 3½',
    text: 'His fifth title match: four wins, seven draws, and game 6, at 136 moves the longest ever played for the title.',
    story: 'defending-2016-2021',
    gamesQuery: 'event=WCh%202021&date-from=2021&date-to=2021&classical=1',
  },
  gamesTotal: 7818,
  play: {
    label: 'Play',
    strong: 'Play against Carlsen',
    muted: 'Plays his own openings, then at world-champion strength.',
    to: '/play?level=champion-carlsen',
    foot: 'Play Carlsen now',
  },
  versus: [
    { name: 'Anand', opponent: 'Anand', w: 13, d: 54, l: 8 },
    { name: 'Kramnik', opponent: 'Kramnik', w: 5, d: 16, l: 5 },
    { name: 'Ding', opponent: 'Ding Liren', w: 2, d: 10, l: 0 },
    { name: 'Gukesh', opponent: 'Gukesh', w: 4, d: 3, l: 1 },
  ],
  versusNote: `Classical games in our collection, 2001 to June 2026 (${CARLSEN_CLASSICAL_GAMES} in all; tiebreaks and exhibitions left out).`,
  career: CARLSEN_CAREER,
  openings: CARLSEN_OPENINGS,
  events: CARLSEN_EVENTS,
  faq: CARLSEN_FAQ,
  person: {
    name: 'Magnus Carlsen', alternateName: 'Sven Magnus Øen Carlsen',
    birthDate: '1990-11-30', birthPlace: 'Tønsberg',
    jobTitle: 'World Chess Champion (2013-2023)', nationality: 'Norway',
  },
  prev: { to: '/champions/anand/games', portrait: 'Anand', ordinal: 'The 15th champion', name: 'Viswanathan Anand' },
  next: { to: '/champions/ding/games', portrait: 'Ding', ordinal: 'The 17th champion', name: 'Ding Liren' },
};
