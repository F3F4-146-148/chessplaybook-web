import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

vi.mock('@/services/analytics', () => ({ logGA4Event: vi.fn() }));
import {
  DAILY_LIMIT_EVENT, FREE_PLAN_ALLOWANCE, PUZZLE_ASK_EVENT, hostPuzzleAsk, dailyLimitMessage, limitApplies, dailyLimitTitle, readDailyLimit, reportDailyLimit, whenBack,
} from './freePlanLimit';

const body = { success: false, error: 'daily_limit', feature: 'game_report', limit: 1, resetsAt: '2026-11-20T22:00:00Z' };

describe('readDailyLimit', () => {
  it('reads the 402 the server sends, and nothing else', () => {
    expect(readDailyLimit(402, body)).toEqual({ feature: 'game_report', limit: 1, resetsAt: '2026-11-20T22:00:00Z' });
    expect(readDailyLimit(429, body)).toBeNull();
    expect(readDailyLimit(402, { ...body, error: 'other' })).toBeNull();
    expect(readDailyLimit(402, { ...body, feature: 'puzzles' })).toBeNull();
    expect(readDailyLimit(402, null)).toBeNull();
  });
});

describe('the message', () => {
  it('says when the allowance is back, today or tomorrow, in the visitor\'s own time', () => {
    const reset = new Date('2026-11-20T22:00:00Z');
    const sameDay = new Date(reset.getTime() - 60 * 60 * 1000);
    const time = reset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const midnight = reset.getHours() === 0 && reset.getMinutes() === 0;
    const expected = midnight ? 'tomorrow'
      : reset.toDateString() === sameDay.toDateString() ? `at ${time}` : `tomorrow at ${time}`;
    expect(whenBack(reset.toISOString(), sameDay)).toBe(expected);
    expect(whenBack('not a date')).toBe('tomorrow');
    const localMidnight = new Date(2026, 10, 21, 0, 0, 0);
    expect(whenBack(localMidnight.toISOString(), new Date(2026, 10, 20, 15, 0, 0))).toBe('tomorrow');
  });

  it('has one plain sentence per feature, with no em dash', () => {
    for (const feature of ['game_report', 'explain_position', 'challenge_session', 'opening_session'] as const) {
      const text = dailyLimitMessage({ feature, limit: 3, resetsAt: '2026-11-20T22:00:00Z' });
      expect(text).toMatch(/^You've (used|played) today's /);
      expect(text).not.toContain('—');
      expect(text).not.toMatch(/tomorrow|back at/i);
      expect(text).toContain('Premium has no daily limits.');
    }
  });
});

describe('the allowances', () => {
  it("are the server's own numbers", () => {
    const src = readFileSync('backend/src/services/funnel/freePlanLimits.ts', 'utf8');
    const block = src.slice(src.indexOf('export const FREE_PLAN_LIMITS'), src.indexOf('} as const'));
    for (const [feature, n] of Object.entries(FREE_PLAN_ALLOWANCE)) {
      expect(block).toMatch(new RegExp(`\\b${feature}: ${n},`));
    }
  });
});

describe('reporting a limit', () => {
  it('opens the dialog through one window event, and every title is plain', () => {
    const seen: unknown[] = [];
    const listener = (e: Event) => seen.push((e as CustomEvent).detail);
    window.addEventListener(DAILY_LIMIT_EVENT, listener);
    const limit = { feature: 'opening_session' as const, limit: 1, resetsAt: '2026-11-20T22:00:00Z' };
    reportDailyLimit(limit);
    window.removeEventListener(DAILY_LIMIT_EVENT, listener);
    expect(seen).toEqual([limit]);
    for (const feature of ['game_report', 'explain_position', 'challenge_session', 'opening_session'] as const) {
      const title = dailyLimitTitle({ feature, limit: 3, resetsAt: '' });
      expect(title).toMatch(/^That's today's /);
      expect(title).not.toContain('—');
    }
  });

  it('#521 B2: sends a puzzle refusal to the page that shows the ask while it is mounted, else to the dialog', () => {
    const dialog: unknown[] = [];
    const ask: unknown[] = [];
    const toDialog = (e: Event) => dialog.push((e as CustomEvent).detail);
    const toAsk = (e: Event) => ask.push((e as CustomEvent).detail);
    window.addEventListener(DAILY_LIMIT_EVENT, toDialog);
    window.addEventListener(PUZZLE_ASK_EVENT, toAsk);
    const puzzle = { feature: 'puzzle' as const, limit: 5, resetsAt: '2026-11-20T22:00:00Z' };
    const explanation = { feature: 'puzzle_explanation' as const, limit: 3, resetsAt: '2026-11-20T22:00:00Z' };
    try {
      reportDailyLimit(puzzle);
      expect(dialog).toEqual([puzzle]);
      expect(ask).toEqual([]);

      const release = hostPuzzleAsk();
      reportDailyLimit(puzzle);
      // another limit is still the dialog's, page or not
      reportDailyLimit(explanation);
      expect(ask).toEqual([puzzle]);
      expect(dialog).toEqual([puzzle, explanation]);

      release();
      release(); // twice is harmless: the page's cleanup may run once more than its setup
      reportDailyLimit(puzzle);
      expect(dialog).toEqual([puzzle, explanation, puzzle]);
      expect(ask).toEqual([puzzle]);
    } finally {
      window.removeEventListener(DAILY_LIMIT_EVENT, toDialog);
      window.removeEventListener(PUZZLE_ASK_EVENT, toAsk);
    }
  });
});
