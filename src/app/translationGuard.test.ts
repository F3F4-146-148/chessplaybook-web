import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { installTranslationGuard, resetTranslationGuardForTests } from './translationGuard';

/** What Chrome's translation does to a text node: replaces it with <font> holding a copy, the original detached. */
function translate(text: Text): HTMLElement {
  const font = document.createElement('font');
  font.textContent = text.data;
  text.parentNode!.replaceChild(font, text);
  return font;
}

describe('the translation guard', () => {
  const proto = Node.prototype;
  const native = { removeChild: proto.removeChild, insertBefore: proto.insertBefore };
  beforeEach(() => { resetTranslationGuardForTests(); });
  afterEach(() => { proto.removeChild = native.removeChild; proto.insertBefore = native.insertBefore; resetTranslationGuardForTests(); });

  it('without it, the DOM throws exactly where React fails on a translated page', () => {
    const parent = document.createElement('div');
    const text = document.createTextNode('Show solution');
    parent.appendChild(text);
    translate(text);
    expect(() => parent.insertBefore(document.createElement('span'), text)).toThrow();
    expect(() => parent.removeChild(text)).toThrow();
  });

  it('inserting before a node Chrome replaced appends instead of throwing, so the new content shows', () => {
    installTranslationGuard();
    const parent = document.createElement('div');
    const text = document.createTextNode('Reconnecting');
    parent.appendChild(text);
    const font = translate(text);
    const span = document.createElement('span');
    expect(() => parent.insertBefore(span, text)).not.toThrow();
    expect([...parent.childNodes]).toEqual([font, span]);
  });

  it('removing a node Chrome already took out is a no-op, not an error', () => {
    installTranslationGuard();
    const parent = document.createElement('div');
    const text = document.createTextNode('loading');
    parent.appendChild(text);
    const font = translate(text);
    expect(parent.removeChild(text)).toBe(text);
    expect([...parent.childNodes]).toEqual([font]);
  });

  it('changes nothing on a page nobody translated', () => {
    installTranslationGuard();
    const parent = document.createElement('div');
    const a = document.createElement('a');
    const b = document.createElement('b');
    parent.appendChild(b);
    parent.insertBefore(a, b);
    expect([...parent.childNodes]).toEqual([a, b]);
    parent.removeChild(a);
    expect([...parent.childNodes]).toEqual([b]);
    parent.insertBefore(a, null);
    expect([...parent.childNodes]).toEqual([b, a]);
  });
});
