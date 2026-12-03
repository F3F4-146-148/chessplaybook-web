import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchDailyPosition } from './HomeDaily';

/* Today's position: the page's own address first, used only when it is today's JSON (plan HOME_BOARD_FAST A3, v2). */
const today = new Date().toISOString().slice(0, 10);
const good = (date = today) => ({ success: true, date, data: { id: 'p1', fen: '8/8/8/8/8/8/8/K6k w - - 0 1', moves: ['a1a2', 'h1h2'] } });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const html = () => new Response('<!doctype html><html></html>', { status: 200, headers: { 'content-type': 'text/html' } });

function route(answers: Record<string, () => Response>) {
  const asked: string[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    asked.push(url);
    const hit = Object.entries(answers).find(([k]) => url.endsWith(k));
    return hit ? hit[1]() : new Response('not found', { status: 404 });
  }));
  return asked;
}

afterEach(() => { vi.unstubAllGlobals(); });

describe('fetchDailyPosition', () => {
  it("uses the page's own address when it answers today's JSON", async () => {
    const asked = route({ '/api/puzzles/daily-position': () => json(good()) });
    expect((await fetchDailyPosition())?.data?.id).toBe('p1');
    expect(asked).toEqual(['/api/puzzles/daily-position']);
  });

  it("the site's HTML with 200 (no CloudFront route) falls back to the API host", async () => {
    const asked = route({ '/api/puzzles/daily-position': () => (asked.length === 1 ? html() : json(good())) });
    expect((await fetchDailyPosition())?.data?.id).toBe('p1');
    expect(asked.length).toBe(2);
    expect(asked[1]).toMatch(/^https?:\/\/.+\/api\/puzzles\/daily-position$/);
  });

  it("yesterday's date is not used", async () => {
    const asked = route({ '/api/puzzles/daily-position': () => (asked.length === 1 ? json(good('2000-01-01')) : json(good())) });
    expect((await fetchDailyPosition())?.date).toBe(today);
    expect(asked.length).toBe(2);
  });

  it('an API without the new endpoint: the old /daily', async () => {
    const asked = route({ '/api/puzzles/daily': () => json(good()) });
    expect((await fetchDailyPosition())?.data?.id).toBe('p1');
    expect(asked.at(-1)).toMatch(/\/api\/puzzles\/daily$/);
  });

  it('nothing usable anywhere: null (the card shows it could not load)', async () => {
    route({});
    expect(await fetchDailyPosition()).toBeNull();
  });
});
