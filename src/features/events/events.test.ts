import { describe, expect, it } from 'vitest';
import type { RelaySection, RelayStanding } from '@/features/world-rapid-blitz/relay';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import responsiveImages from '@/config/responsiveImages.json';
import { eventLines } from './eventLines';
import { calendarUrl, localTime, stageOf, utcTime } from './eventStage';
import { EVENTS } from './events';
import type { ChessEvent } from './eventTypes';
import { TATA_INDIA, TATA_WIJK } from './nextEvents';
import { TATA_STEEL_CHESS_INDIA } from './data/tata-steel-chess-india';
import { CHALLENGERS, HUB_PATH, MASTERS } from '@/features/tata-steel/edition2027';
import { DAY_REPORTS } from '@/features/world-rapid-blitz/dayReports';

/** Every text a visitor reads, by where it is. */
function texts(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return /\.(href|url|src|to|slug|relay|start|end|licenceUrl|source)$/.test(path) ? [] : [[path, value]];
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => texts(v, `${path}.${k}`));
  return [];
}

describe.each(EVENTS)('$slug', (event) => {
  it('has its days in order, each one with an end after its start', () => {
    const times = event.days.flatMap((d) => [Date.parse(d.start), Date.parse(d.end)]);
    expect(times.every(Number.isFinite)).toBe(true);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    for (const d of event.days) {
      const day = new Intl.DateTimeFormat('en-GB', { timeZone: event.place.timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d.start));
      expect(day.replace(',', '')).toBe(d.label);
    }
  });
  it('has no dash or semicolon in its texts', () => {
    expect(texts(event).filter(([, t]) => /[\u2013\u2014;]/.test(t))).toEqual([]);
  });
  it('names every player of its lists in its answer', () => {
    const said = event.playing.join(' ');
    expect(event.fields.flatMap((f) => f.players).filter((p) => !said.includes(p.name))).toEqual([]);
  });
  it('has every photo of its story in the files, in the small sizes too', () => {
    for (const photo of (event.story ?? []).flatMap((s) => s.photo ?? [])) {
      expect(existsSync(join(process.cwd(), 'public', photo.src)), photo.src).toBe(true);
      expect((responsiveImages as Record<string, number[]>)[photo.src], photo.src).toContain(480);
    }
  });
  it('gives each past year one winner a column', () => {
    for (const y of event.past?.years ?? []) expect(y.winners).toHaveLength(event.past!.columns.length);
  });
});

describe('the stages of the page', () => {
  const kolkata = EVENTS[0];
  const start = Date.parse(kolkata.days[0].start);
  it('asks when, then who is leading from the evening before, then who won once that is written', () => {
    expect(stageOf(kolkata, start - 13 * 3_600_000)).toBe('before');
    expect(stageOf(kolkata, start - 11 * 3_600_000)).toBe('during');
    expect(stageOf({ ...kolkata, after: { question: 'Who won?', answer: [] } } as ChessEvent, start)).toBe('after');
  });
  it('tells the first round in Kolkata and in UTC, and in a calendar', () => {
    expect([localTime(kolkata, kolkata.days[0].start), utcTime(kolkata.days[0].start)]).toEqual(['14:00', '08:30']);
    expect(calendarUrl(kolkata, kolkata.days[0])).toContain('dates=20270107T083000Z%2F20270107T143000Z');
  });
});

describe('who is leading in Kolkata', () => {
  const kolkata = EVENTS[0];
  const section = (key: string, total: number, finished: number, startsAt = Date.UTC(2027, 0, 7, 8, 30), extra: string[] = []): RelaySection => ({
    key, label: key, kind: 'swiss',
    rounds: [...Array.from({ length: total }, (_, i) => `Round ${i + 1}`), ...extra].map((name, i) => ({ n: i + 1, name, startsAt: startsAt + i, finished: i < finished, ongoing: false, roundIds: [] })),
  });
  const p = (name: string, score: number) => ({ name, score, rating: 2700, played: 9 }) as RelayStanding;

  it('says when round 1 starts in Kolkata before play', () => {
    expect(eventLines(kolkata, [section('india-rapid-open', 9, 0), section('india-blitz-open', 18, 0)], {}))
      .toEqual(['Rapid, open: round 1 starts on 7 January at 14:00 in Kolkata (08:30 UTC). No round has been played yet.']);
  });
  it('puts the section played last first, and nobody leads a finished one', () => {
    const lines = eventLines(kolkata, [section('india-rapid-open', 9, 9), section('india-blitz-open', 18, 3, Date.UTC(2027, 0, 9))],
      { 'india-rapid-open': [p('Nihal Sarin', 6.5), p('Anand, Viswanathan', 6)], 'india-blitz-open': [p('So, Wesley', 3), p('Dubov, Daniil', 2)] });
    expect(lines).toEqual([
      'Blitz, open, after round 3. Wesley So leads with 3 points. Daniil Dubov has 2 points.',
      'Rapid, open: all 9 rounds are played. Nihal Sarin finished with the most points, 6½ points.',
    ]);
  });
  it('never gives points that hold a playoff (2026, women: 12 from 20 games)', () => {
    expect(eventLines(kolkata, [section('india-blitz-women', 18, 19, 0, ['Tiebreaks'])], { 'india-blitz-women': [p('Yip, Carissa', 12)] }))
      .toEqual(['Blitz, women: all 18 rounds are played, and a playoff for first place was played.']);
  });
});

describe('the events after the World Rapid and Blitz', () => {
  it('links the Kolkata page by its own name and address', () => {
    expect(TATA_INDIA.to).toBe(`/events/${TATA_STEEL_CHESS_INDIA.slug}`);
    expect(TATA_INDIA.name).toBe(TATA_STEEL_CHESS_INDIA.name);
    expect(TATA_WIJK.to).toBe(HUB_PATH);
    // The last report names it in its text, where the name becomes the link.
    expect(DAY_REPORTS['blitz-day-2'].next).toContain('Tata Steel Chess India');
  });

  it('keeps every table of players in order of rating', () => {
    for (const list of [MASTERS, CHALLENGERS]) expect(list.map((p) => p.rating)).toEqual(list.map((p) => p.rating).sort((a, b) => b - a));
    for (const f of TATA_STEEL_CHESS_INDIA.fields) expect(f.players.map((p) => p.rapid)).toEqual(f.players.map((p) => p.rapid).sort((a, b) => b - a));
  });
});
