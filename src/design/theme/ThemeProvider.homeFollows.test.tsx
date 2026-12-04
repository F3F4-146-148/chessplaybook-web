/**
 * THE HOMEPAGE FOLLOWS THE THEME (owner, 2026-12-04: HOME_ALWAYS_DARK off). A stored light preference draws `/` light,
 * and the nav's sun/moon button is shown and works there, as on every other page.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, ThemeRouteSync } from './ThemeProvider';
import { NavThemeButton } from '@/components/ThemeToggle';

vi.mock('@/design/designFlags', () => ({ DESIGN_V2_LIVE: true, HOME_V2_LIVE: true, HOME_ALWAYS_DARK: false }));
vi.mock('@/services/analytics', () => ({ logGA4Event: () => {} }));

const root = () => document.documentElement;
function renderHome() {
  return render(
    <ThemeProvider choiceEnabled>
      <MemoryRouter initialEntries={['/']}>
        <ThemeRouteSync />
        <NavThemeButton />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

beforeEach(() => {
  localStorage.setItem('chessplaybook_theme', 'light');
  root().removeAttribute('data-theme');
});

describe('the homepage follows the theme (HOME_ALWAYS_DARK off)', () => {
  it('a stored light preference draws / light', () => {
    renderHome();
    expect(root().getAttribute('data-theme')).toBe('light');
  });

  it('the theme button is shown on / and switches it', () => {
    renderHome();
    const button = screen.getByRole('button', { name: /Switch to dark theme/ });
    act(() => button.click());
    expect(root().getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('chessplaybook_theme')).toBe('dark');
  });
});
