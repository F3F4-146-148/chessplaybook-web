import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NavLabel, spanishFor, translatedLanguage } from './NavLabel';

const html = document.documentElement;
const reset = () => { html.classList.remove('translated-ltr', 'translated-rtl'); html.setAttribute('lang', 'en'); };
const flush = () => act(() => new Promise((r) => setTimeout(r, 0)));

describe('the nav words under Chrome translation', () => {
  afterEach(reset);

  it('shows the English word on a page nobody translated', () => {
    reset();
    render(<NavLabel text="Openings" />);
    expect(screen.getByText('Openings')).not.toHaveAttribute('translate');
  });

  it('shows the chess players\' Spanish word, untranslatable, when Chrome translates into Spanish', async () => {
    reset();
    render(<><NavLabel text="Openings" /><NavLabel text="Puzzles" /><NavLabel text="Live" /><NavLabel text="Sign in" /></>);
    html.classList.add('translated-ltr');
    html.setAttribute('lang', 'es');
    await flush();
    for (const word of ['Aperturas', 'Problemas', 'En vivo', 'Entrar']) expect(screen.getByText(word)).toHaveAttribute('translate', 'no');
    expect(screen.queryByText('Openings')).toBeNull();
  });

  it('goes back to English when the translation is turned off', async () => {
    reset();
    render(<NavLabel text="Openings" />);
    html.classList.add('translated-ltr');
    html.setAttribute('lang', 'es');
    await flush();
    reset();
    await flush();
    expect(screen.getByText('Openings')).toBeInTheDocument();
  });

  it('leaves another language to Chrome', async () => {
    reset();
    render(<NavLabel text="Openings" />);
    html.classList.add('translated-ltr');
    html.setAttribute('lang', 'pt');
    await flush();
    expect(screen.getByText('Openings')).not.toHaveAttribute('translate');
  });

  it('has a Spanish word for every top-level nav item', () => {
    for (const label of ['Openings', 'Puzzles', 'Play', 'Live', 'Challenge', 'Champions', 'Analysis', 'Game review', 'News', 'Sign in', 'From My Games', 'Play the Master', 'Play vs computer', 'Play online', 'Challenge a friend']) expect(spanishFor(label)).toBeTruthy();
    expect(translatedLanguage(html)).toBeNull();
  });
});
