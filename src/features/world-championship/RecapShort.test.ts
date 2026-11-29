import { describe, it, expect } from 'vitest';
import { GAME_SHORTS } from './RecapShort';

// Search Console, 2026-11-29: "Datetime property uploadDate is missing a timezone" on the recaps' VideoObject.
// A bare date (2026-11-28) is refused; the value must be a full ISO datetime with its offset, as YouTube gives it.
describe('GAME_SHORTS uploadDate', () => {
  it.each(Object.entries(GAME_SHORTS))('game %s has a datetime with a timezone', (_game, short) => {
    expect(short.uploaded).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/);
    expect(Number.isNaN(Date.parse(short.uploaded))).toBe(false);
  });
});
