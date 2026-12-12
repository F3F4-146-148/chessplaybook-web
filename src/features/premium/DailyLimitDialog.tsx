/**
 * The one dialog a free-plan daily limit opens (2026-11-14), on every feature that has one: the
 * opening trainer, Champion Challenge, Explain and the game report. Mounted once in the site shell;
 * `reportDailyLimit` (services/freePlanLimit.ts) opens it with a window event, so a feature only
 * reports the limit and never draws its own.
 *
 * It says what ran out and when it is back, in the visitor's own time, and offers Premium.
 *
 * BUY WITH THE PRICE ON IT (owner, 2026-12-03), as the puzzle ask: "Buy: $25 a year" in the visitor's own price
 * opens the checkout, "Other plans" under it opens /premium. Until buying here is possible (AskBuyer: the checkout
 * settings, the account), "See Premium" as before. The price used to come only from Paddle's preview, so under
 * Stripe the dialog never named one: it now comes from our own price table, the one /premium shows and the server
 * charges (premiumPlans).
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { logGA4Event } from '@/services/analytics';
import { DAILY_LIMIT_EVENT, dailyLimitTitle, type DailyLimit } from '@/services/freePlanLimit';
import { AskBuyer, type AskBuy } from './AskBuyer';
import { plansForCountry } from './premiumPlans';
import { useVisitorCountry } from './useVisitorCountry';

export function DailyLimitDialog() {
  const [limit, setLimit] = useState<DailyLimit | null>(null);
  const [buy, setBuy] = useState<AskBuy | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const country = useVisitorCountry(limit !== null);
  const plan = limit && country !== undefined ? plansForCountry(country)[0] ?? null : null;

  useEffect(() => {
    const open = (event: Event) => setLimit((event as CustomEvent<DailyLimit>).detail);
    window.addEventListener(DAILY_LIMIT_EVENT, open);
    return () => window.removeEventListener(DAILY_LIMIT_EVENT, open);
  }, []);

  const toPremium = () => {
    if (limit) logGA4Event({ name: 'premium_link_clicked', params: { from: 'limit_dialog', feature: limit.feature } });
    setLimit(null);
    navigate(plan ? `/premium#plan=${plan.key}` : '/premium');
  };

  return (
    <Dialog open={limit !== null} onOpenChange={(next) => { if (!next) setLimit(null); }}>
      {limit && plan && (
        <AskBuyer key={plan.key} plan={plan} country={country ?? null} place="limit_dialog" onChange={setBuy}
          onFailed={toPremium} />
      )}
      {limit && (
        <DialogContent
          className="max-w-md focus:outline-none"
          data-testid="daily-limit-dialog"
          /* #698 (owner, 2026-12-03): opening focused "Not now", so its focus ring sat around its border and the
             decline looked heavier than Buy. The dialog itself takes focus; Tab reaches each button, with its ring. */
          ref={contentRef}
          onOpenAutoFocus={(e) => { e.preventDefault(); contentRef.current?.focus(); }}
        >
          <DialogHeader>
            <DialogTitle>{dailyLimitTitle(limit)}</DialogTitle>
            {/* Never when it is back (owner, 2026-12-03, as on the puzzle ask since 2026-11-28): nothing at a limit
                says tomorrow. */}
            <DialogDescription>Premium has no daily limits.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setLimit(null)}>Not now</Button>
            {buy ? (
              <Button onClick={buy.onBuy} data-limit-buy>{buy.label}</Button>
            ) : (
              <Button asChild>
                <Link
                  to={plan ? `/premium#plan=${plan.key}` : '/premium'}
                  onClick={() => {
                    logGA4Event({ name: 'premium_link_clicked', params: { from: 'limit_dialog', feature: limit.feature } });
                    setLimit(null);
                  }}
                >
                  See Premium
                </Link>
              </Button>
            )}
          </DialogFooter>
          {buy && (
            <button type="button" onClick={toPremium} data-limit-more
              className="justify-self-center sm:justify-self-end text-sm text-link underline underline-offset-2 hover:text-foreground">
              Other plans
            </button>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
