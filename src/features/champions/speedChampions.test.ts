import { describe, expect, it } from 'vitest';
import routeMeta from '@/config/route-meta.json';
import { SPEED_CHAMPIONS, latestEdition, pendingEdition, titleCounts, type SpeedEdition } from './speedChampions';

const upTo2025 = (editions: SpeedEdition[]) => editions.filter(e => e.year <= 2025);

describe('World Rapid and Blitz champions', () => {
  it('lists every year from 2012 to 2026 in order, in all four tables', () => {
    for (const speed of ['rapid', 'blitz'] as const) for (const section of ['open', 'women'] as const) {
      const years = SPEED_CHAMPIONS[speed][section].map(e => e.year);
      expect(years).toEqual(Array.from({ length: 15 }, (_, i) => 2012 + i));
    }
  });

  it('gives a host to every edition held or being played, and none to the others', () => {
    for (const speed of ['rapid', 'blitz'] as const) for (const section of ['open', 'women'] as const) {
      for (const e of SPEED_CHAMPIONS[speed][section]) expect(Boolean(e.host)).toBe(e.champions.length > 0 || Boolean(e.decidedOn));
    }
  });

  it('names the 2025 champions as the latest', () => {
    expect(latestEdition(upTo2025(SPEED_CHAMPIONS.rapid.open)).champions).toEqual(['Magnus Carlsen']);
    expect(latestEdition(upTo2025(SPEED_CHAMPIONS.rapid.women)).champions).toEqual(['Aleksandra Goryachkina']);
    expect(latestEdition(upTo2025(SPEED_CHAMPIONS.blitz.women)).champions).toEqual(['Bibisara Assaubayeva']);
  });

  it('counts titles as the facts sheet does (a shared title counts)', () => {
    expect(titleCounts(upTo2025(SPEED_CHAMPIONS.rapid.open))[0]).toEqual({ name: 'Magnus Carlsen', count: 6, years: [2014, 2015, 2019, 2022, 2023, 2025] });
    expect(titleCounts(upTo2025(SPEED_CHAMPIONS.blitz.open))[0].count).toBe(8);
    expect(titleCounts(upTo2025(SPEED_CHAMPIONS.blitz.women))[0]).toMatchObject({ name: 'Bibisara Assaubayeva', count: 3 });
  });

  it('treats an edition without a champion as pending, never as the latest', () => {
    const won: SpeedEdition = { year: 2025, host: 'Doha, Qatar', champions: ['A'] };
    const playing: SpeedEdition = { year: 2026, host: 'Istanbul, Turkey', champions: [], decidedOn: '28 December' };
    expect(pendingEdition([won, playing])).toBe(playing);
    expect(latestEdition([won, playing])).toBe(won);
    expect(pendingEdition([won, { ...playing, champions: ['B'] }])).toBeUndefined();
  });

  it('names the latest champions in the descriptions Google shows', () => {
    for (const speed of ['rapid', 'blitz'] as const) {
      const meta = routeMeta[`champions/${speed}`];
      const open = latestEdition(SPEED_CHAMPIONS[speed].open);
      const women = latestEdition(SPEED_CHAMPIONS[speed].women);
      if (open.year !== women.year) continue; // one of the two titles still open that evening
      for (const text of [meta.description, meta.ogDescription]) {
        for (const name of [...open.champions, ...women.champions]) expect(text).toContain(name);
        expect(text).toContain(`in ${open.year}`);
      }
    }
  });
});
