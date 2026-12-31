/*
  THE 89TH TATA STEEL CHESS TOURNAMENT, 15-31 JANUARY 2027 (#991, plan A3): the facts the hub shows, in one place.
  Read on 22 Dec 2026 from the organisers' site (the Masters and Challengers programme, the event programme, the
  commentary and amateur event pages) and their line-up announcements (13 Nov and 14 Dec 2026). The organisers'
  programme page also carries a second list with typing errors (rounds 6 and 7 "14:00 - 15:00", no 28 January rest
  day); the round-by-round list, the commentary page and the event programme agree with each other, and are used here.
*/

export const HUB_PATH = '/tata-steel-chess-tournament';
export const HISTORY_PATH = '/tata-steel-chess-tournament/history';
export const RELAY_EVENT_TATA = 'tata-steel-2027';

const SITE = 'https://tatasteelchess.com/en';
export const OFFICIAL = {
  home: SITE,
  visitors: `${SITE}/visitor-info`,
  programme: `${SITE}/event-program`,
  masters: `${SITE}/masters`,
  challengers: `${SITE}/challengers`,
  commentary: `${SITE}/event-program/live-commentary-cafe-de-zon`,
  festival: `${SITE}/event-program/tata-steel-chess-festival`,
  rapidBlitz: `${SITE}/rapid-blitz`,
};

/** One day of the Masters and Challengers. CET is UTC+1 in January. */
export interface RoundDay {
  date: string;
  weekday: string;
  round: number | null;
  cet: string | null;
  utc: string | null;
}

export const ROUND_DAYS: RoundDay[] = [
  { date: '16 January', weekday: 'Saturday', round: 1, cet: '14:00', utc: '13:00' },
  { date: '17 January', weekday: 'Sunday', round: 2, cet: '14:00', utc: '13:00' },
  { date: '18 January', weekday: 'Monday', round: 3, cet: '14:00', utc: '13:00' },
  { date: '19 January', weekday: 'Tuesday', round: 4, cet: '14:00', utc: '13:00' },
  { date: '20 January', weekday: 'Wednesday', round: 5, cet: '14:00', utc: '13:00' },
  { date: '21 January', weekday: 'Thursday', round: null, cet: null, utc: null },
  { date: '22 January', weekday: 'Friday', round: 6, cet: '14:00', utc: '13:00' },
  { date: '23 January', weekday: 'Saturday', round: 7, cet: '14:00', utc: '13:00' },
  { date: '24 January', weekday: 'Sunday', round: 8, cet: '14:00', utc: '13:00' },
  { date: '25 January', weekday: 'Monday', round: null, cet: null, utc: null },
  { date: '26 January', weekday: 'Tuesday', round: 9, cet: '14:00', utc: '13:00' },
  { date: '27 January', weekday: 'Wednesday', round: 10, cet: '14:00', utc: '13:00' },
  { date: '28 January', weekday: 'Thursday', round: null, cet: null, utc: null },
  { date: '29 January', weekday: 'Friday', round: 11, cet: '14:00', utc: '13:00' },
  { date: '30 January', weekday: 'Saturday', round: 12, cet: '14:00', utc: '13:00' },
  { date: '31 January', weekday: 'Sunday', round: 13, cet: '12:00', utc: '11:00' },
];

export interface Entrant {
  name: string;
  country: string;
  rating: number;
  /** The text after the name: the defending champion, a past winner... */
  note?: string;
}

/** The Masters, by rating as the organisers announced it on 14 Dec 2026 (the December list). */
export const MASTERS: Entrant[] = [
  { name: 'Wesley So', country: 'United States', rating: 2757, note: 'Winner in 2017' },
  { name: 'Anish Giri', country: 'Netherlands', rating: 2756, note: 'Winner in 2023' },
  { name: 'Nodirbek Abdusattorov', country: 'Uzbekistan', rating: 2751, note: 'Defending champion' },
  { name: 'Vincent Keymer', country: 'Germany', rating: 2750 },
  { name: 'Arjun Erigaisi', country: 'India', rating: 2724 },
  { name: 'Jorden van Foreest', country: 'Netherlands', rating: 2722, note: 'Winner in 2021' },
  { name: 'Levon Aronian', country: 'United States', rating: 2720, note: 'Winner in 2012 and 2014' },
  { name: 'Amin Tabatabaei', country: 'Iran', rating: 2720 },
  { name: 'Yagiz Kaan Erdogmus', country: 'Türkiye', rating: 2719 },
  { name: 'Hans Niemann', country: 'United States', rating: 2712 },
  { name: 'Nihal Sarin', country: 'India', rating: 2711 },
  { name: 'Parham Maghsoodloo', country: 'Iran', rating: 2705 },
  { name: 'Frederik Svane', country: 'Germany', rating: 2657 },
  { name: 'Andy Woodward', country: 'United States', rating: 2635, note: 'Winner of the Challengers 2026' },
];

