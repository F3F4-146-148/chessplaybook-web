/**
 * /premium IN THE APP: nothing is sold here (Google Play's payments policy for an app that only lets members use what
 * they have), so every "See Premium" lands on this page: what Premium is, and that it is not bought in the app. No price
 * and no link to a purchase, on purpose.
 */
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { useAccountPremium } from '@/features/premium/AccountPremium';
import { hasPremium } from '@/features/premium/paddleCheckout';
import { LIMITED } from '@/features/premium/premiumFeatures';

export function AppPremium() {
  const { user } = useAuth();
  const { state, known } = useAccountPremium({ load: true });
  const member = known && hasPremium(state);
  return (
    <main className="mx-auto w-full max-w-2xl space-y-5 px-4 py-6" data-app-premium>
      <h1 className="font-playfair text-[28px] font-semibold leading-tight">{member ? 'You have Premium' : 'Premium has no daily limits'}</h1>
      <ul className="space-y-2 text-[15px]">
        {LIMITED.map(([feature]) => (
          <li key={feature} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-link" strokeWidth={3} aria-hidden />{feature}</li>
        ))}
      </ul>
      {!member && <p className="text-[15px] text-muted-foreground">You can&apos;t buy Premium in the app.</p>}
      {!user && (
        <p className="text-[15px]">
          Already have Premium? <Link to={`/login#returnTo=${encodeURIComponent('/premium')}`} className="text-link underline underline-offset-2">Sign in</Link>
        </p>
      )}
    </main>
  );
}
