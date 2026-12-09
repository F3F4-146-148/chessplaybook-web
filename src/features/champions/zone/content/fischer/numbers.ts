/*
  Fischer in numbers (#654, analysis v2 section 4, item 8), generated from his classical games in our collection
  (scratchpad gennumbers.py and openings2.py, 2026-12-09; the chart leaves out the 1977 games against a computer, the
  openings count them, as his games list does). CAREER is his
  result by year. OPENINGS are his five most played opening groups with each colour, as contiguous ECO ranges, so each
  row opens his games list at ?ecoFrom=&ecoTo=&color=. `train` is the opening trainer's repertoire for that side.
*/
export interface CareerYear { year: number; w: number; d: number; l: number }
export interface FischerOpening {
  side: 'white' | 'black';
  name: string;
  from: string;
  to: string;
  w: number;
  d: number;
  l: number;
  train?: string;
}

export const FISCHER_CAREER: CareerYear[] = [
  { year: 1955, w: 1, d: 2, l: 2 },
  { year: 1956, w: 17, d: 17, l: 9 },
  { year: 1957, w: 46, d: 18, l: 6 },
  { year: 1958, w: 12, d: 19, l: 3 },
  { year: 1959, w: 38, d: 23, l: 19 },
  { year: 1960, w: 37, d: 23, l: 8 },
  { year: 1961, w: 10, d: 18, l: 2 },
  { year: 1962, w: 37, d: 31, l: 11 },
  { year: 1963, w: 25, d: 1, l: 0 },
  { year: 1965, w: 20, d: 7, l: 5 },
  { year: 1966, w: 30, d: 13, l: 4 },
  { year: 1967, w: 32, d: 9, l: 3 },
  { year: 1968, w: 19, d: 7, l: 0 },
  { year: 1969, w: 1, d: 0, l: 0 },
  { year: 1970, w: 49, d: 23, l: 3 },
  { year: 1971, w: 17, d: 4, l: 1 },
  { year: 1972, w: 7, d: 11, l: 3 },
  { year: 1992, w: 10, d: 15, l: 5 },
];

export const FISCHER_OPENINGS: FischerOpening[] = [
  { side: 'white', name: "Against the Sicilian", from: 'B20', to: 'B89', w: 73, d: 34, l: 10 },
  { side: 'white', name: "Ruy Lopez", from: 'C60', to: 'C99', w: 65, d: 32, l: 9 },
  { side: 'white', name: "Against the Caro-Kann", from: 'B10', to: 'B19', w: 15, d: 13, l: 4 },
  { side: 'white', name: "Against the French", from: 'C00', to: 'C19', w: 18, d: 6, l: 6 },
  { side: 'white', name: "King's Indian Attack", from: 'A04', to: 'A09', w: 17, d: 4, l: 3 },
  { side: 'black', name: "King's Indian Defence", from: 'E60', to: 'E99', w: 42, d: 46, l: 18 },
  { side: 'black', name: "Sicilian Najdorf", from: 'B90', to: 'B99', w: 36, d: 23, l: 7, train: 'najdorf' },
  { side: 'black', name: "Other Sicilians", from: 'B20', to: 'B89', w: 28, d: 16, l: 3 },
  { side: 'black', name: "Against the Queen's Gambit", from: 'D06', to: 'D69', w: 10, d: 13, l: 3 },
  { side: 'black', name: "Against the English", from: 'A10', to: 'A39', w: 16, d: 9, l: 1 },
];
