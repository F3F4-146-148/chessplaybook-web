/**
 * WHO IS LEADING, IN SENTENCES (owner, 2026-12-28): ChatGPT reads the served page and runs no code, so
 * it saw a page without a single result. The same sentences are written into the served page
 * (scripts/events/bake-live-page.mjs) and kept up to date in the browser (LiveBrief). Only type imports from the relay, so
 * the script can read this file.
 */
import type { RelaySection, RelayStanding } from './relay';
import { displayName, scoreLabel } from './names.ts';

const MAX_NAMES = 6;
const join = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
const points = (n: number) => `${scoreLabel(n)} ${n === 1 || n === 0.5 ? 'point' : 'points'}`;

/** Where an event is played: its city in a sentence, and its time zone by name (never a fixed number of hours). */
export interface EventPlace { city: string; timeZone: string }
const ISTANBUL: EventPlace = { city: 'Istanbul', timeZone: 'Europe/Istanbul' };

const clock = (at: number, timeZone: string) => new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);

/** "on 29 December at 14:00 in Istanbul (11:00 UTC)". The broadcast starts a round two minutes after the programme's time. */
function startTime(startsAt: number, place: EventPlace): string {
  const at = startsAt - (startsAt % 300_000);
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: place.timeZone, day: 'numeric', month: 'long' }).format(at);
  return `on ${day} at ${clock(at, place.timeZone)} in ${place.city} (${clock(at, 'UTC')} UTC)`;
}

/** "after round 5", or "round 6 is being played": the points then already hold its finished games. Our data calls a round
    ongoing from its planned time, and it can start much later (2026-12-29), so it counts once somebody has finished it. */
function stage(section: RelaySection, standings: RelayStanding[]): string | null {
  const playing = section.rounds.find((r) => r.ongoing);
  if (playing) return standings.some((p) => p.played >= playing.n) ? `round ${playing.n} is being played` : `after round ${playing.n - 1}`;
  const done = section.rounds.filter((r) => r.finished).at(-1);
  return done ? `after round ${done.n}` : null;
}

function group(players: RelayStanding[], verb: [string, string]): string {
  const score = points(players[0].score);
  if (players.length === 1) return `${displayName(players[0].name)} ${verb[0]} ${score}`;
  if (players.length <= MAX_NAMES) return `${join(players.map((p) => displayName(p.name)))} ${verb[1]} ${score}`;
  return `${players.length} players ${verb[1]} ${score}, among them ${join(players.slice(0, 3).map((p) => displayName(p.name)))}`;
}

/** "World Blitz, women, after round 5. Lei Tingjie leads with 5 points. A and B have 4½ points."; before play, when it starts. */
export function briefLine(event: 'rapid' | 'blitz', section: RelaySection, standings: RelayStanding[]): string | null {
  // The blitz Swiss only decides who plays the knockout: once it is over nobody "leads" (30 December 2026).
  const over = event === 'blitz' && section.rounds.every((r) => r.finished);
  return leaderLine(`World ${event === 'rapid' ? 'Rapid' : 'Blitz'}, ${section.key.endsWith('women') ? 'women' : 'open'}`, section, standings, ISTANBUL, over);
}

/** The same for any event, with the section's name as a sentence says it. `swissOver`: a Swiss that only fed a knockout. */
export function leaderLine(name: string, section: RelaySection, standings: RelayStanding[], place: EventPlace, swissOver = false): string | null {
  // Lichess adds a playoff as one more round and counts its games in the points (Kolkata 2026, women's blitz: 12 from 20),
  // so once there is one the table says nothing about the event's score.
  const rounds = section.rounds.filter((r) => !/tie.?break|play.?off/i.test(r.name));
  if (rounds.length > 0 && rounds.length < section.rounds.length && rounds.every((r) => r.finished)) {
    const on = section.rounds.some((r) => !r.finished);
    return `${name}: all ${rounds.length} rounds are played, and a playoff for first place ${on ? 'follows' : 'was played'}.`;
  }
  const at = stage(section, standings);
  const best = standings[0]?.score ?? 0;
  if (!at) return section.rounds[0]?.startsAt ? `${name}: round 1 starts ${startTime(section.rounds[0].startsAt, place)}. No round has been played yet.` : null;
  if (at === 'after round 0') return `${name}: no game of round 1 has finished yet.`;
  if (best === 0) return section.rounds[0].finished ? null : `${name}, ${at}.`;
  const over = swissOver;
  const top = Math.max(...standings.map((p) => p.score));
  const byRating = (a: RelayStanding, b: RelayStanding) => (b.rating ?? 0) - (a.rating ?? 0);
  const on = (score: number) => standings.filter((p) => p.score === score).sort(byRating);
  // A round robin that is over: nobody "leads", and with a tie at the top the playoff decides, which this table cannot tell.
  if (!over && section.rounds.every((r) => r.finished)) {
    return `${name}: all ${section.rounds.length} rounds are played. ${group(on(top), ['finished with the most points,', 'finished with the most points,'])}.`;
  }
  const second = Math.max(0, ...standings.map((p) => p.score).filter((s) => s < top));
  const lines = over
    ? [`${name}: all ${section.rounds.length} rounds of the Swiss are played, and the top four go on to the semifinals and the final.`, `${group(on(top), ['finished with the most points,', 'finished with the most points,'])}.`]
    : [`${name}, ${at}.`, `${group(on(top), ['leads with', 'lead with'])}.`];
  if (second > 0) lines.push(`${group(on(second), over ? ['had', 'had'] : ['has', 'have'])}.`);
  return lines.join(' ');
}

/** "Updated at 16:42 in Istanbul." */
export function updatedLine(now: number, place: EventPlace = ISTANBUL): string {
  return `Updated at ${clock(now, place.timeZone)} in ${place.city}.`;
}
