import type { ChampionZoneContent } from '../../championZoneContent';
import { SINDAROV_ESSAY } from './essay';
import { SINDAROV_EVENTS } from './events';
import { SINDAROV_CAREER, SINDAROV_CLASSICAL_GAMES, SINDAROV_OPENINGS } from './numbers';
import { SINDAROV_CHAPTERS, SINDAROV_TOLD } from '.';
import { SINDAROV_FAQ } from './faq';

/* JAVOKHIR SINDAROV'S PAGE, /champions/sindarov (W4, Sindarov plan B). Figures are counted from our classical games
   (numbers.ts, from production's games on 12 Dec 2026); facts come from his chapters, each sourced. The pictures are
   photos (D7): the story's are credited under each photo, all of them on /credits. He is living and young, so the page
   is kept current: "Latest" (D5) after every event he plays, the figures with it (C1). */
export const SINDAROV_PAGE: ChampionZoneContent = {
  slug: 'sindarov',
  routeKey: 'champions/sindarov',
  name: 'Sindarov',
  heading: ['Javokhir', 'Sindarov'],
  fullName: 'Javokhir Sindarov',
  art: {
    folder: 'sindarov-v1',
    // Geneva, 11 December 2026, with the trophy in a library (#998); game 12 of the match; Cyprus 2026; game 6 of the match.
    hero: ['hero-v2-960', 'hero-v2-1600'],
    match: ['match-800', 'match-1400'],
    games: ['games-800', 'games-1600'],
    versus: ['versus-800', 'versus-1400'],
  },
  hero: {
    eyebrow: '19th World Champion · since 2026',
    lead: 'A grandmaster at twelve, the youngest World Cup winner at nineteen, a record score in the Candidates, and world champion at twenty-one.',
    record: [
      { year: '2025', value: '1st', label: 'World Cup' },
      { year: '2026', value: '10/14', label: 'Candidates' },
      { year: '2026', value: '7½-5½', label: 'Geneva' },
    ],
    rail: [
      { year: '2005', chapter: 'grandfather-2005-2016' },
      { year: '2018', chapter: 'youngest-2017-2019' },
      { year: '2022', chapter: 'olympiad-2020-2022' },
      { year: '2023', chapter: 'almost-2023-2024' },
      { year: '2025', chapter: 'goa-2025' },
      { year: 'Apr 2026', chapter: 'star-2026' },
      { year: 'Dec 2026', chapter: 'geneva-2026' },
    ],
    current: 'Dec 2026',
    more: 'His story, his games, his record',
  },
  latest: {
    eyebrow: 'Latest',
    event: 'When is Sindarov playing next?',
    when: '',
    text: 'His next announced event is the Speed Chess Championship finals in London, from 5 to 7 February 2027. He may play in Barcelona before that, on 19 and 20 January.',
    next: [
      { when: '19-20 January 2027', what: 'MOVE Cup, Barcelona', text: 'A rapid tournament with Magnus Carlsen. Sindarov is reported to have said he will play. The organisers have not named him yet.' },
      { when: '5-7 February 2027', what: 'Speed Chess Championship finals, London', text: 'He plays Denis Lazavik in the semifinal. Carlsen plays Nihal Sarin in the other one.' },
      { when: '2028', what: 'The next world championship match', text: 'He defends his title against the winner of the 2028 Candidates. The dates are not decided.' },
      { when: '16-31 January 2027', what: 'Tata Steel Chess, Wijk aan Zee', text: 'Not playing. He was announced for the Masters and withdrew.', to: '/tata-steel-chess-tournament' },
    ],
    result: 'His last results: he won the world title in Geneva on 10 December 2026, beating Gukesh 7½-5½. Later in December he beat Alireza Firouzja 14-8 in the Speed Chess quarterfinal. He did not play the World Rapid and Blitz in Istanbul, where he was a guest.',
    link: { to: '/world-championship-2026', label: 'Every game of the title match, with our recaps' },
    updated: '31 December 2026',
    sources: [
      { label: 'Speed Chess quarterfinals, Chess.com, 21 December 2026', href: 'https://www.chess.com/news/view/2026-speed-chess-championship-qf-nakamura-nihal-firouzja-sindarov' },
      { label: 'Tata Steel Chess, 14 December 2026', href: 'https://tatasteelchess.com/en/news-media/chess-stars-wesley-so-arjun-erigaisi-and-parham-maghsoodloo-join-tata-steel-chess' },
      { label: 'MOVE Cup', href: 'https://movecup.com/' },
      { label: 'Zamin.uz on the MOVE Cup, 29 December 2026', href: 'https://zamin.uz/en/sport/231139-javokhir-sindarov-and-magnus-carlsen-to-clash-at-300-000-euro-tournament.html' },
      { label: 'Zamin.uz on a match with Carlsen, 29 December 2026', href: 'https://zamin.uz/en/sport/231116-sindarov-could-face-carlsen-in-a-supermatch-initial-talks-underway.html' },
    ],
  },
  puzzleIntro: 'Positions from games he won.',
  essay: { title: 'Javokhir Sindarov, born 2005', reviewed: SINDAROV_ESSAY.reviewed, blocks: SINDAROV_ESSAY.blocks },
  story: { title: 'From Tashkent to the world title', chapters: SINDAROV_CHAPTERS, told: SINDAROV_TOLD },
  // The told games, in the order of his life, each shown at the moment its card names (half-moves played).
  cardMoment: {
    'goa-2025-wei-yi': 114,
    'candidates-2026-praggnanandhaa': 26,
    'candidates-2026-caruana': 53,
    'geneva-2026-game-5': 62,
    'geneva-2026-game-6': 26,
    'geneva-2026-game-12': 66,
  },
  // `id` is the game's database id: it opens over his games list at ?game=<id> (read from production, 2026-12-12).
  played: [
    { who: 'Firouzja - Sindarov', id: 66532, ply: 98, when: 'Sochi 2021, World Cup tiebreak', what: 'Knocking out the eighth seed at fifteen', fen: '8/p2r1k2/R2p1bp1/BrpP4/1p2pPP1/8/5RK1/8 w - - 0 50', side: 'black' },
    { who: 'Vachier-Lagrave - Sindarov', id: 66829, ply: 68, when: 'Baku 2023, World Cup', what: 'The black king walks to d5', fen: '8/1q3p2/4r2Q/3k4/2r5/5NP1/1P3PKP/8 w - - 1 35', side: 'black' },
  ],
  match: {
    eyebrow: 'Sindarov defeats Gukesh · Geneva 2026',
    score: '7½ - 5½',
    text: 'Thirteen games for the title: wins in games 5, 6 and 12, one loss in game 11, and the crown on 10 December, two days after his 21st birthday.',
    story: 'geneva-2026',
    gamesQuery: 'event=FIDE%20World%20Chess%20Championship%20Match&date-from=2026&date-to=2026&classical=1',
  },
  gamesTotal: 2297,
  play: {
    label: 'Play',
    strong: 'Play against Sindarov',
    muted: 'Plays his own openings.',
    to: '/play#level=champion-sindarov',
    foot: 'Play Sindarov now',
  },
  versus: [
    { name: 'Gukesh', opponent: 'Gukesh', w: 5, d: 10, l: 1 },
    { name: 'Praggnanandhaa', opponent: 'Praggnanandhaa', w: 3, d: 4, l: 4, initial: true },
    { name: 'Abdusattorov', opponent: 'Abdusattorov', w: 4, d: 8, l: 1, initial: true },
    { name: 'Caruana', opponent: 'Caruana', w: 1, d: 4, l: 0, initial: true },
    { name: 'Nakamura', opponent: 'Nakamura', w: 1, d: 2, l: 0, initial: true },
  ],
  versusLabel: 'Against his rivals',
  versusNote: `Classical games in our collection, 2014 to December 2026 (${SINDAROV_CLASSICAL_GAMES} in all; tiebreaks and exhibitions left out).`,
  career: SINDAROV_CAREER,
  openings: SINDAROV_OPENINGS,
  events: SINDAROV_EVENTS,
  faq: SINDAROV_FAQ,
  person: {
    name: 'Javokhir Sindarov', alternateName: 'Javohir Sindarov',
    birthDate: '2005-12-08', birthPlace: 'Tashkent',
    jobTitle: 'World Chess Champion (since 2026)', nationality: 'Uzbekistan',
  },
  prev: { to: '/champions/gukesh/games', portrait: 'Gukesh', ordinal: 'The 18th champion', name: 'Gukesh Dommaraju' },
};
