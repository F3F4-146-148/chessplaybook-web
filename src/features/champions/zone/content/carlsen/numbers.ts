/*
  Carlsen in numbers (#654 B6), from his 1655 classical games in our collection, to 2026-06-05
  (scripts/champions/carlsen_page_numbers.py, 2026-12-10). Left out (70 games, D9): tiebreaks, rapid knockouts,
  the 2024 Freestyle events, exhibitions against the world, and the 2005 World Cup's and Elista 2007's rapid tiebreaks.
  CAREER is his result by year. OPENINGS are his five most played opening groups with each colour, as contiguous ECO
  ranges, so each row opens his games list at ?ecoFrom=&ecoTo=&color=. No row matches a trainer repertoire exactly.
*/
import type { CareerYear, ChampionOpening } from '../../championZoneContent';

export const CARLSEN_CLASSICAL_GAMES = 1655;

export const CARLSEN_CAREER: CareerYear[] = [
  { year: 2001, w: 14, d: 15, l: 19 },
  { year: 2002, w: 25, d: 13, l: 20 },
  { year: 2003, w: 46, d: 37, l: 20 },
  { year: 2004, w: 49, d: 42, l: 25 },
  { year: 2005, w: 35, d: 46, l: 20 },
  { year: 2006, w: 45, d: 47, l: 11 },
  { year: 2007, w: 31, d: 53, l: 18 },
  { year: 2008, w: 38, d: 46, l: 14 },
  { year: 2009, w: 18, d: 43, l: 5 },
  { year: 2010, w: 26, d: 27, l: 9 },
  { year: 2011, w: 21, d: 35, l: 4 },
  { year: 2012, w: 23, d: 30, l: 3 },
  { year: 2013, w: 24, d: 33, l: 4 },
  { year: 2014, w: 21, d: 28, l: 6 },
  { year: 2015, w: 28, d: 34, l: 10 },
  { year: 2016, w: 19, d: 32, l: 3 },
  { year: 2017, w: 15, d: 32, l: 6 },
  { year: 2018, w: 18, d: 56, l: 2 },
  { year: 2019, w: 31, d: 47, l: 4 },
  { year: 2020, w: 9, d: 13, l: 2 },
  { year: 2021, w: 22, d: 28, l: 2 },
  { year: 2022, w: 19, d: 19, l: 1 },
  { year: 2023, w: 30, d: 27, l: 6 },
  { year: 2024, w: 8, d: 8, l: 2 },
  { year: 2025, w: 8, d: 7, l: 1 },
  { year: 2026, w: 7, d: 5, l: 5 },
];

export const CARLSEN_OPENINGS: ChampionOpening[] = [
  { side: 'white', name: "Against the Sicilian", from: 'B20', to: 'B99', w: 82, d: 62, l: 24 },
  { side: 'white', name: "Ruy Lopez", from: 'C60', to: 'C99', w: 59, d: 53, l: 9 },
  { side: 'white', name: "Queen's Gambit", from: 'D30', to: 'D69', w: 40, d: 35, l: 9 },
  { side: 'white', name: "English Opening", from: 'A10', to: 'A39', w: 26, d: 34, l: 10 },
  { side: 'white', name: "Catalan and Queen's Indian", from: 'E00', to: 'E19', w: 27, d: 28, l: 4 },
  { side: 'black', name: "Sicilian Defence", from: 'B20', to: 'B99', w: 62, d: 84, l: 31 },
  { side: 'black', name: "Against the Ruy Lopez", from: 'C60', to: 'C99', w: 29, d: 89, l: 12 },
  { side: 'black', name: "Queen's Gambit Declined", from: 'D30', to: 'D69', w: 13, d: 54, l: 16 },
  { side: 'black', name: "Queen's Indian and against the Catalan", from: 'E00', to: 'E19', w: 25, d: 38, l: 16 },
  { side: 'black', name: "Against the Italian and other 1.e4 e5", from: 'C20', to: 'C59', w: 14, d: 37, l: 9 },
];
