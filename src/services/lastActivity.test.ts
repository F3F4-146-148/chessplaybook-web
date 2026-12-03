import { afterEach, describe, expect, it } from 'vitest';
import { LAST_ACTIVITY_KEY, markActivity } from './lastActivity';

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
