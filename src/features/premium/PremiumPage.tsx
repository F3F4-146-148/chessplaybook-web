/**
 * The Premium page (/premium), redesigned (#261; analysis: docs/Features Development/
 * PREMIUM_PAGE_VISUAL_ANALYSIS.md, copy approved by the owner 2026-11-14). Design v2 only: with
 * DESIGN_V2_LIVE off, src/pages/Premium.tsx serves PremiumClassic.
 *
 * Every claim is what the code does. The limits are the server's numbers (FREE_PLAN_ALLOWANCE).
 * The prices are Paddle's own preview when Paddle sells; with Stripe selling, or before anyone sells,
 * the table for the visitor's country (premiumPlans / countryPrices), which is also the table the server
 * charges Stripe buyers from, so a visitor anywhere sees their price.
 * Nothing offers to buy until it is known whether the visitor already has Premium. Buying needs an
 * account; a guest signs in and comes back with the chosen plan still chosen.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { viewLink } from '@/app/viewState';
import { useAddressParams } from '@/app/useViewState';
import { Check, ChevronDown, Crown, GraduationCap, Lightbulb, Loader2, ShieldCheck, Sparkles, Swords } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { useAuth } from '@/features/auth/AuthContext';
import { GoldGradientDefs } from '@/features/home/GoldGradientDefs';
import { FREE_PLAN_ALLOWANCE as A } from '@/services/freePlanLimit';
import { GUIDED_LIVE } from '@/design/designFlags';
import { logGA4Event } from '@/services/analytics';
import { usePremiumOffer } from './usePremiumOffer';
import { canAddPassYear, grantBlocksPurchase } from './paddleCheckout';
import { GrantLine, grantLineText } from './GrantLine';
import { InvitationBanner } from './InvitationBanner';
import { useVisitorCountry } from './useVisitorCountry';
import { PAST_DUE_LINE, STRIPE_PENDING_LINE, STRIPE_UNAVAILABLE_LINE, stripeUnavailableIn } from './stripeCheckout';
import { PendingLine } from './PendingLine';
import { plansForCountry, type ShownPlan } from './premiumPlans';
import { PlanCards, planCards, usePlanChoice, type PlanChoice } from './PlanCards';
import { LIMITED, perDay } from './premiumFeatures';

/* The room the prices take before they are known (SEO audit, 2026-12-01): the plan cards themselves, drawn
   invisible, once with an unknown country's cards (the full price, three cards: the US) and once with a two-card
   country's (India's, no saving badge, which wraps to a second line on phones). The CSS shows the set the built page
   was served for (index.css, data-premium-cards on <html>; the CloudFront function picks the file by country). */
const RESERVED_THREE = plansForCountry(null);
const RESERVED_TWO = plansForCountry('IN');
const reservedChoice = (cards: ShownPlan[]): PlanChoice => ({ selected: cards[0]?.key ?? null, chosen: null, choose: () => {}, onPlanKey: () => {} });

/* premium-v2 (2026-11-15): the trainer at 9.Ne5 and the opened explanation; assets/ is immutable, so a
   new folder rather than new pictures under the old names. */
const img = (name: string) => `/assets/premium-v2/${name}.jpg`;

/*
  What each feature gives, under its sentence (owner, 2026-11-15: the Game reports row looked orphaned
  beside its tall picture). Every point is what the page does today: the trainer's hint appears by
  itself after a minute and untrained lines come first; the report's summary links "the critical
  moment" and, when champions played the opening, their games in it with each colour (the report's summary block, ReportSummary; the redesigned report is report-v2, #374; report-v3 since #379, Carlsen-Karjakin TB4); the explanation's
  sections; the Challenge's 19 champions and its verdict.
*/
const BENEFITS = [
  /* #428 (owner, 2026-11-27): guided games first, since puzzles lead the hero and the Master is what people use next.
     The picture is the owner's own guided game (2026-11-27): his reasons for ...Nc6, "Why?" open, the e5 push marked.
     The hero keeps the mate warning (scripts/guided/capture-premium-guided.cjs), so the page shows both kinds of help. Every point is what the page does: a warning when the move loses material or allows a
     mate (the gate), Take back, Hint for your move, Why? for his last move, his levels 1100 to 1900. */
  ...(GUIDED_LIVE ? [{
    icon: Swords, title: 'Guided games with the Master', img: 'guided-why-board', layers: ['guided-why-board', 'guided-why'] as const,
    /* A board a little smaller and his card a little narrower than the trainer's, so the f-file stays in view: two
       of his reasons name the queen on f3. */
    layerWidths: ['w-[62%]', 'w-[80%] md:w-[54%]'] as const, line: 'Play the Master, and he helps you as you play.',
    points: ['He warns you before a move that loses material or walks into mate, and you can take it back.', 'A hint explains what matters in the position, so you understand it before you choose your move.', 'Why? explains what his move does and what it aims for.', 'In the opening, the opening principles are beside the game to guide your choices.', 'He plays like a person, from 1100 to 1900.'],
    free: `Free: ${A.guided_game} guided game a day. Ordinary games against him are always free.`,
  }] : []),
  {
    icon: GraduationCap, title: 'Opening Trainer', img: 'trainer', layers: ['trainer-board', 'trainer-why'] as const,
    /* Two modes, like the puzzle trainer (owner, 2026-11-27). Learning: the line move by move, every move's reason said
       by the Master and marked on the board (#309, #324). Training: the player's side from memory against the book's
       replies, the hint after a minute, every move recorded, positions missed due again by the spaced review (#339). */
    line: 'Two modes, like a puzzle trainer for your openings: learn a repertoire such as the London, the French or the Najdorf, then train it until you play it from memory.',
    points: [
      'Learning mode: go through each line move by move. The Master gives the reason for every move in plain English and marks it on the board.',
      'Training mode: you play your side from memory, and the trainer answers with the moves grandmasters play.',
      'A hint when you are stuck, and every move you play is recorded.',
      'The positions you got wrong come back for review over the following days.',
    ],
    free: `Free: ${A.opening_variation} new variation and ${A.opening_session} training session a day.`,
  },
  /* Game reports left this list 2026-12-21 (owner): they are free and unlimited since #766, so they are in ALWAYS_FREE
     only, not under "What Premium unlocks". */
  {
    icon: Lightbulb, title: 'Explain a Position', img: 'explain', line: 'Get any position explained in plain English, not engine numbers.',
    points: ['What matters now, in one sentence.', 'Threats, king safety, pieces and pawns, each in its own section.', 'Any position: paste a FEN, or load a game from another site and explain any move.'],
    free: `Free: ${perDay(A.explain_position)}.`,
  },
  {
    icon: Crown, title: 'Champion Challenge', img: 'challenge', line: "Play your move in a World Champion's position, then see what they played.",
    points: ['19 World Champions, from Steinitz to Sindarov.', 'After your move, see what the champion played and how good yours was.'],
    free: `Free: ${A.challenge_session} session a day.`,
  },
];


