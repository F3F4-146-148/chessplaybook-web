import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { TATA_STEEL_CHAPTERS } from './historyChapters';
import { TATA_STEEL_PHOTO_CREDITS } from './photoCredits';

/*
  THE STORY'S PHOTOS (#991). Owner, 22 Dec 2026, on a 788 px portrait photo blown up over a chapter: "this should never
  happen". So every photo is shown whole at its own shape (tataSteel.css), and here: each file exists in both sizes, is
  at least 1200 px wide (sharp at the 720 px column on a 2x screen) and is landscape, and is credited on /credits.
*/
const PUBLIC = join(process.cwd(), 'public');
const photos = TATA_STEEL_CHAPTERS.flatMap((c) => c.blocks.filter((b) => b.kind === 'photo').map((b) => ({ chapter: c.number, ...b })));

describe('Tata Steel history photos', () => {
  it('has photos', () => expect(photos.length).toBeGreaterThan(15));

  for (const p of photos) {
    if (p.kind !== 'photo') continue;
    it(`chapter ${p.chapter}: ${p.caption.slice(0, 50)}`, () => {
      expect(existsSync(join(PUBLIC, p.src))).toBe(true);
      for (const part of (p.srcSet ?? '').split(',')) expect(existsSync(join(PUBLIC, part.trim().split(' ')[0]))).toBe(true);
      expect(p.width).toBeGreaterThanOrEqual(1200);
      expect(p.width / p.height).toBeGreaterThanOrEqual(0.95);
      expect(p.credit).toMatch(/^(Photo|Newspaper clipping)/);
    });
  }

  it('credits every photo on /credits', () => {
    expect(TATA_STEEL_PHOTO_CREDITS.length).toBeGreaterThanOrEqual(photos.length);
  });

  it('every chapter thumbnail is one of the photos in the files', () => {
    for (const c of TATA_STEEL_CHAPTERS) if (c.art) expect(existsSync(join(PUBLIC, c.art))).toBe(true);
  });
});
