import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MEMBER_HINT_KEY, NavPremiumButton, isPremiumPath } from './NavPremiumButton';

const logGA4Event = vi.fn();
vi.mock('@/services/analytics', () => ({ logGA4Event: (e: unknown) => logGA4Event(e) }));

type Account = { userId: string | null; state: unknown; known: boolean; load: () => void };
let account: Account;
const load = vi.fn();
vi.mock('@/features/premium/AccountPremium', () => ({ useAccountPremium: () => account }));

function at(path = '/') {
  return render(<MemoryRouter initialEntries={[path]}><NavPremiumButton surface="desktop" /></MemoryRouter>);
}

beforeEach(() => {
  logGA4Event.mockClear();
  load.mockClear();
  localStorage.clear();
  document.documentElement.removeAttribute('data-member');
  account = { userId: null, state: null, known: false, load };
});
afterEach(() => localStorage.clear());

describe('Premium in the header (#662 A2)', () => {
  it('a guest sees it, leading to /premium, and no request is made', () => {
    const { container } = at();
    const link = container.querySelector('[data-nav-premium]') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/premium');
    expect(link.textContent).toContain('Premium');
    expect(link.getAttribute('data-member-known')).toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it('stays on /premium, marked as the current page, so the row does not move', () => {
    const link = at('/premium').container.querySelector('[data-nav-premium]') as HTMLElement;
    expect(link).not.toBeNull();
    expect(link.getAttribute('aria-current')).toBe('page');
    expect(at('/').container.querySelector('[data-nav-premium]')?.getAttribute('aria-current')).toBeNull();
    expect(isPremiumPath('/premium/thanks')).toBe(true);
    expect(isPremiumPath('/premiums')).toBe(false);
  });

  it('reports the press as from the header', () => {
    const { container } = at();
    fireEvent.click(container.querySelector('[data-nav-premium]') as HTMLElement);
    expect(logGA4Event).toHaveBeenCalledWith({ name: 'premium_link_clicked', params: { from: 'header' } });
  });

  it('a signed-in visitor without a fresh hint has the account read once', () => {
    account = { userId: 'u1', state: null, known: false, load };
    at();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('a fresh hint for this account saves the read', () => {
    localStorage.setItem(MEMBER_HINT_KEY, JSON.stringify({ v: 0, t: Date.now(), u: 'u1' }));
    account = { userId: 'u1', state: null, known: false, load };
    at();
    expect(load).not.toHaveBeenCalled();
  });

  it("another account's hint, or a day-old one, is not trusted: the account is read", () => {
    localStorage.setItem(MEMBER_HINT_KEY, JSON.stringify({ v: 1, t: Date.now(), u: 'someone-else' }));
    account = { userId: 'u1', state: null, known: false, load };
    at();
    expect(load).toHaveBeenCalledTimes(1);
    load.mockClear();
    localStorage.setItem(MEMBER_HINT_KEY, JSON.stringify({ v: 0, t: Date.now() - 25 * 60 * 60 * 1000, u: 'u1' }));
    at();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('a member: hidden (keeping its place in the row) and remembered for the next first paint', () => {
    account = { userId: 'u1', state: { premium: true, entitled: true }, known: true, load };
    const { container } = at();
    expect(container.querySelector('[data-nav-premium]')?.getAttribute('data-member-known')).toBe('1');
    expect(JSON.parse(localStorage.getItem(MEMBER_HINT_KEY) as string)).toMatchObject({ v: 1, u: 'u1' });
    expect(document.documentElement.getAttribute('data-member')).toBe('1');
  });

  it('a signed-in free player: shown, and remembered as not a member', () => {
    account = { userId: 'u1', state: { premium: false, entitled: false }, known: true, load };
    document.documentElement.setAttribute('data-member', '1');
    const { container } = at();
    expect(container.querySelector('[data-nav-premium]')?.getAttribute('data-member-known')).toBeNull();
    expect(JSON.parse(localStorage.getItem(MEMBER_HINT_KEY) as string).v).toBe(0);
    expect(document.documentElement.getAttribute('data-member')).toBeNull();
  });
});