/* #521 (2026-11-27): training plans left this list. A plan's sessions are puzzles, so on the free plan they take the
   day's puzzles and hold at most FREE_MAX_POSITIONS each: "no limits" was no longer true of them.
   The live broadcasts left it too (owner, 2026-12-02: a shorter list). */
const ALWAYS_FREE = [
  /* #766, #767 (owner, 2026-12-08): puzzles and game reports are free and unlimited. */
  'Puzzles, as many as you like',
  'Game reports, with their puzzles',
  "Every World Champion's games and their best games",
  'Play online against other players',
  'Play the computer, from Beginner to Grandmaster',
  'Analysis board with Stockfish',
  'Chess news',
];

const FAQ = [
  ['Can I get my money back?', 'Yes. Any payment is refunded in full within 30 days, for any reason, from your Membership page. A refund ends the Premium that payment paid for.'],
  ['How do I cancel?', 'From your Membership page. Premium stays until the end of the period you paid for.'],
  ['What if a renewal payment fails?', 'Link tries again for about two weeks, and you keep Premium meanwhile. If it still fails, the subscription ends.'],
  ['What is the one-year option?', 'One payment for one year of Premium. It does not renew, so there is nothing to cancel.'],
  ["Why is my price different from a friend's?", 'Prices are set for each country and shown in your currency. Tax is included.'],
  ['When do the free limits reset?', 'Once a day. When you reach one, we show you when it is back, in your own time.'],
  ['What happens if I delete my account?', 'Premium ends at once and any subscription is cancelled. If you want a refund, ask for it first.'],
  ['Will the price go up?', 'If it ever changes, we email you at least 30 days before.'],
] as const;

