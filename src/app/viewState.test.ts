import { describe, expect, it } from 'vitest';
import { hasViewState, parseFragment, readView, viewHref, viewLink, withUpdates, VIEW_KEYS } from './viewState';

const P = '/champions/fischer/games';
const close = (search: string, hash: string, keys: string[]) =>
  viewHref(P, search, withUpdates(readView(search, hash), Object.fromEntries(keys.map((k) => [k, null]))));

describe('the grammar (F1)', () => {
  it('a bare id is an anchor, key=value a state, nothing is none', () => {
    expect(parseFragment('#accuracy')).toEqual({ kind: 'anchor', id: 'accuracy' });
    expect(parseFragment('#chapter-the-match')).toEqual({ kind: 'anchor', id: 'chapter-the-match' });
    expect(parseFragment('')).toEqual({ kind: 'none' });
    expect(parseFragment('#')).toEqual({ kind: 'none' });
    const f = parseFragment('#game=24968&ply=21');
    expect(f.kind).toBe('state');
    expect(f.kind === 'state' && f.params.get('ply')).toBe('21');
  });

  it('an anchor or an unknown key is not a view state; invite is never one', () => {
    expect(hasViewState('#accuracy')).toBe(false);
    expect(hasViewState('#invite=abc')).toBe(false);
    expect(VIEW_KEYS.has('invite')).toBe(false);
    expect(hasViewState('#game=5')).toBe(true);
  });
});

describe('reading both forms (F3)', () => {
  it('reads an old query address', () => {
    expect(readView('?game=12', '').get('game')).toBe('12');
  });

  it('the fragment wins per key; a key absent from it is read from the query', () => {
    const v = readView('?game=12&event=Havana', '#game=13');
    expect(v.get('game')).toBe('13');
    expect(v.get('event')).toBe('Havana');
  });

  it('never reads tracking or other services\' keys as view', () => {
    const v = readView('?utm_source=x&gclid=1&code=abc&state=s&purchase=ok&game=4', '');
    expect([...v.keys()]).toEqual(['game']);
  });

  it('an anchor adds nothing to the view', () => {
    expect([...readView('?game=1', '#games').keys()]).toEqual(['game']);
  });
});

describe('writing (F3 case table)', () => {
  it('direct entry, then Close: the game leaves the query, tracking stays', () => {
    expect(close('?game=12&utm_source=x', '', ['game', 'ply'])).toBe(`${P}?utm_source=x`);
  });

  it('both forms, then Close: game 12 does not come back from the query', () => {
    const href = close('?game=12', '#game=13', ['game', 'ply']);
    expect(href).toBe(P);
    expect(readView('', '').get('game')).toBeNull();
  });

  it('old filter, then open a game: the filter moves to the fragment with the game', () => {
    const v = withUpdates(readView('?event=Havana', ''), { game: '5' });
    expect(viewHref(P, '?event=Havana', v)).toBe(`${P}#event=Havana&game=5`);
  });

  it('old filter, then Clear: unfiltered, nothing left in the query', () => {
    expect(viewHref(P, '?event=Havana&utm_campaign=c', new URLSearchParams())).toBe(`${P}?utm_campaign=c`);
  });

  it('an empty view writes no #, and an anchor is replaced by a state', () => {
    expect(viewHref(P, '', new URLSearchParams())).toBe(P);
    expect(viewHref('/world-championship-2026', '', new URLSearchParams('game=4'))).toBe('/world-championship-2026#game=4');
  });

  it('values with & = # survive the round trip', () => {
    const href = viewLink('/login', { returnTo: '/champions/x/games#game=5&ply=2' });
    const hash = href.slice(href.indexOf('#'));
    expect(readView('', hash).get('returnTo')).toBe('/champions/x/games#game=5&ply=2');
  });

  it('viewLink refuses a key that is not a view key', () => {
    expect(() => viewLink('/x', { utm_source: 'a' })).toThrow(/not a view key/);
    expect(viewLink('/x', { game: 3, ply: null })).toBe('/x#game=3');
  });
});

describe('the drop-in for useSearchParams (B4)', () => {
  it('non-view keys stay in the query, view keys read from either form', async () => {
    const { addressParams, addressHref } = await import('./viewState');
    const p = addressParams('?purchase=ok&plan=yearly&utm_source=x', '#plan=monthly');
    expect(p.get('purchase')).toBe('ok');
    expect(p.get('plan')).toBe('monthly');
    p.delete('purchase');
    expect(addressHref('/premium', p)).toBe('/premium?utm_source=x#plan=monthly');
  });
});

describe('cleanInternalHref (stored and backend-built links)', () => {
  it('moves view keys after #, keeps others, leaves external links and anchors', async () => {
    const { cleanInternalHref } = await import('./viewState');
    expect(cleanInternalHref("/champions/carlsen/games?ecoFrom=E12&ecoTo=E19&ecoLabel=Queen's%20Indian%20Defense&color=white"))
      .toBe("/champions/carlsen/games#ecoFrom=E12&ecoTo=E19&ecoLabel=Queen%27s+Indian+Defense&color=white");
    expect(cleanInternalHref('/x?utm_source=a&game=3')).toBe('/x?utm_source=a#game=3');
    expect(cleanInternalHref('/champions/list#accuracy')).toBe('/champions/list#accuracy');
    expect(cleanInternalHref('https://lichess.org/abc?x=1')).toBe('https://lichess.org/abc?x=1');
    expect(cleanInternalHref('/premium')).toBe('/premium');
  });
});
