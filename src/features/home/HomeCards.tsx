import { Link } from 'react-router-dom';
import { Crown, FileSearch } from 'lucide-react';
import { featureCards, type FeatureCard } from '@/config/featureCards';
import { FREE_PLAN_ALLOWANCE as A } from '@/services/freePlanLimit';
import { logGA4Event } from '@/services/analytics';
import { PuzzlePieceIcon } from './PuzzlePieceIcon';
import { useIsMember } from './useIsMember';

/*
  THE SIX CARDS, EACH SAYING WHAT IS FREE AND WHAT PREMIUM ADDS (#662, mock v2). They send the chooser's event,
  `home_choice_click { to, position }`, but the order is new and Play leads to /play (below), so `to` and `position`
  read differently from 2026-12 on. The Free lines come from the allowances the server enforces
  (FREE_PLAN_ALLOWANCE), so they cannot drift from the limits.
*/
const LINES: Record<string, { free: string; premium: string }> = {
  '/openings': { free: `Free: ${A.opening_variation} new line and ${A.opening_session} training session a day`, premium: 'Your whole repertoire, at your own pace' },
  '/puzzles': { free: 'Free, as many as you like', premium: 'Every solution explained' },
  '/game-review': { free: 'Free, no daily limit, no account', premium: 'Free, no daily limit, no account' },
  '/play': { free: `Free: ${A.guided_game} guided game a day`, premium: 'Every game guided' },
  '/champion-challenge': { free: `Free: ${A.challenge_session} session a day`, premium: 'All 19 champions, as often as you like' },
  '/champions/list': { free: 'Free, always', premium: 'Free, always' },
};

/*
  THE ORDER (owner, 2026-12-02): the middle column is seen first, so it holds the two most used features, Puzzles
  above Guided Games. The Play card becomes Guided Games and opens the game against the Master (/play). Online play
  stays one click away under Play in the nav. The shared list (featureCards) is left as it is for the old chooser.
*/
const GUIDED: Partial<FeatureCard> = {
  title: 'Guided Games',
  description: 'Play a game against the Master. He tells you the reason for each of his moves, and hints at what to look for on yours.',
  href: '/play',
};
/* GAME REVIEW IN THE MIDDLE OF THE FIRST ROW (#1319, owner 2026-12-29, the co-founder's idea; Fable, Codex and Claude chose the
   same): Puzzles moves one place right, since the top of the page is a puzzle already; Explain a Position (3 presses in
   28 days) leaves the cards and stays in the menu and the footer. Judged after 28 days: under 8 people pressing it, or
   a third fewer reaching a puzzle from here, and the two change places. */
const REVIEW: FeatureCard = {
  icon: FileSearch,
  title: 'Game Review',
  description: 'Review your Chess.com or Lichess game. See each mistake and the better move, explained in plain English.',
  cta: 'Review a game',
  href: '/game-review',
  gradient: 'from-feature-explain/20 to-feature-explain/5',
  iconColor: 'text-feature-explain',
};
const ORDER = ['/openings', '/game-review', '/puzzles', '/champion-challenge', '/play', '/champions/list'];
/* PHONES, ONE CARD PER ROW, IN THEIR OWN ORDER (owner, 2026-12-02): Game Review (2026-12-29), Guided Games,
   Puzzles, Opening Trainer, Champion Games, Champion Challenge. Set by CSS `order` from --phone-order (index.css), so the built page
   is already in this order on a phone and nothing moves on load; desktop keeps ORDER. */
const PHONE_ORDER = ['/game-review', '/play', '/puzzles', '/openings', '/champions/list', '/champion-challenge'];
const HOME_CARDS: FeatureCard[] = ORDER.map((href) => {
  if (href === '/game-review') return REVIEW;
  if (href === '/play') return { ...featureCards.find((c) => c.href === '/play-online')!, ...GUIDED } as FeatureCard;
  return featureCards.find((c) => c.href === href)!;
});

export function HomeCards({ className = '' }: { className?: string }) {
  /*
    BOTH LINES ON EVERY CARD (owner, 2026-12-02). The free amount, then what Premium adds in gold. A member sees only
    their own plan; the pre-paint member mark hides the free lines before the account answers (index.css).
  */
  const member = useIsMember();

  return (
    <section className={className} aria-label="What you can do here">
      <div className="home-cards-grid grid gap-3 md:gap-4 md:grid-cols-2 lg:grid-cols-3">
        {HOME_CARDS.map((f, index) => {
          // Puzzles gets its own outline piece: the shared filled head looked out of place beside the others.
          const Icon = f.href === '/puzzles' ? PuzzlePieceIcon : f.icon;
          const lines = LINES[f.href];
          const adds = lines && lines.premium !== lines.free;
          // The card is one link: its name is the title, its description the rest (2026-12-08). Without these a screen
          // reader read the title, the description and the plan lines as the link's name, up to 210 characters.
          const id = `home-card-${f.href.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`;
          return (
            <Link
              key={f.href}
              to={f.href}
              // The position the visitor saw: on a phone the cards are in PHONE_ORDER.
              onClick={(e) => logGA4Event({ name: 'home_choice_click', params: { to: f.href, position: getComputedStyle(e.currentTarget).order !== '0' ? PHONE_ORDER.indexOf(f.href) : index } })}
              style={{ ['--phone-order' as string]: PHONE_ORDER.indexOf(f.href) + 1 }}
              aria-labelledby={`${id}-title`}
              aria-describedby={`${id}-desc`}
              className="home-card v2-card-glass group hover:-translate-y-0.5 active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon className="home-card-icon v2-gold-icon text-link" aria-hidden="true" {...({ strokeWidth: 1.5 } as object)} />
              <h2 id={`${id}-title`} className="font-playfair font-semibold text-[20px] md:text-[21px] leading-tight">{f.title}</h2>
              <p id={`${id}-desc`} className="home-card-desc text-[13px] text-muted-foreground leading-snug">{f.description}</p>
              {lines && (
                <div className="home-card-plan">
                  {!(member && adds) && <p data-plan-free={adds ? '' : undefined}>{lines.free}</p>}
                  {adds && (
                    <p className="pm">
                      <Crown className="w-3.5 h-3.5 inline -mt-0.5 mr-1" aria-hidden />
                      {member ? lines.premium : `Premium: ${lines.premium}`}
                    </p>
                  )}
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
