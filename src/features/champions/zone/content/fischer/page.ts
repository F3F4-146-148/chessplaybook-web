import type { ChampionZoneContent } from '../../championZoneContent';
import { FISCHER_ESSAY } from './essay';
import { FISCHER_EVENTS } from './events';
import { FISCHER_CAREER, FISCHER_OPENINGS } from './numbers';
import { FISCHER_CHAPTERS, FISCHER_TOLD } from '.';
import { FISCHER_FAQ } from './faq';

/* BOBBY FISCHER'S PAGE, /champions/fischer (#654), released 2026-12-09. Figures are counted from our classical
   games; facts come from the fact logs (docs/Features Development/champion-facts). */
export const FISCHER_PAGE: ChampionZoneContent = {
  slug: 'fischer',
  routeKey: 'champions/fischer',
  name: 'Fischer',
  heading: ['Bobby', 'Fischer'],
  fullName: 'Bobby Fischer',
  art: {
    folder: 'fischer-v1',
    hero: ['hero-960', 'hero-1600'],
    match: ['match-800', 'match-1600'],
    games: ['v1956-800', 'v1956-1600'],
    versus: ['v1971-800', 'v1971-1600'],
  },
  hero: {
    eyebrow: '11th World Champion · 1972-1975',
    lead: 'He taught himself, beat the Soviet school on his own and won the World Championship in Reykjavik in 1972.',
    record: [
      { year: '1972', value: '12½-8½', label: 'Reykjavik' },
      { year: '1971', value: '6-0, 6-0', label: 'Candidates' },
      { year: '1963-64', value: '11 of 11', label: 'US title' },
    ],
    rail: [
      { year: '1943', chapter: 'brooklyn-1943-1956' },
      { year: '1956', chapter: 'brooklyn-1943-1956' },
      { year: '1958', chapter: 'grandmaster-1957-1958' },
      { year: '1962', chapter: 'candidates-1959-1962' },
      { year: '1971', chapter: 'twenty-1968-1971' },
      { year: '1972', chapter: 'reykjavik-1972' },
      { year: '1992', chapter: 'never-defended-1972-1992' },
      { year: '2008', chapter: 'last-years-1992-2008' },
    ],
    current: '1972',
    more: 'His story, his games, his record',
  },
  // What the puzzle panel offers, under its title (owner, 2026-12-08: the line moved from the hero to the board).
  puzzleIntro: 'Positions from games he won.',
  essay: { title: 'Bobby Fischer, 1943-2008', reviewed: FISCHER_ESSAY.reviewed, blocks: FISCHER_ESSAY.blocks },
  story: { title: 'From Brooklyn to Reykjavik', chapters: FISCHER_CHAPTERS, told: FISCHER_TOLD },
  // The told games, in the order of his life, each shown at the moment its card names (half-moves played).
  cardMoment: {
    'game-of-the-century-1956': 34,
    'fischer-larsen-1958': 43,
    'fischer-tal-1961': 51,
    'byrne-fischer-1963': 30,
    'fischer-petrosian-1971': 43,
    'reykjavik-1972-game-6': 81,
    'fischer-spassky-1992': 77,
  },
  // `index` is the game's place in /api/players/fischer/games (read from production's list on 2026-12-08).
  played: [
    { who: 'Spassky - Fischer', id: 25743, ply: 21, when: 'Reykjavik 1972, game 3', what: 'His first win against Spassky', fen: 'r1bqr1k1/pp1n1pbp/3p1np1/2pP4/4P3/2N5/PPQNBPPP/R1B2RK1 b - - 6 11', side: 'black' },
  ],
  match: {
    eyebrow: 'Fischer defeats Spassky · Reykjavik 1972',
    score: '12½ - 8½',
    text: 'He lost the first game and forfeited the second, then won the match.',
    story: 'reykjavik-1972',
    gamesQuery: 'opponent=Spassky&date-from=1972&date-to=1972',
  },
  gamesTotal: 825,
  play: {
    label: 'Play',
    strong: 'Play against Fischer',
    muted: 'Plays his own openings, then at world-champion strength.',
    to: '/play#level=champion-fischer',
    foot: 'Play Fischer now',
  },
  versus: [
    { name: 'Spassky', opponent: 'Spassky', w: 17, d: 28, l: 11 },
    { name: 'Petrosian', opponent: 'Petrosian', w: 8, d: 15, l: 4 },
    { name: 'Tal', opponent: 'Tal, M', w: 2, d: 5, l: 4 },
  ],
  versusNote: 'Classical games in our collection, 1955 to 1992.',
  career: FISCHER_CAREER,
  openings: FISCHER_OPENINGS,
  events: FISCHER_EVENTS,
  faq: FISCHER_FAQ,
  person: {
    name: 'Bobby Fischer', alternateName: 'Robert James Fischer',
    birthDate: '1943-03-09', birthPlace: 'Chicago', deathDate: '2008-01-17', deathPlace: 'Reykjavik',
    jobTitle: 'World Chess Champion (1972-1975)', nationality: 'United States',
  },
  prev: { to: '/champions/spassky/games', portrait: 'Spassky', ordinal: 'The 10th champion', name: 'Boris Spassky' },
  next: { to: '/champions/karpov/games', portrait: 'Karpov', ordinal: 'The 12th champion', name: 'Anatoly Karpov' },
};
