/**
 * THE NAV'S WORDS UNDER CHROME'S TRANSLATION INTO SPANISH (#652, owner 2026-12-01).
 *
 * Chrome translated the nav word by word: "Openings" became "Vacantes" (job vacancies), "Puzzles" "Rompecabezas"
 * (jigsaw puzzles), "Live" "Vivir" (to live), and "Sign in" "Iniciar sesión", too long for its slot. So while the
 * page is translated into Spanish, the nav shows the words Spanish chess sites use (Chess.com's Spanish menu, and
 * per-country search data: "problemas de ajedrez" over "ejercicios", docs/Features Development/
 * SPANISH_CHESS_GLOSSARY.md), marked translate="no" so Chrome leaves them alone. Untranslated, and translated into
 * any other language, the label is the English word, as before.
 *
 * Keyed by language, so React replaces the element when the translation starts or stops instead of rewriting a
 * text node Chrome has already taken over.
 */
import { useSyncExternalStore } from 'react';

const SPANISH: Record<string, string> = {
  Openings: 'Aperturas',
  Puzzles: 'Problemas',
  Play: 'Jugar',
  Live: 'En vivo',
  Challenge: 'Desafío',
  Champions: 'Campeones',
  Analysis: 'Análisis',
  'Game review': 'Revisión de partida',
  News: 'Noticias',
  'Sign in': 'Entrar',
  // The drop-downs (infinitives, as Chess.com's Spanish menus: "Jugar con el entrenador")
  'From My Games': 'De mis partidas',
  'Play the Master': 'Jugar contra el Maestro',
  'Play vs computer': 'Jugar contra la máquina',
  'Play online': 'Jugar online',
  'Challenge a friend': 'Desafiar a un amigo',
};

/** The language Chrome is translating the page into, or null when it is not translating. */
export function translatedLanguage(html: HTMLElement): string | null {
  const marked = html.classList.contains('translated-ltr') || html.classList.contains('translated-rtl');
  return marked ? (html.getAttribute('lang') || '').toLowerCase() : null;
}

function subscribe(onChange: () => void): () => void {
  if (typeof MutationObserver !== 'function') return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'lang'] });
  return () => observer.disconnect();
}

const isSpanish = () => (translatedLanguage(document.documentElement) ?? '').startsWith('es');

/** True while Chrome is translating the page into Spanish. Always false in the build render. */
export function useTranslatedToSpanish(): boolean {
  return useSyncExternalStore(subscribe, isSpanish, () => false);
}

export function spanishFor(label: string): string | undefined {
  return SPANISH[label];
}

export function NavLabel({ text, className }: { text: string; className?: string }) {
  const spanish = useTranslatedToSpanish();
  const es = spanish ? SPANISH[text] : undefined;
  return es
    ? <span key="es" translate="no" lang="es" className={className}>{es}</span>
    : <span key="en" className={className}>{text}</span>;
}
