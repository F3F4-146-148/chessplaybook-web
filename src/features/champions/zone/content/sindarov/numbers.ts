/*
  Sindarov in numbers (W4 B6), from his 737 classical games in our collection, to 2026-12-10
  (scripts/champions/sindarov_page_numbers.py, 2026-12-12). Classical by backend/src/config/gameClassical.json: knockout
  tiebreaks, rapid, blitz, online and Freestyle (Chess960) games are left out. OPENINGS are his five most played opening
  groups with each colour, as contiguous ECO ranges, so each row opens his games list at ?ecoFrom=&ecoTo=&color=.
*/
import type { CareerYear, ChampionOpening } from '../../championZoneContent';

export const SINDAROV_CLASSICAL_GAMES = 737;

export const SINDAROV_CAREER: CareerYear[] = [
  { year: 2014, w: 6, d: 3, l: 3 },
  { year: 2015, w: 10, d: 7, l: 11 },
  { year: 2016, w: 17, d: 18, l: 11 },
  { year: 2017, w: 29, d: 19, l: 18 },
  { year: 2018, w: 58, d: 32, l: 24 },
  { year: 2019, w: 41, d: 24, l: 13 },
  { year: 2020, w: 13, d: 9, l: 5 },
  { year: 2021, w: 17, d: 25, l: 6 },
  { year: 2022, w: 23, d: 20, l: 5 },
  { year: 2023, w: 31, d: 36, l: 8 },
  { year: 2024, w: 30, d: 32, l: 11 },
  { year: 2025, w: 19, d: 33, l: 2 },
  { year: 2026, w: 22, d: 42, l: 4 },
];

export const SINDAROV_OPENINGS: ChampionOpening[] = [
  { side: 'white', name: "Against the Sicilian", from: 'B20', to: 'B99', w: 55, d: 45, l: 14 },
  { side: 'white', name: "Italian and other 1.e4 e5", from: 'C20', to: 'C59', w: 40, d: 39, l: 16 },
  { side: 'white', name: "Ruy Lopez", from: 'C60', to: 'C99', w: 13, d: 15, l: 3 },
  { side: 'white', name: "Against the French", from: 'C00', to: 'C19', w: 19, d: 8, l: 6 },
  { side: 'white', name: "Against the Caro-Kann", from: 'B10', to: 'B19', w: 14, d: 9, l: 5 },
  { side: 'black', name: "Against the Ruy Lopez", from: 'C60', to: 'C99', w: 17, d: 21, l: 16 },
  { side: 'black', name: "King's Indian", from: 'E60', to: 'E99', w: 25, d: 17, l: 8 },
  { side: 'black', name: "Sicilian Defence", from: 'B20', to: 'B99', w: 20, d: 16, l: 5 },
  { side: 'black', name: "Against the Italian and other 1.e4 e5", from: 'C20', to: 'C59', w: 19, d: 18, l: 7 },
  { side: 'black', name: "Against the English", from: 'A10', to: 'A39', w: 7, d: 18, l: 6 },
];
