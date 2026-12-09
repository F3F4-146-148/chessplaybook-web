import { describe, expect, it } from 'vitest';
import { CHAMPION_ACCURACY, accuracyName } from './ChampionAccuracy';
import { CHAMPION_GALLERY } from '@/features/champions/championGallery';

describe('champion accuracy data', () => {
  it('has one row per champion, each with a display name', () => {
    expect(CHAMPION_ACCURACY).toHaveLength(CHAMPION_GALLERY.length);
    for (const r of CHAMPION_ACCURACY) expect(accuracyName(r.slug), r.slug).toBeTruthy();
  });

  it('every row is measured on a real sample', () => {
    for (const r of CHAMPION_ACCURACY) {
      expect(r.games, r.slug).toBeGreaterThanOrEqual(60);
      expect(r.accuracy, r.slug).toBeGreaterThan(80);
      expect(r.accuracy, r.slug).toBeLessThan(100);
      expect(r.opponents, r.slug).toBeLessThan(r.accuracy);
    }
  });
});
