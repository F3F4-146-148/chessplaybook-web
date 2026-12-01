import { describe, expect, it, vi } from 'vitest';
import { ownLanguage, translationOf, watchTranslation } from './translationWatch';

const html = (lang = 'en', cls = '') => {
  const el = document.createElement('html');
  el.setAttribute('lang', lang);
  if (cls) el.className = cls;
  return el;
};
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('page_translated', () => {
  it('reads a page Chrome has translated: its class and its new lang', () => {
    expect(translationOf(html('es', 'translated-ltr'), 'en')).toEqual({ to_lang: 'es', from_lang: 'en' });
    expect(translationOf(html('en', 'translated-ltr'), 'en')).toEqual({ to_lang: 'unknown', from_lang: 'en' });
    expect(translationOf(html('pt-BR'), 'en')).toEqual({ to_lang: 'pt-BR', from_lang: 'en' });
  });

  it('a page nobody translated reports nothing', () => {
    expect(translationOf(html('en'), 'en')).toBeNull();
    expect(translationOf(html('es'), 'es')).toBeNull();
  });

  it('reports once, with the right languages, when the page was already translated at start', () => {
    const report = vi.fn();
    const el = html('es', 'translated-ltr');
    watchTranslation(report, el, 'en');
    expect(report).toHaveBeenCalledTimes(1);
    expect(report).toHaveBeenCalledWith({ to_lang: 'es', from_lang: 'en' });
  });

  it('takes the page own language from the address, never from what Chrome left in <html lang>', () => {
    expect(ownLanguage('/')).toBe('en');
    expect(ownLanguage('/puzzles')).toBe('en');
    expect(ownLanguage('/es')).toBe('es');
    expect(ownLanguage('/es/')).toBe('es');
    expect(ownLanguage('/espanol')).toBe('en');
  });

  it('reports once when the page is translated later, however often Chrome changes it again', async () => {
    const report = vi.fn();
    const el = html('en');
    watchTranslation(report, el, 'en');
    expect(report).not.toHaveBeenCalled();
    el.classList.add('translated-ltr');
    el.setAttribute('lang', 'es');
    await flush();
    el.setAttribute('lang', 'fr');
    await flush();
    expect(report).toHaveBeenCalledTimes(1);
    expect(report.mock.calls[0][0].from_lang).toBe('en');
  });

  it('a page never translated never reports', async () => {
    const report = vi.fn();
    const el = html('en');
    watchTranslation(report, el, 'en');
    el.classList.add('dark');
    await flush();
    expect(report).not.toHaveBeenCalled();
  });
});
