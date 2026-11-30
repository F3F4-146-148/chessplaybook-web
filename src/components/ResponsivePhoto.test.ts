import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import manifest from '@/config/responsiveImages.json';
import { STANDARD_WIDTHS, photoSrcSet } from './ResponsivePhoto';

/*
 * The photo standard (2026-11-30, SEO audit #345): every news photo has its 480/800/1200 AVIF and WebP versions,
 * made by scripts/images/make_responsive.py. These checks fail when a photo is added without running it, when a
 * version listed in the manifest is missing on disk, or when code points at a photo the script has never seen.
 */
const ROOT = process.cwd();
const PUBLIC = join(ROOT, 'public');
const NEWS = join(PUBLIC, 'assets', 'news');
const PHOTO = /\.(webp|jpe?g|png)$/i;
const DERIVED = /-(w\d+|600)\.(webp|avif|jpe?g|png)$/i;
const entries = manifest as Record<string, number[]>;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const toUrl = (p: string) => '/' + relative(PUBLIC, p).split('\\').join('/');

describe('responsive photos', () => {
  it('every news photo on disk is in the manifest (run scripts/images/make_responsive.py after adding one)', () => {
    const photos = walk(NEWS).filter(p => PHOTO.test(p) && !DERIVED.test(p)).map(toUrl);
    expect(photos.length).toBeGreaterThan(50);
    expect(photos.filter(u => !(u in entries))).toEqual([]);
  });

  it('every version the manifest lists exists, in both formats', () => {
    const missing: string[] = [];
    for (const [url, widths] of Object.entries(entries)) {
      const stem = url.replace(/\.[a-z]+$/i, '');
      for (const w of widths) for (const ext of STANDARD_WIDTHS.includes(w) ? ['avif', 'webp'] : ['avif']) {
        if (!existsSync(join(PUBLIC, `${stem}-w${w}.${ext}`))) missing.push(`${stem}-w${w}.${ext}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('every news photo the code names is in the manifest', () => {
    const src = walk(join(ROOT, 'src')).filter(p => /\.(ts|tsx)$/.test(p) && !p.endsWith('.test.ts'));
    const named = new Set<string>();
    for (const f of src) {
      for (const m of readFileSync(f, 'utf8').matchAll(/['"`](\/assets\/news\/[^'"`]+\.(?:webp|jpe?g|png))['"`]/gi)) {
        if (!DERIVED.test(m[1])) named.add(m[1]);
      }
    }
    expect(named.size).toBeGreaterThan(20);
    expect([...named].filter(u => !(u in entries))).toEqual([]);
  });

  it('builds the srcset: AVIF up to the full size, WebP up to 1200 and then the original', () => {
    const [url] = Object.entries(entries).find(([u, w]) => u.endsWith('.webp') && w.join() === '480,800,1200,1400')!;
    const stem = url.replace(/\.webp$/, '');
    expect(photoSrcSet(url, 'avif', 1400)).toBe([480, 800, 1200, 1400].map(w => `${stem}-w${w}.avif ${w}w`).join(', '));
    expect(photoSrcSet(url, 'webp', 1400)).toBe([...[480, 800, 1200].map(w => `${stem}-w${w}.webp ${w}w`), `${url} 1400w`].join(', '));
    expect(photoSrcSet('/assets/news/not-a-photo.webp', 'avif')).toBeUndefined();
  });
});
