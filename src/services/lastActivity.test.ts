import { afterEach, describe, expect, it, vi } from 'vitest';
import { LAST_ACTIVITY_KEY, markActivity, rememberAccountActivity } from './lastActivity';

describe('markActivity', () => {
  afterEach(() => localStorage.clear());

  it('stores the UTC date of the activity', () => {
    markActivity(new Date('2026-12-03T23:30:00Z'));
    expect(localStorage.getItem(LAST_ACTIVITY_KEY)).toBe('2026-12-03');
  });

  it('keeps the latest day', () => {
    markActivity(new Date('2026-12-01T10:00:00Z'));
    markActivity(new Date('2026-12-04T00:10:00Z'));
    expect(localStorage.getItem(LAST_ACTIVITY_KEY)).toBe('2026-12-04');
  });
});

describe('rememberAccountActivity', () => {
  const NOW = Date.parse('2026-12-03T12:00:00Z');
  const answer = (lastAt: string | null, ok = true) =>
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => ({ success: ok, data: { lastAt } }) }));
  afterEach(() => { vi.unstubAllGlobals(); localStorage.clear(); });

  it("writes the account's recent use", async () => {
    answer('2026-12-01T18:00:00.000Z');
    await rememberAccountActivity(NOW);
    expect(localStorage.getItem(LAST_ACTIVITY_KEY)).toBe('2026-12-01');
  });

  it('never moves a newer date back, and ignores old use or a failed read', async () => {
    localStorage.setItem(LAST_ACTIVITY_KEY, '2026-12-02');
    answer('2026-12-01T18:00:00.000Z');
    await rememberAccountActivity(NOW);
    expect(localStorage.getItem(LAST_ACTIVITY_KEY)).toBe('2026-12-02');
    localStorage.clear();
    answer('2026-11-01T18:00:00.000Z');
    await rememberAccountActivity(NOW);
    expect(localStorage.getItem(LAST_ACTIVITY_KEY)).toBeNull();
    answer(null, false);
    await rememberAccountActivity(NOW);
    expect(localStorage.getItem(LAST_ACTIVITY_KEY)).toBeNull();
  });
});
