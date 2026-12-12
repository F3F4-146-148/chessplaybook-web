/**
 * Where sign-in returns to — and where it refuses to.
 *
 * The bug this closes: four places on the site build `/login?returnTo=…` and
 * nothing read it, so every "sign in to save your progress" link landed on the
 * homepage. The refusals matter as much: `returnTo` comes from a URL anyone
 * can write, and a login that forwards off-site after authenticating is an open
 * redirect with a session attached.
 */
import { describe, test, expect, it } from 'vitest';
import { safeReturnTo, returnToFrom } from './returnTo';

describe('returnTo', () => {
  test('keeps the query string, because the page is not the same without it', () => {
    expect(safeReturnTo('/puzzles?theme=fork')).toBe('/puzzles?theme=fork');
    expect(returnToFrom('?returnTo=%2Fpuzzles%3Ftheme%3Dfork')).toBe('/puzzles?theme=fork');
  });

  test('refuses another origin', () => {
    expect(safeReturnTo('https://evil.example/steal')).toBeNull();
    expect(safeReturnTo('//evil.example')).toBeNull();
    expect(safeReturnTo(String.raw`/\evil.example`)).toBeNull();
  });

  test('refuses anything that is not a path', () => {
    expect(safeReturnTo('javascript:alert(1)')).toBeNull();
    expect(safeReturnTo('puzzles')).toBeNull();
    expect(safeReturnTo('')).toBeNull();
    expect(safeReturnTo(null)).toBeNull();
  });

  test('a malformed encoding is refused rather than thrown', () => {
    expect(safeReturnTo('%E0%A4%A')).toBeNull();
  });
});

describe('the return address after # (SEO plan B6)', () => {
  it('reads #returnTo= and the old ?returnTo=, the fragment first', () => {
    expect(returnToFrom('', '#returnTo=%2Fpuzzles')).toBe('/puzzles');
    expect(returnToFrom('?returnTo=%2Fplay', '')).toBe('/play');
    expect(returnToFrom('?returnTo=%2Fplay', '#returnTo=%2Fpuzzles')).toBe('/puzzles');
  });

  it('keeps a return address that holds its own view state', () => {
    const hash = '#returnTo=' + encodeURIComponent('/champions/fischer/games#game=5&ply=3');
    expect(returnToFrom('', hash)).toBe('/champions/fischer/games#game=5&ply=3');
  });

  it('still refuses another origin', () => {
    expect(returnToFrom('', '#returnTo=' + encodeURIComponent('//evil.example'))).toBeNull();
    expect(returnToFrom('', '#returnTo=https%3A%2F%2Fevil.example')).toBeNull();
  });
});