function day(sqliteUtc: string | null): string | null {
  if (!sqliteUtc) return null;
  const at = new Date(`${sqliteUtc.replace(' ', 'T')}Z`);
  return Number.isNaN(at.getTime()) ? null : at.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function PremiumPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { checked, shopFailed, retryShop, provider, guestCheckout, plans, state, stateKnown, purchased, extendWait, guestDone, busy, message, buy } = usePremiumOffer();
  const country = useVisitorCountry();

  const live = provider !== null;
  /* The cards: Paddle's preview when Paddle sells, else the table for the visitor's country (Stripe's
     prices, and the prices before launch). Shown before the shop has answered (`true`): they are the prices it
     charges, and the visitor does not wait for them (#1327). Buy works once the shop has answered. */
  const cards: ShownPlan[] | null = useMemo(() => planCards(true, provider, plans, country), [provider, plans, country]);

  /* The chosen plan (PlanCards.tsx, shared with /membership, #467 B1): the one carried through sign-in (?plan=),
     else the first card; locked while a purchase opens or waits (`waiting` below, as an expression here). One
     choice for the page: the cards, Buy and the phone's bar all read it. */
  const choice = usePlanChoice(cards, { locked: busy || (purchased && !state?.premium) });
  const { chosen } = choice;
  const first = cards?.[0] ?? null;

  const hasPremium = Boolean(state?.premium);
  /* The holder box instead of the plans: paid Premium, or Premium we gave with no end (nothing to buy; the
     server refuses it too). A grant WITH an end keeps the plans (premium grants plan B6). */
  const holder = hasPremium || grantBlocksPurchase(state);
  /* Stripe refuses buyers in a few countries: no Buy there, the reason said in its place (C2). */
  const unavailable = provider === 'stripe' && stripeUnavailableIn(country);
  /* A purchase not settled yet: the server would refuse another, so no Buy, the reason in its place (Codex).
     Not while this page waits after its own purchase: Stripe sends the subscription before its payment
     (12 s apart on staging, 2026-11-23), and the buyer saw both lines at once. */
  const pending = !hasPremium && !purchased && Boolean(state?.purchasePending);
  /* Waiting for the payment after a purchase on this page (owner, 2026-11-23): the plans freeze, there is no
     Buy, and the wait is said in Buy's place at its size, not in a small line under it. */
  const waiting = purchased && !hasPremium;
  const blockedLine = unavailable ? STRIPE_UNAVAILABLE_LINE : pending ? STRIPE_PENDING_LINE : null;
  /* Paddle needs its price id; Stripe is asked by plan and country. */
  const canBuy = live && stateKnown && !holder && !purchased && !blockedLine && chosen !== null
    && (provider === 'stripe' || chosen.priceId !== null);
  /* #521 Phase F: where the server sells to guests, a visitor who is not signed in buys straight away. */
  const buysAsGuest = !user && guestCheckout;
  const buyLabel = user || buysAsGuest || !live ? 'Buy' : 'Sign in to buy';
  /*
    ANOTHER YEAR FOR A PASS HOLDER (owner, 2026-11-24, option A). The account card's "Add another year" used to
    land here on a holder box with nothing to buy, while the server sells a pass on a pass, starting where the
    first ends (backend/src/routes/stripe.ts). So a one-year-pass holder's box offers the one-year plan: one
    line and one button, smaller than the plan cards it stands in for, so the first screen holds.
  */
  const oneYear = cards?.find((c) => c.key === 'one_year') ?? null;
  /* canAddPassYear: the state half, an open subscription included (#467 E6), tested in paddleCheckout.test.ts. */
  const canExtend = live && stateKnown && canAddPassYear(state) && !unavailable && oneYear !== null
    && (provider === 'stripe' || oneYear.priceId !== null);
  /* #521 B3: a visit from the puzzle ask (`?from=puzzle_ask`), carried through sign-in and onto the Buy events, so
     GA4 can follow the ask to a checkout. Only that one value: the address is the visitor's to edit. */
  const [urlParams, setUrlParams] = useAddressParams();
  const fromAsk = urlParams.get('from') === 'puzzle_ask';
  const askParam = fromAsk ? { from: 'puzzle_ask' as const } : {};

  const onExtend = () => {
    if (!oneYear || !canExtend || busy || purchased) return;
    logGA4Event({ name: 'premium_buy_clicked', params: { plan: 'one_year', signed_in: true, control: 'extend' } });
    void buy({ key: 'one_year', priceId: oneYear.priceId, minor: oneYear.minor, currency: oneYear.currency }, country);
  };

  const onBuy = (control: 'plans' | 'sticky_bar') => {
    if (!chosen || !canBuy || busy) return;
    logGA4Event({ name: 'premium_buy_clicked', params: { plan: chosen.key, signed_in: Boolean(user), control, ...askParam } });
    if (user || buysAsGuest) void buy({ key: chosen.key, priceId: chosen.priceId, minor: chosen.minor, currency: chosen.currency }, country);
    /* #521 B: back from sign-in with `buy=1`: they chose and pressed Buy already, so the checkout opens by itself. */
    else navigate(`/login#returnTo=${encodeURIComponent(viewLink('/premium', { plan: chosen.key, buy: '1', from: fromAsk ? 'puzzle_ask' : null }))}`);
  };

  /*
    #521 B: BUY PRESSED BEFORE SIGN-IN IS NOT PRESSED AGAIN. "Sign in to buy" returns here with `#plan=<key>&buy=1`;
    once a Buy press would work here, the checkout opens by itself, once, and the parameter is removed so Back does
    not open it again. Through `buy()` and `canBuy`, so a holder, a pending
    purchase or a refused country never reaches a checkout: the page simply shows what it always shows.
  */
  const autoBuy = urlParams.get('buy') === '1';
  const autoBuyDone = useRef(false);
  useEffect(() => {
    /* Decided once the page knows whether a Buy would work: the intent is used up EITHER WAY (Codex, 2026-11-26),
       or a blocked one (a holder, a pending purchase) stays armed and a later change opens a checkout unpressed. */
    if (!autoBuy || autoBuyDone.current || !user || !checked || shopFailed || !stateKnown || cards === null || busy) return;
    autoBuyDone.current = true;
    setUrlParams((p) => { p.delete('buy'); return p; }, { replace: true });
    if (!canBuy || !chosen) return;
    logGA4Event({ name: 'premium_checkout_started', params: { plan: chosen.key, control: 'sign_in', ...askParam } });
    void buy({ key: chosen.key, priceId: chosen.priceId, minor: chosen.minor, currency: chosen.currency }, country);
  }, [autoBuy, user, checked, shopFailed, stateKnown, cards, canBuy, chosen, busy, buy, country, setUrlParams]);

  /* The phone's bar: once the plans have scrolled above the screen, and only when there is something to buy. */
  const plansRef = useRef<HTMLElement>(null);
  const [plansAbove, setPlansAbove] = useState(false);
  useEffect(() => {
    const el = plansRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPlansAbove(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  /* R7: instant for a visitor who asked for reduced motion (the arrow's bounce is already motion-safe). */
  const scrollBehavior = (): ScrollBehavior =>
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
  const toPlans = () => plansRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });

  /* The cue that the page goes on (owner): the hero fills the first screen and ends on it, and the
     arrow leads to the comparison, which follows the plans as on Notion's, Raycast's and chess.com's pages. */
  const unlocksRef = useRef<HTMLElement>(null);
  const toUnlocks = () => unlocksRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  /* "Compare Free and Premium" from /membership (#467 B3) lands here with #premium-compare: an in-app navigation
     starts at the top (#293), so scroll to the comparison once, after the first paint. */
  const location = useLocation();
  useEffect(() => {
    if (location.hash !== '#premium-compare') return;
    const id = window.requestAnimationFrame(() => unlocksRef.current?.scrollIntoView({ block: 'start' }));
    return () => window.cancelAnimationFrame(id);
  }, [location.hash]);

  /* The legal line, rendered in one of two places by window height (B3). */
  const legalText = (
    <>
      {!live && 'Prices are set for each country and shown in your currency. '}
      {/* The reseller is named here only once checkout is live (owner, 2026-11-14); the Terms always name it.
          With Stripe, Link's own terms are linked before checkout, as Stripe's service terms ask (Fable review). */}
      {provider === 'stripe' && (
        <>
          Premium is sold through Link (Stripe), the Merchant of Record for all our orders.{' '}
          <a href="https://link.com/terms" target="_blank" rel="noopener noreferrer" className="text-link hover:underline">Link's terms</a> also apply.{' '}
        </>
      )}
      {provider === 'paddle' && 'Our order process is conducted by our online reseller Paddle.com, which is the Merchant of Record for all our orders. '}
      Prices include any sales tax or VAT. See the <Link to="/terms" className="text-link hover:underline">Terms of Service</Link>.
    </>
  );

  const ends = day(state?.periodEndsAt ?? null);
  const cancelling = state?.scheduledChange?.startsWith('cancel@') ?? false;
  const premiumLine = !holder ? null
    : !hasPremium ? 'We gave you Premium with no end date.'
    : state?.kind === 'pass' ? `You have Premium${ends ? ` until ${ends}` : ''}.`
    : state?.status === 'past_due' ? PAST_DUE_LINE
      : `You have Premium.${ends ? (cancelling ? ` It ends on ${ends}.` : ` It renews on ${ends}.`) : ''}`;

  return (
    <div className="premium-page relative bg-background text-foreground">
      <SeoHead routeKey="premium" />
      <GoldGradientDefs />

      {/* HERO WITH THE PLANS: the choice and the price on the first screen (owner, 2026-11-14) */}
      <section ref={plansRef} id="plans" data-premium="hero" data-cards={holder ? 3 : cards === null ? 'auto' : cards.length === 2 ? 2 : 3} aria-labelledby="premium-plans" className="premium-hero relative flex scroll-mt-16 flex-col overflow-hidden">
        <div className="v2-grain pointer-events-none absolute inset-0" />
        {/* The content row: top-anchored (its top spacing is .premium-hero-content in index.css), it
            fills the first screen so the arrow row sits at its foot. `content-start` keeps the grid's
            row at its content's height; the collage stays centred in it, as before (B0). Its width is
            fixed, not shrink-to-fit: centred with mx-auto in a flex column it took its content's width,
            so the layout moved sideways whenever the longest line changed (the legal line leaving on
            short windows, a holder's card: 984 against 1112px). 1112 = two 512px columns (the content's
            max-w-lg) + the 40px gap + 48px padding, the approved width at 1908 (B3). */}
        {/* SIZED FROM THE WINDOW'S HEIGHT (a scaled laptop, 2026-11-15): from md up every size in the
            first screen is a multiple of --pu, one design pixel, which shrinks when the window under the
            nav is shorter than the hero needs (index.css, .premium-hero-content). A 1920x1080 screen at
            ~190% is a 1012x530 window: in fixed pixels the hero needed 539px under a 484px nav-less
            window, cut the plans and looked oversized. Small text keeps a 12px floor (owner). Phones
            scroll and keep their sizes (--pu is 1px there). */}
        <div className="premium-hero-content relative mx-auto grid w-full max-w-[1112px] flex-1 content-start items-center gap-10 px-4 pb-4 md:max-w-[calc(1112*var(--pu))] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-[calc(40*var(--pu))] md:px-[calc(24*var(--pu))] wideshort:grid-cols-1">
          <div data-premium="content" className="min-w-0 self-start">
            <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-foreground/80 md:mb-[calc(8*var(--pu))] md:text-[length:max(12px,calc(12*var(--pu)))]">
              <Sparkles className="h-4 w-4 text-foreground/70" aria-hidden /> <span translate="no">Chess Playbook</span>
            </p>
            <h1 className="font-playfair text-[48px] font-semibold leading-[1.02] md:text-[length:calc(64*var(--pu))] short:text-[length:calc(52*var(--pu))]">
              Premium
            </h1>
            <p className="mt-1 font-playfair text-[24px] leading-tight md:text-[length:calc(28*var(--pu))]">Train without daily limits</p>
            {/* THREE SHORT LINES FROM 1280px WIDE, as the home page's Premium band (owner, 2026-12-02, pick P2): one
                sentence at the subtitle's size read louder than the subtitle. Narrower windows and phones keep the one
                short sentence: in a narrower column the lines wrap, +50px at 1024 and +206px at 768 (measured with
                calibrate-premium-fold), and on a phone they pushed Buy below a 360x640 first screen. A grant that ends
                is said in their place, at the lines' height, so the plans never move (verify:premium-fold R9). */}
            {(!holder && grantLineText(state, true)) ? (
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-foreground/85 md:mt-[calc(12*var(--pu))] xl:mt-[calc(14*var(--pu))] xl:h-[calc(76*var(--pu))] md:max-w-[calc(448*var(--pu))] md:text-[length:max(13px,calc(16*var(--pu)))]">
                {grantLineText(state, true)}
              </p>
            ) : (
              <>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-foreground/85 md:mt-[calc(12*var(--pu))] md:max-w-[calc(448*var(--pu))] md:text-[length:max(13px,calc(16*var(--pu)))] xl:hidden">
                  {GUIDED_LIVE ? 'Play guided games, learn openings and review games as often as you want.' : 'Learn your openings, review your games and explain positions as often as you want.'}
                </p>
                <ul data-premium="promise" className="hidden space-y-0.5 leading-snug text-foreground/85 xl:mt-[calc(14*var(--pu))] xl:block xl:h-[calc(76*var(--pu))] xl:text-[length:max(13px,calc(17*var(--pu)))]">
                  {(GUIDED_LIVE
                    ? ['Guided games, with the reason for every move', 'Openings learned move by move', 'Every puzzle solution explained']
                    : ['Openings learned move by move', 'Every puzzle solution explained', 'Any position explained in plain English']
                  ).map((line) => (
                    <li key={line} className="flex items-baseline gap-2.5">
                      <span className="h-1.5 w-1.5 shrink-0 -translate-y-0.5 rounded-full bg-foreground/60" aria-hidden />{line}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {/* An invitation link's banner (grants plan D6): nothing unless this browser holds an invitation. */}
            <InvitationBanner />
            <h2 id="premium-plans" className="sr-only">Choose your plan</h2>

            {holder ? (
              <div data-premium="holder" className="v2-card-editorial mt-6 p-5 md:mt-[calc(24*var(--pu))]">
                <p className="text-[16px]">{premiumLine}</p>
                {hasPremium && <GrantLine state={state} className="mt-2 text-[15px] text-muted-foreground" />}
                {/* Nothing to manage for Premium we gave alone (Fable review). */}
                {(hasPremium || state?.purchasePending) && <Link to="/membership" className="mt-2 inline-block text-[15px] text-link hover:underline">Manage it on your Membership page</Link>}
                {/* After a first purchase on this page the holder box just says what was bought (nothing more on this
                    page, as before); the offer is back on the next visit. While another year is awaited, the wait. */}
                {canExtend && oneYear && (!purchased || extendWait) && (
                  <div data-premium="extend" className="mt-4 border-t border-border pt-4">
                    <p className="text-[15px] text-foreground/85">{ends ? `Add another year. It starts on ${ends}, when this one ends.` : 'Add another year. It starts when this one ends.'}</p>
                    {purchased ? (
                      <p role="status" className="mt-3 flex items-center gap-2 text-[15px] font-semibold">
                        <Loader2 className="h-5 w-5 shrink-0 animate-spin text-link motion-reduce:animate-none" aria-hidden />
                        {message ?? 'Thank you. We are waiting for your payment to be confirmed…'}
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={onExtend}
                        disabled={busy}
                        className="v2-btn-gold mt-3 h-12 w-full text-[16px] font-semibold disabled:cursor-wait disabled:opacity-60"
                      >
                        {`Add another year: ${oneYear.price} ${oneYear.unit}`}
                      </button>
                    )}
                    {message && !purchased && <p role="status" className="mt-2 text-[13px] text-foreground/85">{message}</p>}
                    {/* What the Buy area says before any checkout: the refund, the seller and its terms (Stripe's service
                        terms ask for Link's before checkout, Fable review). */}
                    <p className="mt-3 text-[13px] text-foreground/80">
                      <Link to="/refund-policy" className="inline-flex items-center gap-1.5 hover:text-link">
                        <ShieldCheck className="h-4 w-4 text-foreground/70" aria-hidden /> Full refund within 30 days, for any reason.
                      </Link>
                    </p>
                    <p data-premium="extend-legal" className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{legalText}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 max-w-lg md:mt-[calc(24*var(--pu))] md:max-w-[calc(512*var(--pu))]">
                {cards === null ? (
                  /* The page is built at deploy time (prerender plan F1): no loading words in it, and the box keeps the
                     plans' room. The room is the plan cards themselves, drawn invisible (RESERVED_THREE, RESERVED_TWO),
                     so it is their height at every window and nothing moves when the prices arrive (SEO audit
                     2026-11-30: a fixed 204px placeholder against 242px of cards at 1366, CLS 0.029). */
                  <div data-premium="loading" className="relative">
                    <div aria-hidden data-premium-reserve="3" className="invisible">
                      <PlanCards cards={RESERVED_THREE} choice={reservedChoice(RESERVED_THREE)} disabled={false} reserve />
                    </div>
                    <div aria-hidden data-premium-reserve="2" className="invisible">
                      <PlanCards cards={RESERVED_TWO} choice={reservedChoice(RESERVED_TWO)} disabled={false} reserve />
                    </div>
                    <p role="status" aria-label={message ? undefined : 'Loading prices'} className="absolute inset-0 flex items-center text-[15px] text-foreground/75">{message}</p>
                  </div>
                ) : (
                  <PlanCards cards={cards} choice={choice} disabled={busy || waiting} seenAt="premium_page" />
                )}

                <div className="mt-4 flex flex-col gap-2 md:mt-[calc(16*var(--pu))]">
                  {waiting ? (
                    <p data-premium="action" role="status" className="flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-center text-[16px] font-semibold text-foreground ring-2 ring-primary md:py-[calc(12*var(--pu))] md:text-[length:max(14px,calc(16*var(--pu)))]">
                      {/* #521 Phase F: a settled guest purchase waits for nothing, so a check, not a spinner (owner, staging). */}
                      {guestDone
                        ? <Check className="h-5 w-5 shrink-0 text-link" aria-hidden />
                        : <Loader2 className="h-5 w-5 shrink-0 animate-spin text-link motion-reduce:animate-none" aria-hidden />}
                      {message ?? 'Thank you. We are waiting for your payment to be confirmed…'}
                    </p>
                  ) : blockedLine ? (
                    <p data-premium="action" className="w-full rounded-full px-4 py-3 text-center text-[15px] font-semibold text-foreground/85 ring-1 ring-primary/50 md:py-[calc(12*var(--pu))] md:text-[length:max(13px,calc(15*var(--pu)))]">
                      {/* The pending line's last words link to /membership, where Manage is (#467 B5). */}
                      {blockedLine === STRIPE_PENDING_LINE ? <PendingLine /> : blockedLine}
                    </p>
                  ) : live || !checked || shopFailed ? (
                    /* ONE BUTTON WHILE THE SHOP IS ASKED, WHEN IT DOES NOT ANSWER, AND TO BUY (#1327): the same place and
                       size in all three, so nothing moves. "Soon" is only for a shop that said nobody sells. */
                    <button
                      type="button"
                      data-premium="action"
                      data-shop={live ? 'open' : shopFailed ? 'failed' : 'asking'}
                      onClick={() => (shopFailed ? retryShop() : onBuy('plans'))}
                      disabled={!shopFailed && (!canBuy || busy)}
                      className={shopFailed
                        ? 'h-12 w-full rounded-full text-[15px] font-semibold text-foreground ring-1 ring-primary/50 hover:ring-primary md:h-[calc(48*var(--pu))] md:text-[length:max(13px,calc(15*var(--pu)))]'
                        : 'v2-btn-gold h-12 w-full text-[18px] font-bold disabled:cursor-wait disabled:opacity-60 md:h-[calc(48*var(--pu))] md:text-[length:max(16px,calc(18*var(--pu)))]'}
                    >
                      {shopFailed ? 'The shop did not answer. Try again.' : chosen ? `${buyLabel}: ${chosen.price} ${chosen.unit}` : buyLabel}
                    </button>
                  ) : (
                    <p data-premium="action" className="w-full rounded-full px-4 py-3 text-center text-[15px] font-semibold text-foreground/85 ring-1 ring-primary/50 md:py-[calc(12*var(--pu))] md:text-[length:max(13px,calc(15*var(--pu)))]">
                      You can buy Premium here soon.
                    </p>
                  )}
                  <span aria-live="polite" className="sr-only">{shopFailed ? 'The shop did not answer.' : ''}</span>
                  {cards !== null && message && !waiting && <p role="status" className="text-[13px] text-foreground/85">{message}</p>}
                  <p data-premium="refund" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-foreground/80 md:text-[length:max(12px,calc(13*var(--pu)))]">
                    <Link to="/refund-policy" className="inline-flex items-center gap-1.5 hover:text-link">
                      {/* Short so the guest line fits beside it from 1280 wide (owner, 2026-12-02): on its own row it pushed the
                          arrow off 1536x738 (1920x1080 at 125%). The refund policy, FAQ and /membership keep "for any reason". */}
                      <ShieldCheck className="h-4 w-4 text-foreground/70" aria-hidden /> Full refund within 30 days.
                    </Link>
                    {live && !user && <span data-premium="guest-line">{buysAsGuest ? 'No sign-up: we make your account.' : 'A free account is all you need.'}</span>}
                    {/* Its room before the checkout settings are known, held by the line production shows a guest (guest
                        checkout on), so the refund row does not grow when they arrive (SEO audit 2026-12-01: 18 to 40px
                        on a short laptop window, the phones' 75 to 119px). */}
                    {(!checked || shopFailed) && !user && <span aria-hidden className="invisible">No sign-up: we make your account.</span>}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div data-premium="collage" className="relative hidden h-[460px] md:block md:h-[calc(460*var(--pu))] wideshort:hidden" aria-hidden>
            {/* THE MASTER PRESENTING (owner, 2026-12-02, pick V2): the figure from the home page's hero in front of a
                guided game with his reasons, on the home page's band card, instead of a collage of three screenshots. */}
            <img src={img('guided-why')} alt="A guided game: the Master explains his move" width={1020} height={1040} className="v2-ring-warm absolute right-0 top-[6%] h-auto w-[78%] rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.55)]" />
            <img src="/assets/master-v4/master-presenting-half-600.webp" alt="The Master" width={600} height={600} className="absolute -left-[6%] bottom-0 h-[92%] w-auto drop-shadow-[0_12px_30px_rgba(0,0,0,0.55)]" />
          </div>
        </div>
        {/* MORE BELOW (owner): the homepage's arrow, in its own row at the foot of the first screen, to
            the comparison. In flow, so it can never cover the content. Not rendered (so not focusable)
            where its tier does not hold it: the shortest and wide short windows, where the content cut
            by the fold is the cue (owner decision 2), and phones shorter than `phonearrow`. The tiers
            depend on the number of plan cards (data-cards on the hero); the rules are .premium-arrow-row
            in index.css. */}
        <div className="premium-arrow-row relative h-[52px] items-center justify-center md:h-[80px]">
          <button
            type="button"
            onClick={toUnlocks}
            data-premium="arrow"
            aria-label="Scroll to compare Free and Premium"
            className="flex flex-col items-center gap-1 md:gap-1.5"
          >
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/70 md:inline md:text-[length:max(11px,calc(11*var(--pu)))]">Compare Free and Premium</span>
            <span className="v2-arrow v2-arrow-lg !text-foreground/80 motion-safe:animate-bounce [animation-duration:2.2s]">
              <ChevronDown className="h-5 w-5" aria-hidden />
            </span>
          </button>
        </div>
      </section>

      {/* FREE AND PREMIUM */}
      {/* premium-compare-section: on windows too short for the arrow its top space shrinks (index.css) so the heading's
          top shows at the fold, the cue that the page goes on (owner, 2026-12-02). */}
      <section ref={unlocksRef} aria-labelledby="premium-compare" className="premium-compare-section mx-auto max-w-3xl scroll-mt-16 px-4 pb-10 pt-[var(--compare-pt,2.5rem)] md:max-w-[calc(768*var(--pv))] md:px-[calc(24*var(--pv))] md:pb-[calc(56*var(--pv))] md:pt-[var(--compare-pt,calc(56*var(--pv)))]">
        <h2 id="premium-compare" data-premium="compare-heading" className="text-center font-playfair text-[30px] font-semibold md:text-[length:calc(40*var(--pv))]">Free and Premium</h2>
        <div className="v2-card-editorial mt-8 overflow-hidden md:mt-[calc(32*var(--pv))]">
          <table className="premium-compare w-full text-left text-[14px] md:text-[length:calc(15*var(--pv))]">
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="p-4 font-normal"><span className="sr-only">Feature</span></th>
                <th scope="col" className="p-4 font-semibold text-foreground/80">Free</th>
                <th scope="col" className="p-4 font-semibold" style={{ background: 'hsl(var(--foreground) / 0.05)' }}>Premium</th>
              </tr>
            </thead>
            <tbody>
              {LIMITED.map(([f, free]) => (
                <tr key={f} className="border-b border-border">
                  <th scope="row" className="p-4 font-normal">{f}</th>
                  <td className="whitespace-nowrap p-4 text-foreground/70">{free}</td>
                  <td className="p-4 font-semibold" style={{ background: 'hsl(var(--foreground) / 0.05)' }}>
                    <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-success" strokeWidth={3} aria-hidden />Unlimited</span>
                  </td>
                </tr>
              ))}
              <tr className="border-b border-border">
                <th scope="rowgroup" colSpan={3} className="px-4 pb-3 pt-6 text-left">
                  <span className="font-playfair text-[20px] font-semibold md:text-[length:calc(20*var(--pv))]">Free for everyone</span>
                  <span className="mt-1 block text-[13px] font-normal text-foreground/70 md:text-[length:calc(13*var(--pv))]">No limits, with or without an account.</span>
                </th>
              </tr>
              {ALWAYS_FREE.map((f) => (
                <tr key={f} className="border-b border-border last:border-0">
                  <th scope="row" className="p-4 font-normal">{f}</th>
                  <td className="p-4"><Check className="h-4 w-4 text-success" strokeWidth={3} role="img" aria-label="Included" /></td>
                  <td className="p-4" style={{ background: 'hsl(var(--foreground) / 0.05)' }}><Check className="h-4 w-4 text-success" strokeWidth={3} role="img" aria-label="Included" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Who sells it, under the table on every window (owner, 2026-12-02): under Buy, or after the arrow on short
            windows, it broke the page's flow. Still before any checkout (Stripe's terms ask for Link's). A holder sees
            it in the extend box instead. */}
        {!holder && (
          <p data-premium="legal" className="mt-4 text-[12px] leading-relaxed text-muted-foreground md:mt-[calc(16*var(--pv))] md:text-[length:max(12px,calc(12*var(--pv)))]">{legalText}</p>
        )}
      </section>

      {/* WHAT PREMIUM UNLOCKS */}
      <section aria-labelledby="premium-unlocks" className="mx-auto max-w-6xl px-4 py-10 md:max-w-[calc(1152*var(--pv))] md:px-[calc(24*var(--pv))] md:py-[calc(64*var(--pv))]">
        <h2 id="premium-unlocks" className="text-center font-playfair text-[30px] font-semibold md:text-[length:calc(40*var(--pv))]">What Premium unlocks</h2>
        <div className="mt-10 flex flex-col gap-8 md:mt-[calc(40*var(--pv))] md:gap-[calc(56*var(--pv))]">
          {BENEFITS.map((b, i) => (
            <div key={b.title} className={`grid items-center gap-6 md:grid-cols-2 md:gap-[calc(48*var(--pv))] ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
              {/* A picture never taller than the window (2026-11-15): sized by width alone, the portrait
                  game report was 1.01 of a 1524x731 window and 1.19 of a 1012x530 one, its text centred
                  in the middle of it. The card shrinks to the picture. */}
              {b.layers ? (
                /* The board, with the reasons' card over its corner (as /explain's hero does), so the
                   reasons stay readable: ~13px at 1524 wide, where the whole trainer put them at ~7px. The
                   card hangs below rank 4, so the pieces the reasons name (Ne5, c6, g4, f7, Qa4) stay visible. */
                <div className="relative mx-auto w-full max-w-[min(100%,calc(70vh*1.2))] pb-[24%]" role="img" aria-label={`${b.title} on Chess Playbook`}>
                  <div className={`v2-card-editorial ${'layerWidths' in b ? b.layerWidths[0] : 'w-[70%]'} overflow-hidden p-2 shadow-[0_24px_50px_rgba(0,0,0,0.45)]`}>
                    <img src={img(b.layers[0])} alt={`${b.title}: the board`} loading="lazy" decoding="async" className="block h-auto w-full rounded-lg" />
                  </div>
                  <img src={img(b.layers[1])} alt={`${b.title}: the reasons`} loading="lazy" decoding="async" className={`v2-ring-warm absolute bottom-0 right-0 h-auto ${'layerWidths' in b ? b.layerWidths[1] : 'w-[80%] md:w-[58%]'} rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.6)]`} />
                </div>
              ) : (
                <div className="v2-card-editorial mx-auto w-fit max-w-full overflow-hidden p-2 shadow-[0_24px_50px_rgba(0,0,0,0.45)]">
                  <img src={img(b.img)} alt={`${b.title} on Chess Playbook`} loading="lazy" decoding="async" className="block h-auto max-h-[min(70vh,calc(640*var(--pv)))] w-auto max-w-full rounded-lg" />
                </div>
              )}
              <div>
                <span className="v2-arrow v2-arrow-lg mb-4 !text-foreground/80"><b.icon className="h-5 w-5" aria-hidden /></span>
                <h3 className="font-playfair text-[26px] font-semibold leading-tight md:text-[length:calc(32*var(--pv))]">{b.title}</h3>
                <p className="mt-3 max-w-md text-[16px] leading-relaxed text-foreground/85 md:max-w-[calc(448*var(--pv))] md:text-[length:calc(16*var(--pv))]">{b.line}</p>
                <ul className="mt-4 max-w-md space-y-2 text-[15px] leading-snug text-foreground/80 md:max-w-[calc(448*var(--pv))] md:text-[length:calc(15*var(--pv))]">
                  {b.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground/60" strokeWidth={3} aria-hidden />{pt}</li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2 text-[13px] md:text-[length:calc(13*var(--pv))]">
                  <span className="rounded-full px-3 py-1 text-foreground/75 ring-1 ring-border">{b.free}</span>
                  <span className="rounded-full px-3 py-1 font-semibold text-foreground ring-1 ring-foreground/30">Premium: unlimited</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* QUESTIONS */}
      <section aria-labelledby="premium-questions" className="mx-auto max-w-3xl px-4 py-10 md:max-w-[calc(768*var(--pv))] md:px-[calc(24*var(--pv))] md:py-[calc(56*var(--pv))]">
        <h2 id="premium-questions" className="text-center font-playfair text-[30px] font-semibold md:text-[length:calc(40*var(--pv))]">Questions</h2>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold md:text-[length:calc(16*var(--pv))] [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="h-5 w-5 shrink-0 text-foreground/60 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-foreground/80 md:text-[length:calc(15*var(--pv))]">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CLOSING BAND */}
      <section className="mx-auto max-w-6xl px-4 pb-24 md:max-w-[calc(1152*var(--pv))] md:px-[calc(24*var(--pv))] md:pb-[calc(80*var(--pv))]">
        <div className="v2-card-editorial v2-glow-panel flex flex-col items-center gap-5 px-6 py-12 text-center">
          <p className="font-playfair text-[28px] font-semibold leading-tight md:text-[length:calc(36*var(--pv))]">Train as much as you want, every day.</p>
          <button type="button" onClick={toPlans} className="v2-btn-gold inline-flex h-12 items-center px-7 text-[15px] font-semibold md:h-[calc(48*var(--pv))] md:text-[length:calc(15*var(--pv))]">Choose your plan</button>
        </div>
      </section>

      {/* PHONE BAR: only with something to buy */}
      {canBuy && chosen && (
        <div className={`fixed inset-x-0 bottom-0 z-40 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform md:hidden ${plansAbove ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="v2-card-glass flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-[15px]"><span className="font-semibold tabular-nums">{chosen.price}</span> <span className="text-foreground/75">{chosen.unit}</span></span>
            <button type="button" onClick={() => onBuy('sticky_bar')} disabled={busy} className="v2-btn-gold h-10 px-5 text-[14px] font-semibold disabled:cursor-wait disabled:opacity-60">{buyLabel}</button>
          </div>
        </div>
      )}
    </div>
  );
}
