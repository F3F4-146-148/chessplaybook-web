import { Link } from 'react-router-dom';
import { plansForCountry } from '@/features/premium/premiumPlans';
import { STRIPE_ZERO_DECIMAL } from '@/features/premium/stripeLocalPrices';
import { useVisitorCountry } from '@/features/premium/useVisitorCountry';
import { logGA4Event } from '@/services/analytics';
import { useIsMember } from './useIsMember';

/*
  THE PREMIUM BAND (#662, mock v2): what Premium is, shown by a real guided-game moment, with the visitor's own price
  from the same table as /premium (premiumPlans.plansForCountry). The price line keeps its height while the country
  is being asked, so nothing moves when it arrives.
*/
/* `minor` is in Stripe's minor units: cents for USD, but yen themselves for JPY (Stripe's zero-decimal list), so
   the divisor follows that list, not Intl's (which shows HUF and IDR without decimals while Stripe stores them in
   hundredths). Review, 2026-12-02: ¥3,990 a year read "¥3.33 a month". Shown with the currency's own decimals. */
export function perMonth(minor: number, currency: string): string | null {
  try {
    const amount = minor / 12 / (STRIPE_ZERO_DECIMAL.has(currency.toUpperCase()) ? 1 : 100);
    const digits = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, minimumFractionDigits: digits }).format(amount);
  } catch {
    return null;
  }
}

export function PremiumBand() {
  const member = useIsMember();
  const country = useVisitorCountry();
  const plans = country === undefined ? null : plansForCountry(country);
  const yearly = plans?.find((p) => p.key === 'yearly') ?? plans?.find((p) => p.key === 'one_year') ?? null;
  const monthly = plans?.find((p) => p.key === 'monthly') ?? null;
  const month = yearly ? perMonth(yearly.minor, yearly.currency) : null;

  // A member is not asked to buy what they have.
  if (member) return null;
  return (
    <section className="home-band" aria-labelledby="home-band-title">
      <div className="home-band-copy">
        <span className="home-eyebrow">Chess Playbook Premium</span>
        <h2 id="home-band-title" className="home-band-title">
          Train with the Master <span className="v2-gold-text">every day, as long as you like</span>
        </h2>
        <ul className="home-band-list">
          <li>Guided games: he gives the reasons behind each of his moves, and you can take yours back and try another</li>
          <li>Openings learned with the reason for every move</li>
          <li>Your own games reviewed, then turned into puzzles</li>
        </ul>
      </div>
      <img
        className="home-band-shot"
        src="/assets/premium-v2/guided-why.jpg"
        alt="A guided game: the Master's reasons for his move, with Hint, Why? and Take back"
        loading="lazy"
        decoding="async"
        width={760}
        height={475}
      />
      <div className="home-band-buy">
        <div className="home-price">
          {yearly ? <>{yearly.price} <small>{yearly.key === 'yearly' ? 'a year' : 'for one year'}</small></> : <span aria-hidden>&nbsp;</span>}
        </div>
        <div className="text-[12.5px] text-muted-foreground mt-0.5 min-h-[18px]">
          {yearly && month && yearly.key === 'yearly' ? `${month} a month, billed once a year` : ''}
          {monthly ? ` · or ${monthly.price} monthly` : ''}
        </div>
        <Link
          to="/premium?plan=yearly"
          className="home-btn home-btn-gold w-full mt-4"
          onClick={() => logGA4Event({ name: 'premium_link_clicked', params: { from: 'home_band' } })}
        >
          Get Premium
        </Link>
        <p className="text-[12.5px] text-muted-foreground mt-2.5">No sign-up needed. Full refund within 30 days. Cancel anytime.</p>
      </div>
    </section>
  );
}
