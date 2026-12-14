import { describe, expect, it } from 'vitest';

import { nearestMasterLevel, playLevels } from './playLevels';

describe('nearestMasterLevel (#428 D1)', () => {
  const levels = playLevels(true);
  const rating = (id: string) => levels.find((l) => l.id === id)!.approxRating;

  it('moves a weak Stockfish level to a low level of his', () => {
    // Level 1 measures ~1200 (2026-12-10; it was labelled 800), so his 1200
    expect(nearestMasterLevel(levels, rating('sf-1'))?.id).toBe('master-1200');
  });

  it('moves a strong Stockfish level to his highest level', () => {
    expect(nearestMasterLevel(levels, rating('sf-8'))?.id).toBe('master-1900');
  });

  it('keeps a Master level as it is', () => {
    expect(nearestMasterLevel(levels, 1400)?.id).toBe('master-1400');
  });

  it('only ever answers a Master level', () => {
    for (const l of levels) expect(nearestMasterLevel(levels, l.approxRating)?.kind).toBe('master');
  });

  it('answers null when he does not play (MAIA_LIVE off)', () => {
    expect(nearestMasterLevel(playLevels(false), 1400)).toBeNull();
  });
});

describe('champion levels (#654)', () => {
  it('are offered only when switched on, after every other level', () => {
    expect(playLevels(true).some((l) => l.kind === 'champion')).toBe(false);
    const on = playLevels(true, true);
    expect(on.slice(-3)).toMatchObject([
      { id: 'champion-fischer', kind: 'champion', champion: 'fischer' },
      { id: 'champion-carlsen', kind: 'champion', champion: 'carlsen' },
      { id: 'champion-sindarov', kind: 'champion', champion: 'sindarov' },
    ]);
    expect(on.slice(0, -3)).toEqual(playLevels(true));
  });
});
