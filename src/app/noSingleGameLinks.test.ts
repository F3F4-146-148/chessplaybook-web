/**
 * One page per games collection (2026-12-10). A champion's game opens over its
 * list at `/champions/<slug>/games?game=<id>` (or `/best-games?game=<rank>`);
 * the one-address-per-game routes were removed and answer 404. A link built the
 * old way would send a reader, and Google, to a 404, so none may come back.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

// A game number or a template after /games/ or /best-games/ (API calls are
// skipped by the caller).
const OLD_LINK = /\/(?:best-)?games\/(?:\$\{|\d)/;

describe('no single-game links', () => {
  it('builds every champion game link with ?game=', () => {
    const hits: string[] = [];
    for (const file of files(SRC)) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          if (OLD_LINK.test(line) && !line.includes('/api/')) {
            hits.push(`${relative(SRC, file)}:${i + 1}: ${line.trim()}`);
          }
        });
    }
    expect(hits).toEqual([]);
  });

  it('would catch an old link (the pattern is not vacuous)', () => {
    expect(OLD_LINK.test('to={`/champions/${slug}/games/${index}`}')).toBe(true);
    expect(OLD_LINK.test("href: '/champions/carlsen/best-games/7'")).toBe(true);
    expect(OLD_LINK.test('`/champions/${slug}/games?game=${id}`')).toBe(false);
  });
});
