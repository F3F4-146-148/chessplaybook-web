import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { useAccountPremium } from '@/features/premium/AccountPremium';
import { hasPremium } from '@/features/premium/paddleCheckout';
import { logGA4Event } from '@/services/analytics';

/*
  PREMIUM IN THE HEADER (#662, plan task A2; owner, 2026-12-01).

  A gold-outlined button with a crown, the only gold button in the bar. Shown to everyone without Premium and hidden
  for members, who keep the Membership item in the account menu (#467). On /premium it stays, marked as the current
  page (owner, 2026-12-02: removing it there moved the row's other items).

  NO FLASH FOR MEMBERS. Membership is known only once the account's Premium is read, which the account menu does
  lazily (a page load with the menu closed costs no request). So the answer is remembered as `cp_member`
  (`{ v: 1 | 0, t, u }`, for account `u`, refreshed at most once a day), and an inline script in index.html sets
  `data-member="1"` on <html> before the first paint when the hint says member and a session is stored. CSS then
  hides the button (`visibility`, so the row's spacing does not change when auth loads). A hint for another account
  is ignored, and sign-out removes both (clearUserLocalStorage), so a hint never outlives its account (review,
  2026-12-02: a member's hint hid the button from the next free account, and a free hint kept it shown for a week
  after buying on another device). A signed-in visitor without a fresh hint costs one read per page load.
*/

export const MEMBER_HINT_KEY = 'cp_member';
const HINT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

function readHint(userId: string): { v: 0 | 1; t: number; u: string } | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(MEMBER_HINT_KEY) ?? 'null');
    if (parsed && (parsed.v === 0 || parsed.v === 1) && typeof parsed.t === 'number' && parsed.u === userId
      && Date.now() - parsed.t < HINT_MAX_AGE_MS) return parsed;
  } catch { /* storage blocked: no hint */ }
  return null;
}

function writeHint(member: boolean, userId: string) {
  try {
    localStorage.setItem(MEMBER_HINT_KEY, JSON.stringify({ v: member ? 1 : 0, t: Date.now(), u: userId }));
  } catch { /* storage blocked: the button may show until auth answers */ }
  if (member) document.documentElement.setAttribute('data-member', '1');
  else document.documentElement.removeAttribute('data-member');
}

/** Premium and below it: the button is marked as the current page there. */
export function isPremiumPath(pathname: string): boolean {
  return /^\/premium(\/|$)/.test(pathname);
}

export function NavPremiumButton({ surface }: { surface: 'desktop' | 'mobile' }) {
  const { pathname } = useLocation();
  const { userId, state, known, load } = useAccountPremium();

  // A signed-in visitor without a fresh hint: read the account's Premium once.
  useEffect(() => {
    if (userId && !readHint(userId)) load();
  }, [userId, load]);

  useEffect(() => {
    if (known && userId) writeHint(hasPremium(state), userId);
  }, [known, state, userId]);

  const member = known && hasPremium(state);
  const current = isPremiumPath(pathname);

  return (
    <Link
      to="/premium"
      data-nav-premium={surface}
      data-member-known={member ? '1' : undefined}
      data-current={current ? 'true' : undefined}
      aria-current={current ? 'page' : undefined}
      aria-label="Premium"
      className="nav-premium"
      onClick={() => logGA4Event({ name: 'premium_link_clicked', params: { from: 'header' } })}
    >
      <Crown aria-hidden="true" className="nav-premium-icon" />
      <span className="nav-premium-label">Premium</span>
    </Link>
  );
}
