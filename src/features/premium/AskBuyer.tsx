/**
 * THE ASK SELLS (owner, 2026-12-03): the puzzle ask's button (and the limit dialog's, for every other feature) reads "Buy: $25 a year" in the visitor's own price and
 * opens the checkout, as /premium's and /membership's Buy do (the same `buy()` and the same guards). It replaces the
 * 26 Nov "See Premium, no price on the button": nobody pressed See Premium, and no visitor had been shown a price.
 *
 * Mounted only while the ask is shown, so the checkout settings and the account's Premium are read only then, never
 * for every visitor of /puzzles. It renders nothing: it hands the trainer the button's label and action, or null while
 * buying here is not possible (the settings not read yet, the account not known, nobody selling, a country Stripe does
 * not sell to, a purchase pending, a holder), and the button stays "See Premium" to /premium, which explains each case.
 */
import { useEffect, useRef } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { logGA4Event } from '@/services/analytics';
import { recordPremiumSeen } from '@/services/funnel';
import { grantBlocksPurchase } from '@/features/premium/paddleCheckout';
import { stripeUnavailableIn } from '@/features/premium/stripeCheckout';
import { usePremiumOffer } from '@/features/premium/usePremiumOffer';
import type { ShownPlan } from '@/features/premium/premiumPlans';

export interface AskBuy {
  label: string;
  onBuy: () => void;
}

/** The label: /premium's words, "Buy" with the price and its unit ("Buy: $25 a year", "Buy: ₹549 once"). */
function askBuyLabel(plan: Pick<ShownPlan, 'price' | 'unit'>): string {
  return `Buy: ${plan.price} ${plan.unit}`;
}

export function AskBuyer({ plan, country, onChange, onFailed, place = 'puzzle_ask' }: {
  plan: ShownPlan;
  country: string | null;
  /** Where the button is, for GA4: the puzzle ask, the limit dialog of another feature, or the opening trainer's
      refused Start (owner, 2026-12-03: it buys, never "Back tomorrow"). */
  place?: 'puzzle_ask' | 'limit_dialog' | 'opening_button' | 'guided_ask';
  onChange: (buy: AskBuy | null) => void;
  /** The checkout could not be opened (its reason is on /premium): the trainer sends the visitor there. */
  onFailed: () => void;
}) {
  const { user } = useAuth();
  const { checked, provider, guestCheckout, state, stateKnown, purchased, busy, message, buy } = usePremiumOffer({ prices: false });

  const holder = Boolean(state?.premium) || grantBlocksPurchase(state);
  const canBuy = checked && provider === 'stripe' && stateKnown && !holder && !purchased && !state?.purchasePending
    && !stripeUnavailableIn(country) && (Boolean(user) || guestCheckout);

  /* The latest values for the click, so the handler handed up stays the same object while nothing that decides it
     changes (a new object every render would re-render the trainer for nothing). */
  const latest = useRef({ plan, country, user, buy, busy });
  latest.current = { plan, country, user, buy, busy };
  const pressed = useRef(false);

  useEffect(() => {
    if (!canBuy) { onChange(null); return; }
    onChange({
      label: askBuyLabel(plan),
      onBuy: () => {
        const { plan: p, country: c, user: u, buy: b, busy: inFlight } = latest.current;
        if (inFlight) return;
        pressed.current = true;
        logGA4Event({ name: 'premium_buy_clicked', params: place === 'puzzle_ask'
          ? { plan: p.key, signed_in: Boolean(u), control: 'ask', from: 'puzzle_ask' }
          : { plan: p.key, signed_in: Boolean(u), control: place } });
        void b({ key: p.key, priceId: p.priceId, minor: p.minor, currency: p.currency }, c);
      },
    });
  }, [canBuy, plan.key, plan.price, plan.unit]); // eslint-disable-line react-hooks/exhaustive-deps

  /* The price is on screen while Buy can be pressed: the server records it (the sales test, 2026-12-03). */
  /* The trainer's button shows only beside the limit dialog, which records the view itself. */
  /* The guided ask (owner, 2026-12-04) is the limit dialog's moment in the card: recorded on the server as the dialog, so
     the server's list of places is unchanged; GA4 tells them apart (`control`). */
  useEffect(() => (canBuy && place !== 'opening_button' ? recordPremiumSeen(place === 'guided_ask' ? 'limit_dialog' : place) : undefined), [canBuy, place]);

  useEffect(() => () => onChange(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  /* A press that ended in a refusal (the checkout could not be opened): /premium says why and offers the plans. */
  useEffect(() => {
    if (pressed.current && message && !busy) { pressed.current = false; onFailed(); }
  }, [message, busy]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
