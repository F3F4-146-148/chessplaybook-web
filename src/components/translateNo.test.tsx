/**
 * WHAT CHROME'S TRANSLATION MUST LEAVE ALONE (#652, Spanish experiment plan A1).
 *
 * Visitors who read the site through Chrome's built-in translation saw the brand renamed ("Libro de
 * jugadas de ajedrez"), and it would translate a guest's two-word name and chess moves.
 * `translate="no"` keeps them. These tests hold every mark in place: the components that render cheaply
 * are rendered, the rest are checked in their source, because a later edit that drops the attribute
 * changes nothing anyone would see in English.
 */
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GameMoveList } from './chess/GameMoveList';
import { OpponentName } from '@/features/online/components/OpponentName';

const source = (path: string) => readFileSync(resolve(__dirname, '..', '..', path), 'utf8');

describe('translate="no" where Chrome translation does harm', () => {
  it('marks every move in a move list, buttons and plain moves alike, and leaves the screen-reader line translatable', () => {
    const { container, rerender } = render(<GameMoveList moves={['e4', 'e5', 'Nf3']} currentMoveIndex={2} onMoveClick={() => {}} />);
    for (const san of ['e4', 'e5', 'Nf3']) expect(screen.getByRole('button', { name: san })).toHaveAttribute('translate', 'no');
    expect(container.querySelector('[aria-live="polite"]')).not.toHaveAttribute('translate');
    rerender(<GameMoveList moves={['d4', 'd5']} currentMoveIndex={1} />);
    expect(screen.getByText('d5')).toHaveAttribute('translate', 'no');
  });

  it('marks an opponent name, linked or not', () => {
    render(
      <MemoryRouter>
        <OpponentName username="Brave Pawn" profile={null} />
        <OpponentName username="SomePlayer" />
      </MemoryRouter>,
    );
    expect(screen.getByText('Brave Pawn')).toHaveAttribute('translate', 'no');
    expect(screen.getByText('SomePlayer')).toHaveAttribute('translate', 'no');
  });

  it.each([
    ['src/components/Navigation.tsx', /data-nav-center-title translate="no"/],
    ['src/components/Navigation.tsx', /data-nav-wordmark translate="no"/],
    ['src/components/Footer.tsx', /<span translate="no"[^>]*>Chess Playbook<\/span>/],
    ['src/features/premium/PremiumPage.tsx', /<span translate="no">Chess Playbook<\/span>/],
    ['src/components/ConsentBanner.tsx', /Cookies on <span translate="no">Chess Playbook<\/span>/],
    ['src/features/online/pages/PlayerProfile.tsx', /<h1 translate="no"[^>]*>\{profile\.username\}<\/h1>/],
    ['src/components/chess/ChessBoard.tsx', /<div\s+translate="no"\s+className=\{`chess-board-wrapper/],
  ])('%s keeps its mark (%s)', (path, pattern) => {
    expect(source(path)).toMatch(pattern);
  });

  it('marks every username shown on the leaderboard', () => {
    const text = source('src/features/online/pages/Leaderboard.tsx');
    const shown = text.match(/(?<!key=)\{(?:r|entry)\.username\}|\{runBoard\.find\(r => r\.you\)!\.username\}/g) ?? [];
    const marked = text.match(/<span translate="no">\{(?:r|entry)\.username\}<\/span>|<span translate="no">\{runBoard\.find\(r => r\.you\)!\.username\}<\/span>/g) ?? [];
    expect(shown.length).toBeGreaterThan(0);
    expect(marked.length).toBe(shown.length);
  });
});
