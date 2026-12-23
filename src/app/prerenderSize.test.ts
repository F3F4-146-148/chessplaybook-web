/**
 * A built page over the size limit fails the build (prerender plan row G3, 2026-12-03). Until then the generator wrote
 * such a page WITHOUT its body and only warned, so the two Candidates round articles shipped empty on some deploys and
 * Google listed them "crawled, not indexed". These tests read the generator's own source as well as the check, so
 * putting the old warn-and-drop back fails here.
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { PRERENDER_MAX_GZIP, PRERENDER_MAX_GZIP_BY_KEY, limitFor, gzipSize, assertPrerenderSizes } = require('../../scripts/lib/prerenderSize.cjs');
const generator = readFileSync(path.resolve(__dirname, '../../scripts/generate-route-html.cjs'), 'utf-8');

describe('prerender size limit', () => {
  it('is 40 KB compressed', () => {
    expect(PRERENDER_MAX_GZIP).toBe(40 * 1024);
  });

  it('passes pages at or under the limit', () => {
    expect(() => assertPrerenderSizes([{ key: 'news/a', size: PRERENDER_MAX_GZIP }, { key: '', size: 1000 }])).not.toThrow();
  });

  it('fails the build naming every page over the limit', () => {
    const run = () =>
      assertPrerenderSizes([
        { key: 'news/candidates-2026-round-1', size: PRERENDER_MAX_GZIP + 1 },
        { key: 'premium', size: 100 },
        { key: '', size: PRERENDER_MAX_GZIP + 2048 },
      ]);
    expect(run).toThrow(/news\/candidates-2026-round-1 \(40\.0 KB, limit 40 KB\)/);
    expect(run).toThrow(/\(homepage\) \(42\.0 KB, limit 40 KB\)/);
    expect(run).toThrow(/without their content/);
  });

  it('gives only the pages named their own limit', () => {
    expect(Object.keys(PRERENDER_MAX_GZIP_BY_KEY)).toEqual(['champions/fischer', 'champions/carlsen', 'champions/sindarov']);
    expect(limitFor('champions/fischer')).toBe(70 * 1024);
    expect(limitFor('champions/fischer/games')).toBe(PRERENDER_MAX_GZIP);
    expect(() => assertPrerenderSizes([{ key: 'champions/fischer', size: 60 * 1024 }])).not.toThrow();
    expect(() => assertPrerenderSizes([{ key: 'champions/fischer', size: 70 * 1024 + 1 }])).toThrow(/limit 70 KB/);
    expect(() => assertPrerenderSizes([{ key: 'champions/karpov', size: 60 * 1024 }])).toThrow(/limit 40 KB/);
  });

  it('measures with gzip at its default level', () => {
    const html = '<p>' + 'chess '.repeat(5000) + '</p>';
    expect(gzipSize(html)).toBe(require('node:zlib').gzipSync(html).length);
  });

  it('is applied by the generator to every built page and the homepage, never as a warning', () => {
    expect(generator).toContain("require('./lib/prerenderSize.cjs')");
    expect(generator).toMatch(/builtSizes\.push\(\{ key: route\.key, size: gzipSize\(strip\(built\)\) \}\)/);
    expect(generator).toMatch(/assertPrerenderSizes\(builtSizes\)/);
    expect(generator).toMatch(/assertPrerenderSizes\(\[\{ key: '', size: gzipSize\(strip\(homePage\)\) \}\]\)/);
    // The old behaviour: a warning, and the page written without its body.
    expect(generator).not.toMatch(/not prerendered, over/);
    expect(generator).not.toMatch(/PRERENDER_MAX_GZIP\s*=/);
  });
});
