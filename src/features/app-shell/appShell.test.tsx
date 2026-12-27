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
import { EventCard } from './EventCard';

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

describe('the event on now, on the home screen', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const at = (iso: string) => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(iso)); };
  const round = (n: number, startsAt: string, finished: boolean, ongoing: boolean) =>
    ({ n, name: `Round ${n}`, startsAt: Date.parse(startsAt), finished, ongoing, roundIds: ['r'] });
  const board = (white: string, black: string, result: string) => ({
    board: 1, roundId: 'r', gameId: 'g', fen: '8/8/8/8/8/8/8/K1k5 w - - 0 1', lastMove: 'c2c1', result,
    white: { name: white, title: null, rating: null, fed: null, clock: null }, black: { name: black, title: null, rating: null, fed: null, clock: null },
  });
  const serve = (ongoing: boolean, boards: Record<string, unknown[]>) => vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    const n = /rounds\/(\d+)/.exec(url)?.[1];
    const body = n ? { section: 'rapid-open', n: Number(n), name: `Round ${n}`, ongoing, stale: false, boards: boards[n] ?? [] }
      : { event: 'e', name: 'e', stale: false, sections: [{ key: 'rapid-open', label: 'Rapid, open', kind: 'swiss', rounds: [
        round(9, '2026-12-27T15:05Z', true, false), round(10, '2026-12-28T11:05Z', false, ongoing)] }] };
    return { ok: true, json: async () => body };
  }));
  const card = () => render(<MemoryRouter><EventCard /></MemoryRouter>);

  it('says what is in play, and leads to the event', async () => {
    at('2026-12-28T11:20Z');
    serve(true, { 10: [board('Carlsen, Magnus', 'Caruana, Fabiano', '*')] });
    card();
    expect(await screen.findByText(/Round 10, 1 game going on/)).toBeTruthy();
    expect(screen.getByRole('link').getAttribute('href')).toBe('/world-rapid-blitz-championship');
  });
  it('gives each player their own points, and keeps the last round while the next has no pairings', async () => {
    at('2026-12-28T11:20Z');
    serve(true, { 9: [board('Winner, A', 'Loser, B', '1-0')] });
    card();
    expect((await screen.findByText('Winner')).parentElement?.textContent).toBe('Winner1');
    expect(screen.getByText('Loser').parentElement?.textContent).toBe('Loser0');
    expect(screen.getByText(/Round 10 is running late/)).toBeTruthy();
  });
  it('is not there when no event is on', () => {
    at('2026-12-31T08:00Z');
    expect(card().container.innerHTML).toBe('');
  });
});
