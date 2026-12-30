import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { boardsEvery, usePolled } from './relay';

let waiting: ((v: string) => void)[];
beforeEach(() => {
  vi.useFakeTimers();
  waiting = [];
  vi.stubGlobal('fetch', vi.fn(() => new Promise((done) => { waiting.push((v) => done({ ok: true, json: async () => v })); })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

let data: string | null;
function Probe() { data = usePolled<string>('/x', 3_000).data; return null; }
const pass = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const answer = (i: number, v: string) => act(async () => { waiting[i](v); await vi.advanceTimersByTimeAsync(0); });

it('reads the blitz every 3 seconds and the others every 15', () => {
  expect([boardsEvery('blitz-open'), boardsEvery('blitz-women-knockout'), boardsEvery('rapid-open'), boardsEvery('masters')]).toEqual([3_000, 3_000, 15_000, 15_000]);
});

it('asks again only when the last answer is in', async () => {
  render(<Probe />);
  await pass(6_500);
  expect(waiting.length).toBe(1);
  await answer(0, 'one');
  expect(data).toBe('one');
  await pass(3_000);
  expect(waiting.length).toBe(2);
});

it('shows a slow answer, asks again after ten seconds, and never goes back to an older one', async () => {
  render(<Probe />);
  await pass(12_500);
  expect(waiting.length).toBe(2);
  await answer(0, 'old');
  expect(data).toBe('old');
  await answer(1, 'new');
  expect(data).toBe('new');
  await pass(16_000);
  expect(waiting.length).toBe(4);
  await answer(3, 'newest');
  await answer(2, 'late');
  expect(data).toBe('newest');
});
