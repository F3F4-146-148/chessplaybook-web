/*
  TATA STEEL CHESS INDIA 2027, Kolkata, 7 to 10 January (growth W12, plan EVENT_PAGE_IMPLEMENTATION_PLAN). Facts read on 31 Dec
  2026 from the organisers' site: /information/ (timetable, Kolkata time), /players/ (FIDE's January 2027 ratings, read again 1 Jan 2027), /archive/ (winners;
  the same names on Wikipedia, whose edition numbers count the cancelled 2020 one: 2027 is the 8th). The timetable has no split
  between open and women: they play at the same time, as Lichess's 2026 broadcasts show. Not published: the 2027 prize fund.
*/
import type { ChessEvent } from '../eventTypes';

const SITE = 'https://tatasteelchess.in';

export const TATA_STEEL_CHESS_INDIA: ChessEvent = {
  slug: 'tata-steel-chess-india',
  relay: 'tata-steel-india-2027',
  name: 'Tata Steel Chess India 2027',
  eyebrow: 'Rapid and blitz in Kolkata, 7 to 10 January 2027',
  place: { city: 'Kolkata', timeZone: 'Asia/Kolkata', venue: 'Dhono Dhanyo Auditorium', country: 'India', countryCode: 'IN' },
  organiser: { name: 'Tata Steel Chess India', url: `${SITE}/` },
  before: {
    question: 'When is Tata Steel Chess India 2027?',
    answer: [
      'Tata Steel Chess India 2027 is from Thursday 7 to Sunday 10 January in Kolkata. The rapid is on the first two days and starts at 14:00 in India (08:30 UTC). The blitz is on 9 and 10 January from 15:00 (09:30 UTC).',
      'Viswanathan Anand, Ian Nepomniachtchi, Arjun Erigaisi, Hans Niemann and 13-year-old Faustino Oro play. You can watch every game live on this page, free and without an account.',
    ],
  },
  during: {
    question: 'Who is leading Tata Steel Chess India 2027?',
    answer: ['The rapid is on 7 and 8 January and the blitz on 9 and 10 January. Every game is live below, open and women.'],
  },
  after: null,
  challenge: { champion: 'anand', name: 'Viswanathan Anand', short: 'Anand' },
  sections: [
    { key: 'india-rapid-open', group: 'rapid', name: 'Rapid, open' },
    { key: 'india-rapid-women', group: 'rapid', name: 'Rapid, women' },
    { key: 'india-blitz-open', group: 'blitz', name: 'Blitz, open' },
    { key: 'india-blitz-women', group: 'blitz', name: 'Blitz, women' },
  ],
  days: [
    { label: 'Thursday 7 January', what: 'Rapid, rounds 1 to 5', start: '2027-01-07T08:30:00Z', end: '2027-01-07T14:30:00Z', note: 'A round every 75 minutes. The last one starts at 19:00.' },
    { label: 'Friday 8 January', what: 'Rapid, rounds 6 to 9', start: '2027-01-08T08:30:00Z', end: '2027-01-08T13:15:00Z', note: 'Both rapid winners are known this evening. A playoff, if needed, is at 19:00.' },
    { label: 'Saturday 9 January', what: 'Blitz, rounds 1 to 9', start: '2027-01-09T09:30:00Z', end: '2027-01-09T12:30:00Z', note: 'A round every 20 minutes. The last one starts at 17:40.' },
    { label: 'Sunday 10 January', what: 'Blitz, rounds 10 to 18', start: '2027-01-10T09:30:00Z', end: '2027-01-10T12:30:00Z', note: 'Both blitz winners are known this evening. A playoff, if needed, is at 18:00.' },
  ],
  format: [
    'There are four winners: rapid and blitz, open and women. In the rapid everyone plays everyone once, with 15 minutes each and 10 seconds a move. In the blitz they play twice, with 3 minutes and 2 seconds a move.',
  ],
  playing: [
    'Ten players are in the open section: Viswanathan Anand, Arjun Erigaisi, Nihal Sarin, Aravindh Chithambaram and Pranesh Munirethinam of India, Ian Nepomniachtchi, Daniil Dubov, Hans Niemann of the United States, Aydin Suleymanli of Azerbaijan and Faustino Oro of Argentina.',
    'In the women\u2019s section are Harika Dronavalli, Savitha Shri and Vantika Agrawal of India, Kateryna Lagno, Aleksandra Goryachkina, Carissa Yip of the United States, Stavroula Tsolakidou of Greece, Eline Roebers of the Netherlands and Nurgyul Salimova of Bulgaria. Rakshitta Ravi is the tenth player in the rapid and Koneru Humpy in the blitz.',
  ],
  fields: [
    {
      title: 'Open',
      players: [
        { name: 'Arjun Erigaisi', country: 'India', rapid: 2739, blitz: 2792, note: 'Rapid winner in 2021, blitz winner in 2022' },
        { name: 'Ian Nepomniachtchi', country: 'FIDE', rapid: 2727, blitz: 2725 },
        { name: 'Nihal Sarin', country: 'India', rapid: 2696, blitz: 2722, note: 'Rapid winner in 2022 and 2026' },
        { name: 'Viswanathan Anand', country: 'India', rapid: 2694, blitz: 2706, note: 'Blitz winner in 2018' },
        { name: 'Hans Niemann', country: 'United States', rapid: 2693, blitz: 2728 },
        { name: 'Daniil Dubov', country: 'FIDE', rapid: 2672, blitz: 2750 },
        { name: 'Aravindh Chithambaram', country: 'India', rapid: 2610, blitz: 2564 },
        { name: 'Aydin Suleymanli', country: 'Azerbaijan', rapid: 2588, blitz: 2582 },
        { name: 'Pranesh Munirethinam', country: 'India', rapid: 2578, blitz: 2611 },
        { name: 'Faustino Oro', country: 'Argentina', rapid: 2538, blitz: 2586 },
      ],
    },
    {
      title: 'Women',
      players: [
        { name: 'Aleksandra Goryachkina', country: 'FIDE', rapid: 2482, blitz: 2461, note: 'Rapid winner in 2024' },
        { name: 'Koneru Humpy', country: 'India', rapid: 2438, blitz: 2397, note: 'Blitz only' },
        { name: 'Kateryna Lagno', country: 'FIDE', rapid: 2430, blitz: 2432, note: 'Rapid winner in 2026, blitz winner in 2024' },
        { name: 'Harika Dronavalli', country: 'India', rapid: 2424, blitz: 2349 },
        { name: 'Stavroula Tsolakidou', country: 'Greece', rapid: 2406, blitz: 2429 },
        { name: 'Eline Roebers', country: 'Netherlands', rapid: 2386, blitz: 2375 },
        { name: 'Carissa Yip', country: 'United States', rapid: 2354, blitz: 2340, note: 'Blitz winner in 2026' },
        { name: 'Nurgyul Salimova', country: 'Bulgaria', rapid: 2348, blitz: 2377 },
        { name: 'Savitha Shri', country: 'India', rapid: 2305, blitz: 2262 },
        { name: 'Vantika Agrawal', country: 'India', rapid: 2304, blitz: 2352 },
        { name: 'Rakshitta Ravi', country: 'India', rapid: 2176, blitz: 2225, note: 'Rapid only' },
      ],
    },
  ],
  fieldsNote: 'Rapid and blitz ratings from FIDE\u2019s list of January 2027. Nepomniachtchi, Dubov, Lagno and Goryachkina play under the FIDE flag.',
  past: {
    columns: ['Rapid, open', 'Blitz, open', 'Rapid, women', 'Blitz, women'],
    years: [
      { year: 2026, winners: ['Nihal Sarin', 'Wesley So', 'Kateryna Lagno', 'Carissa Yip'] },
      { year: 2024, winners: ['Magnus Carlsen', 'Magnus Carlsen', 'Aleksandra Goryachkina', 'Kateryna Lagno'] },
      { year: 2023, winners: ['Maxime Vachier-Lagrave', 'Alexander Grischuk', 'Divya Deshmukh', 'Ju Wenjun'] },
      { year: 2022, winners: ['Nihal Sarin', 'Arjun Erigaisi', 'Anna Ushenina', 'Vaishali Rameshbabu'] },
      { year: 2021, winners: ['Arjun Erigaisi', 'Levon Aronian', '', ''] },
      { year: 2019, winners: ['Magnus Carlsen', 'Magnus Carlsen', '', ''] },
      { year: 2018, winners: ['Hikaru Nakamura', 'Viswanathan Anand', '', ''] },
    ],
    note: 'The women\u2019s events began in 2022, and in 2019 there was one title for the rapid and blitz together. The 2020 edition was cancelled because of Covid-19, and there was none in 2025. This is the eighth edition.',
  },
  questions: [
    { question: 'Where can I watch Tata Steel Chess India live?', answer: 'Every game will be on this page as it is played, free and without an account. The organisers\u2019 live commentary is on the Chess.com Events channel on YouTube.' },
    { question: 'Is Viswanathan Anand playing?', answer: 'Yes. Anand plays both the rapid and the blitz. He won the blitz here in 2018 and was second in the rapid in 2026.' },
    { question: 'Is Magnus Carlsen playing Tata Steel Chess India 2027?', answer: 'No. He won both the rapid and the blitz on his last visit, in 2024.' },
    { question: 'Is Gukesh or Praggnanandhaa playing?', answer: 'No, neither is in the line-up. Anand, Arjun Erigaisi and Nihal Sarin play.' },
    { question: 'When are the pairings announced?', answer: 'They are drawn on Wednesday 6 January at 17:00 in Kolkata (11:30 UTC), the evening before the first round.' },
    { question: 'Is it the same tournament as Tata Steel Chess in Wijk aan Zee?', answer: 'No. This is the rapid and blitz event in Kolkata, India. The classical tournament in Wijk aan Zee in the Netherlands is from 15 to 31 January 2027.' },
    { question: 'Can I go and watch in Kolkata?', answer: 'Yes, and entry is free. Passes are given out at the Dhono Dhanyo Auditorium on each day of play, first come, first served.' },
    { question: 'Who won Tata Steel Chess India in 2026?', answer: 'Nihal Sarin won the rapid and Wesley So the blitz. In the women\u2019s events Kateryna Lagno won the rapid and Carissa Yip the blitz.' },
  ],
  next: {
    to: '/tata-steel-chess-tournament',
    label: 'Tata Steel Chess 2027 in Wijk aan Zee',
    text: 'From 16 January, thirteen rounds of classical chess, with Erigaisi, Niemann and Nihal Sarin again.',
  },
  photo: {
    src: '/assets/news/tata-steel-chess-india/howrah-bridge.webp', width: 1600, height: 483,
    alt: 'The Howrah Bridge in Kolkata at night', credit: 'Avikguru, Wikimedia Commons, CC BY 3.0',
  },
  sources: [
    { text: 'Timetable, time controls and entry', label: 'the organisers\u2019 information page', href: `${SITE}/information/` },
    { text: 'Players and ratings', label: 'the organisers\u2019 list of players', href: `${SITE}/players/` },
    { text: 'Past winners', label: 'the organisers\u2019 archive', href: `${SITE}/archive/` },
    { text: 'Photo', label: 'Howrah Bridge at night, Wikimedia Commons', href: 'https://commons.wikimedia.org/wiki/File:Howrah_Bridge_at_night.jpg' },
  ],
};
