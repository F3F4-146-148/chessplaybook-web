/**
 * Links to clean pages (SEO plan C5, 2026-12-11). What is open or filtered inside a page lives after `#`
 * (src/app/viewState.ts); a link that puts a view key in the query is an address of its own to Google, a copy of the
 * clean page that the Pages report lists ("Alternate page with proper canonical tag"). None may come back.
 *
 * Checked, in `src/` AND `backend/src/` (#863: the backend built the Game report's links and the reminder emails'):
 *   - any site path in a string or template literal followed by `?` and a view key, links and `navigate()` alike
 *     (an address put in the bar is copied and shared like a link);
 *   - a site path followed by `?${...}`, a query built from a variable, which the first rule cannot read.
 * Skipped: API calls (`/api/`) and comments. Keys that are not view keys (Stripe's `purchase`, Cognito's `code`, the
 * reminders page's token `t`) stay in the query on purpose.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { VIEW_KEYS } from './viewState';

const SRC = join(__dirname, '..');
const BACKEND = join(__dirname, '../../backend/src');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === 'dev' ? [] : files(p);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

const KEYS = [...VIEW_KEYS].map((k) => k.replace(/[-]/g, '\\-')).join('|');
// A quote or backtick, a site path (letters, digits, /, -, _, ${...}), then ?key=
const QUERY_LINK = new RegExp(`['"\`]/[A-Za-z0-9_/$.{}-]*\\?(?:${KEYS})=`);
// A site path then `?${`: the query comes from a variable.
const BUILT_QUERY = /['"`]\/[A-Za-z0-9_/$.{}-]*\?\$\{/;
const SKIP = /\/api\//;

function scan(root: string): string[] {
  const hits: string[] = [];
  for (const file of files(root)) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      const s = line.trim();
      if (s.startsWith('*') || s.startsWith('//') || s.startsWith('/*')) return;
      if ((QUERY_LINK.test(line) || BUILT_QUERY.test(line)) && !SKIP.test(line)) hits.push(`${relative(root, file)}:${i + 1}: ${s}`);
    });
  }
  return hits;
}

describe('no internal links with view keys in the query', () => {
  it('builds every link and address to a view with # (or no parameter), in the site', () => {
    expect(scan(SRC)).toEqual([]);
  });

  it('and in the backend (report links, reminder emails)', () => {
    expect(scan(BACKEND)).toEqual([]);
  });

  it('would catch an old link (the pattern is not vacuous)', () => {
    expect(QUERY_LINK.test('to={`/champions/${slug}/games?game=${id}`}')).toBe(true);
    expect(QUERY_LINK.test("to: '/leaderboard?tc=puzzle',")).toBe(true);
    expect(QUERY_LINK.test('to={`/login?returnTo=${r}`}')).toBe(true);
    expect(QUERY_LINK.test('to={`/champions/${slug}/games#game=${id}`}')).toBe(false);
    expect(QUERY_LINK.test("navigate(`/reset-password?email=${e}`)")).toBe(true);
    expect(QUERY_LINK.test("navigate(`/premium?purchase=${id}`)")).toBe(false);
    expect(BUILT_QUERY.test("navigate(`/verify-email?${params.toString()}`);")).toBe(true);
    expect(BUILT_QUERY.test("`${pathname}${rest ? `?${rest}` : ''}`")).toBe(false);
  });
});
