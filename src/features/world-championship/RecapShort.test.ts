import { describe, it, expect } from 'vitest';
import { GAME_SHORTS } from './RecapShort';
import routeMeta from '@/config/route-meta.json';

// Search Console, 2026-11-29: "Datetime property uploadDate is missing a timezone" on the recaps' VideoObject.
// A bare date (2026-11-28) is refused; the value must be a full ISO datetime with its offset, as YouTube gives it.
describe('GAME_SHORTS uploadDate', () => {
  it.each(Object.entries(GAME_SHORTS))('game %s has a datetime with a timezone', (_game, short) => {
    expect(short.uploaded).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/);
    expect(Number.isNaN(Date.parse(short.uploaded))).toBe(false);
  });
});

// SEO audit 2026-11-30: a Short is added to its recap after the recap is published, and the recap's dateModified
// (route-meta.json: the sitemap's lastmod and NewsArticle.dateModified) was never moved with it. It must be no
// earlier than the Short's own upload day (UTC): the day the page could first have shown it.
describe('a recap with a Short is dated no earlier than the Short', () => {
  const meta = routeMeta as Record<string, { dateModified?: string }>;
  it.each(Object.entries(GAME_SHORTS))('game %s', (game, short) => {
    const modified = meta[`news/world-championship-2026/game-${game}`]?.dateModified;
    expect(modified, `route-meta has no dateModified for game ${game}`).toBeTruthy();
    expect(modified! >= new Date(short.uploaded).toISOString().slice(0, 10)).toBe(true);
  });
});

