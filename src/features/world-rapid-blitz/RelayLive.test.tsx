import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RelayLive } from './RelayLive';
import { splitLabel } from './RelayControls';

vi.mock('@/components/chess/ChessBoard', () => ({ ChessBoard: () => null }));

/** Between two rounds, as on 26 December 2026: round 2 is over, round 3's time has passed and Lichess has no games for it. */
const MIN = 60_000;
const T0 = new Date(2026, 11, 26, 16, 2).getTime();
const player = (name: string) => ({ name, title: 'GM', rating: 2700, fed: 'NOR', clock: null });
const game = (n: number, lastMove: string | null, result: string) => ({ board: 1, roundId: `r${n}`, gameId: `g${n}`, white: player(`White${n}, A`), black: player(`Black${n}, B`), fen: '8/8/8/8/8/8/8/8 w - - 0 1', lastMove, result });

const standings = ['Sarana, Alexey', 'Ansat, Aldiyar', 'Livaic, Leon', 'Niemann, Hans Moke', 'Carlsen, Magnus', 'Caruana, Fabiano'].map((name, i) => ({ rank: i + 1, name, title: 'GM', fed: 'NOR', rating: 2700, played: 2, score: 2 - i * 0.5 < 0 ? 0 : 2 - i * 0.5, performance: null, tiebreaks: [] }));

let round3: ReturnType<typeof game>[];
let round2Result = '1-0';
beforeEach(() => {
  round3 = [];
  round2Result = '1-0';
  vi.useFakeTimers({ now: T0 });
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    const n = Number(/rounds\/(\d+)$/.exec(url)?.[1] ?? 0);
    const round = (k: number, startsAt: number, finished: boolean, ongoing: boolean) => ({ n: k, name: `Round ${k}`, startsAt, finished, ongoing, roundIds: [`r${k}`] });
    if (url.endsWith('/standings')) return { ok: true, json: async () => ({ players: standings }) };
    const body = n
      ? { section: 'rapid-open', n, name: `Round ${n}`, ongoing: n === 3 && round3.length > 0, stale: false, boards: n === 3 ? round3 : [game(n, 'e2e4', n === 2 ? round2Result : '1-0')] }
      : { event: 'e', name: 'E', stale: false, sections: [{ key: 'rapid-open', label: 'Rapid, open', kind: 'swiss', rounds: [
        round(1, T0 - 180 * MIN, true, false), round(2, T0 - 97 * MIN, round2Result !== '*', round2Result === '*'), round(3, T0 - 17 * MIN, false, true), round(4, T0 + 63 * MIN, false, false)] }] };
    return { ok: true, json: async () => body };
  }));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

const pass = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const line = () => document.querySelector('[data-start-line]')?.textContent;
const select = () => screen.getByRole<HTMLSelectElement>('combobox');

it('keeps the last round until the next one is paired, then shows its boards', async () => {
  render(<RelayLive onOpenGame={() => {}} delayMin={() => 5} whileWaiting={(_, before) => <a href="/x">Read about {before.name.toLowerCase()}</a>} />);
  await pass(100);
  expect(select().value).toBe('2');
  expect(screen.getAllByText('A White2').length).toBeGreaterThan(0);
  expect(screen.queryByText(/No games in this round/)).toBeNull();
  expect(select().textContent).not.toContain('in play');
  expect(line()).toMatch(/^Round 3 is running late\.It was planned for .* The games appear here by themselves/);
  expect(screen.getByText('Read about round 2')).toBeTruthy();

  await pass(2 * MIN);
  expect(select().value).toBe('2');

  round3 = [game(3, null, '*')];
  await pass(35_000);
  expect(select().value).toBe('3'); // paired: its boards, before any move (owner, 2026-12-29)
  expect(screen.getAllByText('A White3').length).toBeGreaterThan(0);
  expect(select().textContent).not.toContain('in play');
  expect(line()).toMatch(/^Round 3 is running late\./);

  round3 = [game(3, 'e2e4', '*')];
  await pass(35_000);
  expect(select().value).toBe('3');
  expect(screen.getAllByText('A White3').length).toBeGreaterThan(0);
  expect(line()).toMatch(/^Round 4 starts in /);
  expect(screen.queryByText('Read about round 2')).toBeNull();
});

it('moves to a paired round, and again when it begins, whatever round was chosen', async () => {
  render(<RelayLive onOpenGame={() => {}} />);
  await pass(100);
  fireEvent.change(select(), { target: { value: '1' } });
  round3 = [game(3, null, '*')];
  await pass(35_000);
  expect(select().value).toBe('3');
  fireEvent.change(select(), { target: { value: '1' } });
  await pass(65_000);
  expect(select().value).toBe('1');
  round3 = [game(3, 'e2e4', '*')];
  await pass(35_000);
  expect(select().value).toBe('3');
});

it('moves to the next round at its first move although a game of the round before never ended', async () => {
  round2Result = '*';
  render(<RelayLive onOpenGame={() => {}} />);
  await pass(100);
  expect(select().value).toBe('2');
  round3 = [game(3, 'e2e4', '*')];
  await pass(35_000);
  expect(select().value).toBe('3');
});

it('moves to a round that begins whatever round was chosen, and from an older one shows the way back to it', async () => {
  render(<RelayLive onOpenGame={() => {}} />);
  await pass(100);
  fireEvent.change(select(), { target: { value: '1' } });
  await pass(100);
  expect(select().value).toBe('1');
  round3 = [game(3, 'e2e4', '*')];
  await pass(35_000);
  expect(select().value).toBe('3');
  fireEvent.change(select(), { target: { value: '1' } });
  await pass(100);
  expect(document.querySelector('[data-newer-round]')?.textContent).toContain('Round 3 is in play.');
  fireEvent.click(screen.getByRole('button', { name: 'Go to round 3' }));
  await pass(100);
  expect(select().value).toBe('3');
});

it('names the event and its section from the labels', () => {
  expect(splitLabel('Rapid, women')).toEqual({ group: 'Rapid', part: 'Women' });
  expect(splitLabel('Blitz, open knockout')).toEqual({ group: 'Knockout', part: 'Open' });
  expect(splitLabel('Masters')).toEqual({ group: 'Masters', part: '' });
});

it('shows the first places above the boards, and a press opens the whole table', async () => {
  render(<RelayLive onOpenGame={() => {}} />);
  await pass(100);
  const leaders = document.querySelector<HTMLElement>('[data-leaders]')!;
  expect(leaders.textContent).toContain('See all 6');
  expect(within(leaders).getByText('Sarana')).toBeTruthy();
  expect(within(leaders).queryByText('Caruana')).toBeNull();
  fireEvent.click(leaders);
  await pass(100);
  const [table] = screen.getAllByRole('table');
  expect(table.textContent).toContain('Fabiano Caruana');
  // Under the table, the last round's boards stay, to open and replay (owner, 2026-12-27).
  expect(screen.getByText('The boards of round 2')).toBeTruthy();
  expect(screen.getAllByText('A White2').length).toBeGreaterThan(0);
  expect(select().value).toBe('2');
  expect(document.querySelector('[data-leaders]')).toBeNull();
});

it('goes one round back with the arrow', async () => {
  render(<RelayLive onOpenGame={() => {}} />);
  await pass(100);
  fireEvent.click(screen.getByRole('button', { name: 'Previous round' }));
  await pass(100);
  expect(select().value).toBe('1');
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Previous round' }).disabled).toBe(true);
});
