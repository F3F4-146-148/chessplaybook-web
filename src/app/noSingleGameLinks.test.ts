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
/* Plan B (2026-12-10): a tournament round or game, and a live game, had their own pages; all open over the hub now.
   A site path right after a quote, so an image under /assets/news/candidates-2026/ is not a link to a round. */
const OLD_TOURNAMENT_LINK = /['"`]\/(?:world-championship-2026\/game-|candidates-2026\/|world-cup-2025\/|live-game\/)(?:\$\{|[a-z0-9])/;

describe('no single-game links', () => {
  it('builds every champion game link with ?game=', () => {
    const hits: string[] = [];
    for (const file of files(SRC)) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          if ((OLD_LINK.test(line) || OLD_TOURNAMENT_LINK.test(line)) && !line.includes('/api/') && !line.includes('lichess.org')) {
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
    expect(OLD_TOURNAMENT_LINK.test('`/world-championship-2026/game-${n}`')).toBe(true);
    expect(OLD_TOURNAMENT_LINK.test('navigate(`/live-game/${round}/${id}`)')).toBe(true);
    expect(OLD_TOURNAMENT_LINK.test("to: '/candidates-2026/round-1'")).toBe(true);
    expect(OLD_TOURNAMENT_LINK.test('`/world-championship-2026?game=${n}`')).toBe(false);
    expect(OLD_TOURNAMENT_LINK.test("'/candidates-2026'")).toBe(false);
  });
});
