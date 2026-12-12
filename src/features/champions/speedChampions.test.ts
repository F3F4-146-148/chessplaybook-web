import { describe, expect, it } from 'vitest';
import { SPEED_CHAMPIONS, latestEdition, titleCounts } from './speedChampions';

describe('World Rapid and Blitz champions', () => {
  it('lists every year from 2012 to 2025 in order, in all four tables', () => {
    for (const speed of ['rapid', 'blitz'] as const) for (const section of ['open', 'women'] as const) {
      const years = SPEED_CHAMPIONS[speed][section].map(e => e.year);
      expect(years).toEqual(Array.from({ length: 14 }, (_, i) => 2012 + i));
    }
  });

  it('gives a host to every edition held and none to the others', () => {
    for (const speed of ['rapid', 'blitz'] as const) for (const section of ['open', 'women'] as const) {
      for (const e of SPEED_CHAMPIONS[speed][section]) expect(Boolean(e.host)).toBe(e.champions.length > 0);
    }
  });

  it('names the 2025 champions as the latest', () => {
    expect(latestEdition(SPEED_CHAMPIONS.rapid.open).champions).toEqual(['Magnus Carlsen']);
    expect(latestEdition(SPEED_CHAMPIONS.rapid.women).champions).toEqual(['Aleksandra Goryachkina']);
    expect(latestEdition(SPEED_CHAMPIONS.blitz.women).champions).toEqual(['Bibisara Assaubayeva']);
  });

  it('counts titles as the facts sheet does (a shared title counts)', () => {
    expect(titleCounts(SPEED_CHAMPIONS.rapid.open)[0]).toEqual({ name: 'Magnus Carlsen', count: 6, years: [2014, 2015, 2019, 2022, 2023, 2025] });
    expect(titleCounts(SPEED_CHAMPIONS.blitz.open)[0].count).toBe(8);
    expect(titleCounts(SPEED_CHAMPIONS.blitz.women)[0]).toMatchObject({ name: 'Bibisara Assaubayeva', count: 3 });
  });
});
