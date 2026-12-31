/**
 * WHEN THE MENU'S LIVE SIGN IS ON: every event we broadcast, its dates and its playing hours, in one list.
 *
 * Until 2026-12-26 the sign knew only the World Championship match, so it stayed dark on the first day of the Rapid and
 * Blitz (owner). A new event is a new entry here. No imports: the Vite config builds the pre-paint script from it.
 *
 * All times are UTC. `from` and `to` are the event: the sign is there, rest days included. `play` is one entry a day,
 * from the first round's start to about when the last round ends: the sign says live and its dot pulses.
 */
export interface LiveEvent {
  path: string;
  from: string;
  to: string;
  play: [start: string, end: string][];
}

/** Tata Steel's classical rounds: 13:00 UTC (14:00 in Wijk aan Zee), about six hours. */
const TATA_ROUND_DAYS = [16, 17, 18, 19, 20, 22, 23, 24, 26, 27, 29, 30];

export const LIVE_EVENTS: LiveEvent[] = [
  {
    // features/world-rapid-blitz/days.ts
    path: '/world-rapid-blitz-championship',
    from: '2026-12-26T00:00Z',
    to: '2026-12-31T00:00Z',
    play: [
      ['2026-12-26T11:00Z', '2026-12-26T17:30Z'],
      ['2026-12-27T11:00Z', '2026-12-27T16:15Z'],
      ['2026-12-28T11:00Z', '2026-12-28T16:30Z'],
      ['2026-12-29T11:00Z', '2026-12-29T17:25Z'],
      ['2026-12-30T11:00Z', '2026-12-30T18:00Z'],
    ],
  },
  {
    // features/events/data/tata-steel-chess-india.ts
    path: '/events/tata-steel-chess-india',
    from: '2027-01-07T00:00Z',
    to: '2027-01-11T00:00Z',
    play: [
      ['2027-01-07T08:30Z', '2027-01-07T14:30Z'],
      ['2027-01-08T08:30Z', '2027-01-08T13:15Z'],
      ['2027-01-09T09:30Z', '2027-01-09T12:30Z'],
      ['2027-01-10T09:30Z', '2027-01-10T12:30Z'],
    ],
  },
  {
    // features/tata-steel/edition2027.ts
    path: '/tata-steel-chess-tournament',
    from: '2027-01-16T00:00Z',
    to: '2027-02-01T00:00Z',
    play: [
      ...TATA_ROUND_DAYS.map((d): [string, string] => [`2027-01-${d}T13:00Z`, `2027-01-${d}T19:00Z`]),
      ['2027-01-31T11:00Z', '2027-01-31T17:00Z'],
    ],
  },
];

const within = (now: number, from: string, to: string) => now >= Date.parse(from) && now < Date.parse(to);

/** The event that is on at `now`, and whether its games are being played. */
export function liveEventAt(now: number): { path: string; playing: boolean } | null {
  const event = LIVE_EVENTS.find((e) => within(now, e.from, e.to));
  return event ? { path: event.path, playing: event.play.some(([a, b]) => within(now, a, b)) } : null;
}
