import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { shouldHydrate } from '@/app/hydrateCheck.js';
import { TAB_ROOT, isTabRoot, tabOf, titleOf } from './appTabs';

const fetchCheckoutSettings = vi.fn();
vi.mock('@/features/premium/paddleCheckout', async (original) => ({
  ...(await original<object>()), fetchCheckoutSettings: (...a: unknown[]) => fetchCheckoutSettings(...a),
}));
vi.mock('@/features/auth/AuthContext', () => ({ useAuth: () => ({ user: null, isLoading: false }) }));
vi.mock('@/features/premium/AccountPremium', () => ({
  ACCOUNT_PREMIUM_RETRIES_MS: [],
  useAccountPremium: () => ({ state: null, known: false, failed: false, userId: null, load: () => {}, refresh: async () => null, setState: () => {} }),
}));

import Premium from '@/pages/Premium';
import { usePremiumOffer } from '@/features/premium/usePremiumOffer';
import AppScreens from './AppScreens';

const inApp = () => document.documentElement.setAttribute('data-app', 'android');
afterEach(() => { document.documentElement.removeAttribute('data-app'); fetchCheckoutSettings.mockReset(); });

describe('the app tabs', () => {
  it('puts each page under its tab', () => {
    const cases: Array<[string, string, string]> = [
      ['/', '', 'home'], ['/', '#tab=train', 'train'], ['/', '#tab=settings', 'home'], ['/puzzles', '', 'puzzles'],
      ['/puzzles/plan', '', 'train'], ['/openings', '#repertoire=london', 'train'], ['/play', '', 'play'],
      ['/play-online', '', 'play'], ['/player/x', '', 'play'], ['/game-review/game', '', 'review'], ['/explain', '', 'review'],
      ['/champions/list', '', 'home'], ['/news', '', 'home'],
    ];
    for (const [path, hash, tab] of cases) expect(tabOf(path, hash), path + hash).toBe(tab);
  });
  it('shows no back arrow on each tab\'s first page', () => {
    for (const root of Object.values(TAB_ROOT)) {
      const url = new URL(root, 'https://x.test');
      expect(isTabRoot(url.pathname, url.hash), root).toBe(true);
    }
    expect(isTabRoot('/play', '')).toBe(false);
    expect(titleOf('/puzzles/plan', '')).toBe('Training plan');
  });
});

describe('a built page in the app', () => {
  it('builds only the homepage and Premium from scratch', () => {
    expect(shouldHydrate('', '', null, '')).toBe(true);
    inApp();
    expect(shouldHydrate('', '', null, '')).toBe(false);
    expect(shouldHydrate('', 'premium', null, '')).toBe(false);
    expect(shouldHydrate('', 'puzzles', null, '')).toBe(true);
  });
});

describe('nothing is sold in the app', () => {
  function Offer() { const o = usePremiumOffer({ prices: false }); return <p>{o.checked ? `seller: ${o.provider}` : '...'}</p>; }
  it('has no seller there, and has one on the site', async () => {
    fetchCheckoutSettings.mockResolvedValue({ provider: 'stripe', guestCheckout: true, settings: null });
    inApp();
    const { unmount } = render(<Offer />);
    expect(await screen.findByText('seller: null')).toBeTruthy();
    expect(fetchCheckoutSettings).not.toHaveBeenCalled();
    unmount();
    document.documentElement.removeAttribute('data-app');
    render(<Offer />);
    expect(await screen.findByText('seller: stripe')).toBeTruthy();
  });
  it('/premium says so, with no price and no plan', () => {
    inApp();
    const { container } = render(<MemoryRouter><Premium /></MemoryRouter>);
    expect(container.textContent).toContain("You can't buy Premium in the app.");
    expect(container.textContent).not.toMatch(/[$€£]\s?\d|a year|a month/);
    expect(container.querySelector('a[href*="checkout"], button')).toBeNull();
  });
});

describe('the app screens', () => {
  it.each([['play', 'Challenge a friend'], ['review', 'Explain a position'], ['train', 'Champion Challenge'], ['settings', 'Profile']])(
    '%s', async (tab, text) => {
      vi.stubGlobal('scrollTo', () => {});
      render(<MemoryRouter initialEntries={[`/#tab=${tab}`]}><AppScreens /></MemoryRouter>);
      await waitFor(() => expect(screen.getByText(text)).toBeTruthy());
    });
});
