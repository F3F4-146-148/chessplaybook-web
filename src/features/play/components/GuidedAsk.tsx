/**
 * THE GUIDED ASK (owner, 2026-12-04): when today's free guided game is used, the panel asks, as the puzzle ask does,
 * instead of a dialog. Buy with the price on it (the same `AskBuyer` as the puzzle ask and the limit dialog: the
 * visitor's own price, the checkout opened directly), "Other plans" under it, and the way on without Premium: a game
 * against the Master without his help.
 *
 * Two moments, `moment`: `during`, after the first move of a game the server refused (only the server knows the free
 * game is used then; the board stays playable under it); `start`, at New game once the browser knows, in the place of
 * New game, so a refused game is never begun.
 *
 * Until buying here is possible (the checkout settings not read, nobody selling, a holder...), the button is
 * "See Premium" to /premium, which explains each case, as on the puzzle ask.
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { viewLink } from '@/app/viewState';
import { Infinity as InfinityIcon } from 'lucide-react';

import { logGA4Event } from '@/services/analytics';
import { AskBuyer, type AskBuy } from '@/features/premium/AskBuyer';
import { plansForCountry } from '@/features/premium/premiumPlans';
import { useVisitorCountry } from '@/features/premium/useVisitorCountry';

export const GUIDED_ASK_TITLE = "You've used today's free guided game.";

export function GuidedAsk({ moment, onPlayUnguided, focusOnShow = false }: {
  moment: 'during' | 'start';
  /** Play on (`during`) or start the game (`start`) without his help. */
  onPlayUnguided: () => void;
  /** Take the focus when shown (it replaces the New game button that had it). */
  focusOnShow?: boolean;
}) {
  const navigate = useNavigate();
  const country = useVisitorCountry(true);
  const plan = country !== undefined ? plansForCountry(country)[0] ?? null : null;
  const [buy, setBuy] = useState<AskBuy | null>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => { logGA4Event({ name: 'guided_ask_shown', params: { moment } }); }, [moment]);
  useEffect(() => { if (focusOnShow) titleRef.current?.focus(); }, [focusOnShow]);

  const toPremium = () => {
    logGA4Event({ name: 'premium_link_clicked', params: { from: 'guided_ask' } });
    navigate(viewLink('/premium', { plan: plan?.key }));
  };

  return (
    <div className="flex shrink-0 flex-col" style={{ gap: 'calc(var(--card-air) * 2)' }} data-guided="ask" data-moment={moment}>
      {plan && (
        <AskBuyer key={plan.key} plan={plan} country={country ?? null} place="guided_ask" onChange={setBuy} onFailed={toPremium} />
      )}
      <p ref={titleRef} tabIndex={-1} className="font-semibold text-foreground focus:outline-none" data-guided="ask-title">
        {GUIDED_ASK_TITLE}
      </p>
      <p className="flex items-start gap-[0.45em] text-foreground">
        <InfinityIcon className="mt-[0.2em] h-[1em] w-[1em] shrink-0 text-link" aria-hidden />
        <span>Unlimited guided games with Premium</span>
      </p>
      <button type="button" onClick={buy ? buy.onBuy : toPremium} className="card-btn card-btn-primary w-full shrink-0" data-guided="ask-buy">
        {buy ? buy.label : 'See Premium'}
      </button>
      {buy && (
        <button type="button" onClick={toPremium} className="self-center text-[0.9em] text-link underline underline-offset-2 hover:text-foreground" data-guided="ask-plans">
          Other plans
        </button>
      )}
      <button
        type="button"
        onClick={() => { logGA4Event({ name: 'guided_ask_unguided', params: { moment } }); onPlayUnguided(); }}
        className="card-btn w-full shrink-0 border border-border"
        data-guided="ask-unguided"
      >
        Play without his help
      </button>
    </div>
  );
}