/** The Challengers, by rating as the organisers announced it on 13 Nov 2026 (the November list). */
export const CHALLENGERS: Entrant[] = [
  { name: 'Aravindh Chithambaram', country: 'India', rating: 2673 },
  { name: 'Nikolas Theodorou', country: 'Greece', rating: 2639 },
  { name: 'Mukhiddin Madaminov', country: 'Uzbekistan', rating: 2612 },
  { name: 'Ihor Samunenkov', country: 'Ukraine', rating: 2610 },
  { name: 'Vaclav Finek', country: 'Czech Republic', rating: 2609 },
  { name: 'Casper Schoppen', country: 'Netherlands', rating: 2561 },
  { name: 'Zhu Jiner', country: 'China', rating: 2559 },
  { name: 'Max Warmerdam', country: 'Netherlands', rating: 2553 },
  { name: 'Bibisara Assaubayeva', country: 'Kazakhstan', rating: 2532 },
  { name: 'Christian Gloeckler', country: 'Germany', rating: 2523 },
  { name: 'Dau Khuong Duy', country: 'Vietnam', rating: 2511 },
  { name: 'Sergey Sklokin-Bagiyan', country: 'Armenia', rating: 2498 },
  { name: 'Alice Lee', country: 'United States', rating: 2474 },
  { name: 'Alua Nurman', country: 'Kazakhstan', rating: 2460 },
];

/** Questions people ask about the 2027 edition. The line-ups are complete since 14 Dec 2026, so a name not in them is not playing. */
export const TATA_QUESTIONS: { q: string; a: string }[] = [
  { q: 'Where can I watch Tata Steel Chess 2027 live?', a: 'Every game of the Masters and the Challengers will be on this page as it is played, free and without an account. In Wijk aan Zee you can also follow it in the hall.' },
  { q: 'Is Magnus Carlsen playing in Tata Steel Chess 2027?', a: 'No, he is not in the line-up. He has won the tournament eight times, more than anyone else.' },
  { q: 'Is Sindarov playing in Tata Steel Chess 2027?', a: 'No. The world champion was announced for the Masters and withdrew. Alireza Firouzja withdrew too. Wesley So and Arjun Erigaisi took their places.' },
  { q: 'Is Gukesh or Praggnanandhaa playing?', a: 'No. The Indian players in the Masters are Arjun Erigaisi and Nihal Sarin. Aravindh Chithambaram plays in the Challengers.' },
  { q: 'Who won Tata Steel Chess in 2026?', a: 'Nodirbek Abdusattorov of Uzbekistan won the Masters, and he is back to defend his title. Andy Woodward of the United States won the Challengers and plays in the Masters this year.' },
  { q: 'Can I go and watch in Wijk aan Zee?', a: 'Yes, and entry is free, but you must register first on the organisers\u2019 site. The games are in De Moriaan, the village hall.' },
  { q: 'Is it the same tournament as Tata Steel Chess India?', a: 'No. That is the rapid and blitz event in Kolkata, from 7 to 10 January 2027. This one is classical chess, in the Netherlands.' },
];

/** For visitors and amateur players: what is on, when, and the organisers' page for it. */
export const AROUND_THE_BOARDS: { when: string; what: string; text: string; href: string }[] = [
  {
    when: 'Every round',
    what: 'English commentary in Café de Zon',
    text: 'For the first time the live commentary is given in the village, with an audience: IM Jovanka Houska and GM Simon Williams, from 14:00, after a Dutch warm-up at 13:30.',
    href: OFFICIAL.commentary,
  },
  {
    when: '23 and 24 January',
    what: 'Dutch commentary in the old church',
    text: 'Rounds 7 and 8 of the Masters explained in Dutch in the Dorpskerk, the old church. Free entry.',
    href: `${SITE}/event-program/nederlands-live-commentaar-dorpskerk-wijk-aan-zee`,
  },
  {
    when: '23 and 24 January',
    what: 'The Tata Steel Chess Festival',
    text: 'From 12:00 to 16:00 around the village, for families too: games for children, a treasure hunt, and a bus tour of the steelworks (registration required).',
    href: OFFICIAL.festival,
  },
  {
    when: '23 January',
    what: 'The blitz tournament, new this year',
    text: 'About 100 players, 13 rounds at 3 minutes and 2 seconds a move, in Hotel Het Hoge Duin.',
    href: OFFICIAL.rapidBlitz,
  },
  {
    when: '30 January',
    what: 'The rapid tournament',
    text: 'About 100 players, seven rounds at 15 minutes and 5 seconds a move.',
    href: OFFICIAL.rapidBlitz,
  },
  {
    when: '15 to 31 January',
    what: 'The amateur groups',
    text: 'Three rounds on the first weekend or from 18 to 20 January, or nine rounds from 22 January, in groups of four or ten, in the same hall as the grandmasters.',
    href: OFFICIAL.programme,
  },
];
