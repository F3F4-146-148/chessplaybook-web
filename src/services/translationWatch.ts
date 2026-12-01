/**
 * WHO READS THE SITE THROUGH A TRANSLATOR (#652, Spanish experiment plan A4).
 *
 * Chrome's translation marks the page it translates: it adds `translated-ltr` (or `translated-rtl`) to <html> and
 * sets <html lang> to the language it translated into. This watches for either, at start (Chrome may have translated
 * before the app loaded) and afterwards, and reports it once per page load: `page_translated { to_lang, from_lang }`.
 * The share of translating visitors is then `page_translated` users over users with the same browser language
 * (GA4's own `language` dimension). Edge's and Safari's translators may mark the page differently and not be seen.
 *
 * `from_lang` is the page's own language as it was served: `es` for /es, `en` everywhere else. It is taken from the
 * address, not from <html lang>, because Chrome may already have changed that before the app loaded (measured: read
 * from <html lang>, such a page reported from_lang "es", to_lang "unknown"). The app never changes <html lang>.
 */
export function ownLanguage(pathname: string): string {
  return pathname === '/es' || pathname.startsWith('/es/') ? 'es' : 'en';
}

export interface TranslationReport {
  to_lang: string;
  from_lang: string;
}

export function translationOf(html: HTMLElement, ownLang: string): TranslationReport | null {
  const marked = html.classList.contains('translated-ltr') || html.classList.contains('translated-rtl');
  const lang = (html.getAttribute('lang') || '').trim();
  if (!marked && (lang === '' || lang === ownLang)) return null;
  return { to_lang: lang && lang !== ownLang ? lang : 'unknown', from_lang: ownLang };
}

/** Calls `report` once, the first time the page shows as translated. Returns a stop function. */
export function watchTranslation(
  report: (r: TranslationReport) => void,
  html: HTMLElement = document.documentElement,
  ownLang: string = ownLanguage(window.location.pathname),
): () => void {
  let done = false;
  let observer: MutationObserver | null = null;
  const check = () => {
    if (done) return;
    const r = translationOf(html, ownLang);
    if (!r) return;
    done = true;
    observer?.disconnect();
    report(r);
  };
  // Chrome may have translated before this ran, and then our own lang is already gone: the class still says so.
  check();
  if (!done && typeof MutationObserver === 'function') {
    observer = new MutationObserver(check);
    observer.observe(html, { attributes: true, attributeFilter: ['class', 'lang'] });
  }
  return () => observer?.disconnect();
}
