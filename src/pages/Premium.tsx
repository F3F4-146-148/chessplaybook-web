/**
 * /premium: the redesigned page (#261) under design v2, the classic one when the switch is off
 * (the redesign's rollback leaves this page as it was).
 */
import { DESIGN_V2_LIVE } from '@/design/designFlags';
import PremiumClassic from '@/features/premium/PremiumClassic';
import { isAppMode } from '@/app/appMode';
import { AppPremium } from '@/features/app-shell/AppPremium';
import PremiumPage from '@/features/premium/PremiumPage';

// In the Android app nothing is sold (appMode.ts): the page says so instead.
const Premium = () => (isAppMode() ? <AppPremium /> : DESIGN_V2_LIVE ? <PremiumPage /> : <PremiumClassic />);

export default Premium;
