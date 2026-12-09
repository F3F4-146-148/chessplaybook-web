/*
  Every tournament and match of Fischer's in our collection (#654, analysis v2 section 4, item 9), generated from his
  classical games (scratchpad genevents.py, 2026-12-09). The score is his games in our collection, not the official
  result: for some events we do not hold every round. Left out: single offhand, league and friendly games and the
  1977 games against a computer. `event` is the PGN event name (or names, separated by |) his games list filters by, with the year.
*/
export interface FischerEvent {
  year: number;
  name: string;
  /** Title matches, Candidates, Interzonals, US Championships, Olympiads: shown before "All events". */
  main: boolean;
  /** PGN event names, separated by |: the games list's ?event= filter matches whole names. */
  event: string;
  w: number;
  d: number;
  l: number;
}

export const FISCHER_EVENTS: FischerEvent[] = [
  { year: 1955, name: "US Junior Championship", main: false, event: "USA-chJ", w: 1, d: 2, l: 2 },
  { year: 1956, name: "Washington", main: false, event: "Washington", w: 4, d: 2, l: 0 },
  { year: 1956, name: "US Open", main: false, event: "USA-op", w: 5, d: 7, l: 0 },
  { year: 1956, name: "US Junior Championship, Philadelphia", main: false, event: "USA-ch Juniors", w: 1, d: 0, l: 0 },
  { year: 1956, name: "US Amateur Championship", main: false, event: "USA-ch amateurs", w: 0, d: 0, l: 1 },
  { year: 1956, name: "Rosenwald Memorial, New York", main: false, event: "New York Rosenwald", w: 2, d: 5, l: 4 },
  { year: 1956, name: "New York", main: false, event: "New York", w: 2, d: 1, l: 2 },
  { year: 1956, name: "Canadian Open, Montreal", main: false, event: "CAN-op", w: 3, d: 2, l: 2 },
  { year: 1957, name: "Match with Max Euwe, New York", main: false, event: "New York m3", w: 0, d: 1, l: 1 },
  { year: 1957, name: "US Junior Championship, San Francisco", main: false, event: "USA-chJ", w: 8, d: 1, l: 0 },
  { year: 1957, name: "US Open, Cleveland", main: false, event: "USA-op", w: 7, d: 4, l: 0 },
  { year: 1957, name: "Match with Rodolfo Tan Cardoso, New York", main: false, event: "New York m4", w: 5, d: 2, l: 1 },
  { year: 1957, name: "US Championship 1957-58, New York", main: true, event: "USA-ch", w: 8, d: 5, l: 0 },
  { year: 1957, name: "West Orange", main: false, event: "West Orange", w: 2, d: 2, l: 2 },
  { year: 1957, name: "Milwaukee", main: false, event: "Milwaukee", w: 9, d: 2, l: 2 },
  { year: 1957, name: "East Orange", main: false, event: "East Orange", w: 6, d: 1, l: 0 },
  { year: 1958, name: "Games in Belgrade", main: false, event: "Belgrade m", w: 0, d: 2, l: 1 },
  { year: 1958, name: "Interzonal, Portorož", main: true, event: "Portoroz Interzonal", w: 6, d: 12, l: 2 },
  { year: 1958, name: "US Championship 1958-59, New York", main: true, event: "USA-ch", w: 6, d: 5, l: 0 },
  { year: 1959, name: "Mar del Plata", main: false, event: "Mar del Plata", w: 8, d: 4, l: 2 },
  { year: 1959, name: "Santiago", main: false, event: "Santiago", w: 7, d: 1, l: 4 },
  { year: 1959, name: "Zurich", main: false, event: "Zuerich", w: 8, d: 5, l: 2 },
  { year: 1959, name: "Candidates tournament, Bled, Zagreb and Belgrade", main: true, event: "Candidats Tournament", w: 8, d: 9, l: 11 },
  { year: 1959, name: "US Championship 1959-60, New York", main: true, event: "USA-ch", w: 7, d: 4, l: 0 },
  { year: 1960, name: "Mar del Plata", main: false, event: "Mar del Plata", w: 13, d: 1, l: 1 },
  { year: 1960, name: "Buenos Aires", main: false, event: "Buenos Aires", w: 3, d: 11, l: 5 },
  { year: 1960, name: "Reykjavik", main: false, event: "Reykjavik", w: 3, d: 1, l: 0 },
  { year: 1960, name: "West Germany - United States, Berlin", main: false, event: "FRG-USA", w: 1, d: 0, l: 0 },
  { year: 1960, name: "Olympiad, Leipzig", main: true, event: "Leipzig olm fin-A|Leipzig olm prel", w: 10, d: 6, l: 2 },
  { year: 1960, name: "US Championship 1960-61, New York", main: true, event: "USA-ch", w: 7, d: 4, l: 0 },
  { year: 1961, name: "Match with Samuel Reshevsky, New York and Los Angeles", main: false, event: "New York/Los Angeles m", w: 2, d: 7, l: 2 },
  { year: 1961, name: "Bled", main: false, event: "Bled", w: 8, d: 11, l: 0 },
  { year: 1962, name: "Interzonal, Stockholm", main: true, event: "Stockholm Interzonal", w: 13, d: 9, l: 0 },
  { year: 1962, name: "Candidates tournament, Curaçao", main: true, event: "Candidats Tournament", w: 8, d: 12, l: 7 },
  { year: 1962, name: "Olympiad, Varna", main: true, event: "Varna olm", w: 8, d: 6, l: 3 },
  { year: 1962, name: "Poland - United States, Warsaw", main: false, event: "POL-USA", w: 1, d: 0, l: 0 },
  { year: 1962, name: "US Championship 1962-63, New York", main: true, event: "USA-ch", w: 6, d: 4, l: 1 },
  { year: 1963, name: "Western Open, Bay City", main: false, event: "Bay City", w: 7, d: 1, l: 0 },
  { year: 1963, name: "New York State Open, Poughkeepsie", main: false, event: "Poughskeepie", w: 6, d: 0, l: 0 },
  { year: 1963, name: "US Championship 1963-64, New York", main: true, event: "USA-ch", w: 11, d: 0, l: 0 },
  { year: 1965, name: "Capablanca Memorial, Havana (by teletype from New York)", main: false, event: "Capablanca mem", w: 12, d: 6, l: 3 },
  { year: 1965, name: "US Championship 1965-66, New York", main: true, event: "USA-ch", w: 8, d: 1, l: 2 },
  { year: 1966, name: "Piatigorsky Cup, Santa Monica", main: false, event: "Santa Monica", w: 7, d: 8, l: 3 },
  { year: 1966, name: "Olympiad, Havana", main: true, event: "La Habana olm fin-A|La Habana olm prel", w: 14, d: 2, l: 1 },
  { year: 1966, name: "US Championship 1966-67, New York", main: true, event: "USA-ch", w: 8, d: 3, l: 0 },
  { year: 1967, name: "Monte Carlo", main: false, event: "Monte Carlo", w: 6, d: 2, l: 1 },
  { year: 1967, name: "Skopje", main: false, event: "Skopje", w: 12, d: 3, l: 2 },
  { year: 1967, name: "Manila", main: false, event: "Meralco", w: 7, d: 1, l: 0 },
  { year: 1967, name: "Interzonal, Sousse (withdrew)", main: true, event: "Sousse Interzonal+", w: 7, d: 3, l: 0 },
  { year: 1968, name: "Vinkovci", main: false, event: "Vinkovci", w: 9, d: 4, l: 0 },
  { year: 1968, name: "Netanya", main: false, event: "Netanya-A", w: 10, d: 3, l: 0 },
  { year: 1970, name: "Soviet Union - Rest of the World, Belgrade", main: true, event: "Belgrade URS-World", w: 2, d: 2, l: 0 },
  { year: 1970, name: "Rovinj and Zagreb", main: false, event: "Rovinj/Zagreb", w: 10, d: 6, l: 1 },
  { year: 1970, name: "Buenos Aires", main: false, event: "Buenos Aires", w: 13, d: 4, l: 0 },
  { year: 1970, name: "Olympiad, Siegen", main: true, event: "Siegen olm", w: 9, d: 4, l: 1 },
  { year: 1970, name: "Interzonal, Palma de Mallorca", main: true, event: "Palma de Mallorca Interzonal", w: 15, d: 7, l: 1 },
  { year: 1971, name: "Candidates match with Mark Taimanov, Vancouver", main: true, event: "Candidats qf3", w: 6, d: 0, l: 0 },
  { year: 1971, name: "Candidates match with Bent Larsen, Denver", main: true, event: "Candidats sf1", w: 6, d: 0, l: 0 },
  { year: 1971, name: "Candidates final with Tigran Petrosian, Buenos Aires", main: true, event: "Candidats final", w: 5, d: 3, l: 1 },
  { year: 1972, name: "World Championship match with Boris Spassky, Reykjavik", main: true, event: "World Championship 28th", w: 7, d: 11, l: 3 },
  { year: 1992, name: "Match with Boris Spassky, Sveti Stefan and Belgrade", main: true, event: "St Stefan/Belgrade m", w: 10, d: 15, l: 5 },
];
