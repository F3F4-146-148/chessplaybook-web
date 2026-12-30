import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import routeMeta from '@/config/route-meta.json';
import { EVENT_DAYS, dayBySlug } from './days';
import { daySlots, notesPage, shortName, upsets, type LiveNote } from './dayRounds';
import type { RelayBoard, RelaySection } from './relay';

const at = (d: number, h: number, m = 5) => Date.UTC(2026, 11, d, h, m);
const round = (n: number, startsAt: number, state: 'done' | 'live' | '') => ({ n, name: `Round ${n}`, startsAt, finished: state === 'done', ongoing: state === 'live', roundIds: [] });
const section = (key: string, rounds: RelaySection['rounds']): RelaySection => ({ key, label: key, kind: 'swiss', rounds });

it("takes the day's begun rounds, both sections of one start together, newest first", () => {
  const slots = daySlots(dayBySlug('rapid-day-2')!, [
    section('rapid-open', [round(5, at(26, 16), 'done'), round(6, at(27, 11), 'done'), round(7, at(27, 12, 25), 'live'), round(8, at(27, 13, 45), '')]),
    section('rapid-women', [round(5, at(27, 11), 'done'), round(6, at(27, 12, 25), 'live')]),
    section('blitz-open', [round(1, at(27, 11), 'live')]),
  ]);
  expect(slots.map((s) => s.rounds.map((r) => `${r.section.key}-${r.round.n}`))).toEqual([['rapid-open-7', 'rapid-women-6'], ['rapid-open-6', 'rapid-women-5']]);
});

it('puts the same knockout game of both sections together, a game without a start time too', () => {
  const ko = (key: string, m: number): RelaySection => ({ ...section(key, [round(1, at(30, 14, m), 'done'), { ...round(2, 0, 'live'), startsAt: null }, { ...round(3, 0, ''), startsAt: null }]), kind: 'knockout' });
  const slots = daySlots(dayBySlug('blitz-day-2')!, [section('blitz-open', [round(19, at(30, 13, 32), 'done')]), ko('blitz-open-knockout', 32), ko('blitz-women-knockout', 17)]);
  expect(slots.map((s) => s.rounds.map((r) => `${r.section.key}-${r.round.n}`))).toEqual([
    ['blitz-open-knockout-2', 'blitz-women-knockout-2'], ['blitz-open-knockout-1', 'blitz-women-knockout-1'], ['blitz-open-19']]);
});

it('calls a win by the much lower rated player an upset, the strongest loser first', () => {
  const b = (gameId: string, w: number, bl: number, result: string) => ({ gameId, white: { rating: w }, black: { rating: bl }, result }) as unknown as RelayBoard;
  const boards = [b('a', 2500, 2700, '1-0'), b('b', 2700, 2300, '0-1'), b('c', 2700, 2300, '1-0'), b('d', 2650, 2720, '1-0'), b('e', 2300, 2700, '1/2-1/2'), b('f', 2300, 2700, '*')];
  expect(upsets(boards).map((u) => [u.board.gameId, u.gap])).toEqual([['a', 200], ['b', 400]]);
  expect(upsets(boards, 2)).toEqual([]);
});

it('shortens a name to its initial', () => {
  expect(shortName('Muzychuk, Mariya')).toBe('M. Muzychuk');
  expect(shortName('Praggnanandhaa R')).toBe('Praggnanandhaa R');
});

it("a live day's heading is its page's in route-meta too", () => {
  for (const d of EVENT_DAYS.filter((x) => x.live)) {
    const entry = (routeMeta as Record<string, { heading?: string }>)[`news/world-rapid-blitz-2026/${d.slug}`];
    if (!entry.heading?.includes('Live')) continue; // its report is out
    expect(entry.heading).toBe(d.live!.heading);
  }
});

it('has notes that name a round and use no em dash', () => {
  const { notes } = JSON.parse(readFileSync('public/live/world-rapid-blitz-2026.json', 'utf8')) as { notes: LiveNote[] };
  for (const n of notes) {
    expect(n.round).toMatch(/^(rapid|blitz)-(open|women)(-knockout)?-\d+$/);
    expect(n.paragraphs.join(' ')).not.toMatch(/[\u2014\u2013;]/);
  }
});

it("links a round's lines on its day's page only while that day is live and the lines are there", () => {
  const live = EVENT_DAYS.find((d) => d.live);
  const open = section('rapid-open', []);
  const notes: LiveNote[] = [{ round: 'rapid-open-8', paragraphs: ['a'] }, { round: 'rapid-open-1', paragraphs: ['b'] }];
  if (live) {
    const r = round(8, Date.parse(`${live.date}T13:45:00Z`), 'done');
    expect(notesPage(open, r, notes)).toBe(`/news/world-rapid-blitz-2026/${live.slug}`);
    expect(notesPage(open, { ...r, n: 7 }, notes)).toBeNull();
  }
  // Day 1 has its report, so nothing of its rounds is on a live page.
  expect(notesPage(open, round(1, at(26, 11), 'done'), notes)).toBeNull();
});
