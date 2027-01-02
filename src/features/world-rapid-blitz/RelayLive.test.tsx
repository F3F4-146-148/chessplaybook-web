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

it('moves to the knockout before it starts, also from a tab the visitor pressed, and a tab pressed after that stays', async () => {
  const at = T0 + 20 * MIN;
  const r = (startsAt: number, finished: boolean) => ({ n: 1, name: finished ? 'Round 1' : 'Semifinals', startsAt, finished, ongoing: false, roundIds: ['r1'] });
  const sections = [
    { key: 'blitz-open', label: 'Blitz, open', kind: 'swiss', rounds: [r(T0 - 60 * MIN, true)] },
    { key: 'blitz-women', label: 'Blitz, women', kind: 'swiss', rounds: [r(T0 - 60 * MIN, true)] },
    { key: 'blitz-women-knockout', label: 'Blitz, women knockout', kind: 'knockout', rounds: [r(at, false)] }];
  vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true, json: async () => url.endsWith('/standings') ? { players: [] }
    : /rounds/.test(url) ? { section: /ent\/([^/]+)\/rounds|([^/]+)\/rounds/.exec(url)?.slice(1).find(Boolean), n: 1, name: 'x', ongoing: false, stale: false, boards: /knockout/.test(url) ? [] : [game(1, 'e2e4', '1-0')] }
      : { event: 'e', name: 'E', stale: false, sections } })));
  render(<RelayLive onOpenGame={() => {}} />);
  await pass(100);
  fireEvent.click(screen.getAllByRole('button', { name: 'Women' })[0]);
  await pass(3 * MIN);
  expect(screen.queryByText(/No games in this round yet/)).toBeNull();
  await pass(3.5 * MIN);
  expect(screen.getByText(/No games in this round yet/)).toBeTruthy();
  expect(line()).toMatch(/^Semifinals start /);
  fireEvent.click(screen.getAllByRole('button', { name: 'Blitz' })[0]);
  await pass(2 * MIN);
  expect(screen.queryByText(/No games in this round yet/)).toBeNull();
});

it('shows the games of both knockouts on one page, the chosen one first', async () => {
  const r = (ongoing: boolean) => ({ n: 1, name: 'Semifinals | Game 1', startsAt: T0 - MIN, finished: false, ongoing, roundIds: ['r1'] });
  const sections = [
    { key: 'blitz-open-knockout', label: 'Blitz, open knockout', kind: 'knockout', rounds: [r(true)] },
    { key: 'blitz-women-knockout', label: 'Blitz, women knockout', kind: 'knockout', rounds: [r(true)] }];
  vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true, json: async () => /rounds/.test(url)
    ? { section: /women/.test(url) ? 'blitz-women-knockout' : 'blitz-open-knockout', n: 1, name: 'Semifinals | Game 1', ongoing: true, stale: false, boards: [game(/women/.test(url) ? 7 : 4, 'e2e4', '*')] }
    : { event: 'e', name: 'E', stale: false, sections } })));
  render(<RelayLive onOpenGame={() => {}} />);
  await pass(100);
  expect(screen.getAllByText('A White4').length).toBeGreaterThan(0);
  const other = document.querySelector<HTMLElement>('[data-other-knockout]')!;
  expect(other.textContent).toContain('Women: semifinals, game 1');
  expect(within(other).getAllByText('A White7').length).toBeGreaterThan(0);
});

it('shows every game of a semifinal, the live one first, with the match score above', async () => {
  const p = (name: string) => player(name);
  const boards = Array.from({ length: 8 }, (_, i) => ({ ...game(1, 'e2e4', i === 7 ? '*' : '1-0'), board: i + 1, gameId: `g${i}`, white: p(i % 2 ? 'Bodhana' : 'Tan'), black: p(i % 2 ? 'Lu' : 'Zhu') }));
  vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true, json: async () => /rounds/.test(url)
    ? { section: 'blitz-women-knockout', n: 1, name: 'Semifinals', ongoing: true, stale: false, boards }
    : { event: 'e', name: 'E', stale: false, sections: [{ key: 'blitz-women-knockout', label: 'Blitz, women knockout', kind: 'knockout', rounds: [{ n: 1, name: 'Semifinals', startsAt: T0 - 60 * MIN, finished: false, ongoing: true, roundIds: ['r1'] }] }] } })));
  render(<RelayLive onOpenGame={() => {}} />);
  await pass(100);
  const games = screen.getAllByRole('button', { name: /^Game \d: .* against / });
  expect(games).toHaveLength(8);
  expect(games[0].getAttribute('aria-label')).toMatch(/^Game 4: Bodhana against Lu, in play/);
  expect(document.querySelector('[data-match-scores]')?.textContent).toContain('Bodhana3Lu0After 3 games');
});

/** One blitz round of last year's edition: a game over, a game in play with Black to move, one not started. */
it('marks last year on every board, asks what a finished game answers, and boxes the clock of the side to move', async () => {
  const withClocks = (g: ReturnType<typeof game>, board: number, side: 'w' | 'b') => ({ ...g, board, gameId: `b${board}`, fen: `8/8/8/8/8/8/8/8 ${side} - - 0 1`, white: { ...g.white, clock: 6_000 }, black: { ...g.black, clock: 9_000 } });
  round3 = [withClocks(game(3, 'e2e4', '0-1'), 1, 'w'), withClocks(game(3, 'e2e4', '*'), 2, 'b'), withClocks(game(3, null, '*'), 3, 'w')];
  const opened: unknown[][] = [];
  render(<RelayLive year={2026} onOpenGame={(...a) => opened.push(a)} />);
  await pass(100);
  expect(select().value).toBe('4'); // an edition that is over opens on its last round
  fireEvent.change(select(), { target: { value: '3' } });
  await pass(35_000);
  const cards = [...document.querySelectorAll<HTMLElement>('[data-board-card]')];
  expect(cards.map((c) => within(c).getByText(/^Board/).textContent)).toEqual(['Board 1 \u00b7 2026', 'Board 2 \u00b7 2026', 'Board 3 \u00b7 2026']);
  expect(cards.map((c) => c.querySelector('[data-board-action]')?.textContent ?? null)).toEqual(['Where did White go wrong?', 'Watch this game', null]);
  // the black clock stands first, above the board
  expect(cards.map((c) => [...c.querySelectorAll('[data-clock]')].map((k) => k.getAttribute('data-clock')))).toEqual([['waiting', 'waiting'], ['to-move', 'waiting'], ['waiting', 'waiting']]);
  expect(screen.getByText('Final standings, 2026')).toBeTruthy();
  fireEvent.click(within(cards[0]).getByText('Where did White go wrong?'));
  fireEvent.click(within(cards[1]).getByText('Watch this game'));
  expect(opened).toEqual([['r3', 'b1', true], ['r3', 'b2', undefined]]);
});
