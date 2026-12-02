import { useAccountPremium } from '@/features/premium/AccountPremium';

/**
 * Whether the visitor already has Premium (#662 review, 2026-12-02: a paying member was asked to buy). Signed in and
 * known to be entitled, from the one account state (AccountPremium). Unknown or failed reads count as not a member,
 * so the offer is never hidden from someone who can buy; a member may see it until their state arrives.
 */
export function useIsMember(): boolean {
  const { state } = useAccountPremium({ load: true });
  return state?.entitled === true;
}
