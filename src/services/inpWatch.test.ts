import { afterEach, describe, expect, it } from 'vitest';
import { bandOf, describeItem, reportOf, safePath } from './inpWatch';

afterEach(() => { document.body.innerHTML = ''; });
const q = (s: string) => document.querySelector(s);
const metric = (value: number, a: object) => ({ value, attribution: { inputDelay: 10, processingDuration: 20, presentationDelay: 150, loadState: 'complete', interactionType: 'pointer', ...a } }) as never;

describe('the slowest tap of a visit', () => {
  it('puts the time in a band that sorts, with Google\'s 200 ms limit on an edge', () => {
    expect([0, 49.9, 199.9, 200, 299, 300, 999, 1000].map(bandOf))
      .toEqual(['000-049', '000-049', '150-199', '200-249', '250-299', '300-399', '900-999', '1000+']);
  });

  it('never sends who or which game an address names', () => {
    expect(safePath('/player/Some%20One')).toBe('/player/:id');
    expect(safePath('/game/abc123')).toBe('/game/:id');
    expect(safePath('/live-game/round/game')).toBe('/live-game/:id');
    expect(safePath('/game-review')).toBe('/game-review');
    expect(safePath('/champions/tal/games')).toBe('/champions/tal/games');
  });

  it('names the item by what it is and where, never by its words', () => {
    document.body.innerHTML = `
      <div data-consent-banner><button>Manage</button><button><span id="s">Accept all</span></button></div>
      <nav><a href="/play"><b id="n">Play</b></a></nav>
      <main><a id="p" href="/player/Jane?x=1">Jane</a><a id="j" href="/champions/list#accuracy">x</a>
        <button id="t" data-testid="strength-themes" aria-label="Jane">Jane</button>
        <div class="cg-wrap"><i id="b"></i></div><p id="x">Jane</p></main>`;
    expect(describeItem(q('#s'))).toBe('button 2 in cookie banner');
    expect(describeItem(q('#n'))).toBe('a /play in nav');
    expect(describeItem(q('#p'))).toBe('a /player/:id in main');
    expect(describeItem(q('#j'))).toBe('a /champions/list (jump) in main');
    expect(describeItem(q('#t'))).toBe('button strength-themes in main');
    expect(describeItem(q('#b'))).toBe('board in main');
    expect(describeItem(q('#x'))).toBe('p in main');
    expect(describeItem(null)).toBe('unknown');
  });

  it('takes the item and the page from the press itself, so a removed element and a page change keep their names', () => {
    const taps = [{ at: 100, route: '/a', item: 'first' }, { at: 500, route: '/b', item: 'second' }, { at: 900, route: '/c', item: 'later' }];
    expect(reportOf(metric(220, { interactionTime: 560, interactionTarget: '' }), taps, true, '/start'))
      .toEqual({ route: '/b', item: 'second', level: '200-249', reason: 'paint', state: 'complete', kind: 'pointer', mode: 'first' });
  });

  it('a tap made before this was listening falls back to the library\'s own answer and the first page', () => {
    expect(reportOf(metric(90, { interactionTime: 50, interactionTarget: 'button 1 in nav', inputDelay: 400 }), [{ at: 900, route: '/c', item: 'later' }], false, '/start'))
      .toMatchObject({ route: '/start', item: 'button 1 in nav', reason: 'delay', mode: 'update' });
  });
});
