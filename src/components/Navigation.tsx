import { Link, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { NavLabel } from '@/components/nav/NavLabel';
import { Button } from '@/components/ui/button';
import { NavThemeButton, MenuThemeChoice } from '@/components/ThemeToggle';
import { Home, Users, ChevronLeft, Radio, Swords, Newspaper, BarChart3, Menu, X, Crown, BookOpen, MessageSquare } from 'lucide-react';
import { contactHref } from '@/components/support/ReportProblemLink';
import { logGA4Event } from '@/services/analytics';
import { reportNavClick } from '@/components/nav/navClick';
import { MdPsychology } from 'react-icons/md';
import { MATCH_LAST_DAY, MATCH_PATH, calendarState, gamePath, genevaDate } from '@/features/world-championship/match';
import { startTransition, Suspense, useState, useEffect, useRef, type CSSProperties } from 'react';
import { preloadWithEveryBuiltPage, prerenderable } from '@/app/prerenderRoutes';
import { PlayMenu, PlayMenuGroup, isPlayPath } from '@/components/nav/PlayMenu';
import { PuzzlesMenu, PuzzlesMenuGroup, isPuzzlesPath } from '@/components/nav/PuzzlesMenu';

// Lazy-load auth (perf: defers 125KB aws-amplify vendor chunk from initial load)
// Loaded with the page's code before a built page is taken over (prerender plan A16; see prerenderRoutes.tsx).
const UserDropdown = preloadWithEveryBuiltPage(prerenderable(() => import('@/features/auth/components/UserDropdown').then(m => ({ default: m.UserDropdown }))));

/*
  THE SHELL TAKES NO PROPS, BECAUSE A PROP IS A WAY FOR A PAGE TO CHANGE IT
  (#55, owner 2026-08-23: *"it needs to be a fixed component that doesn't
  change"*).

  It used to take `playerName` for the champion breadcrumb and `activePath` for
  which item to mark. Both are facts about the URL, and the router already
  answers questions about the URL - so they are read from it here with `useMatch`
  rather than passed in. There is also nobody left to pass them: the bar is
  mounted once, in `SiteShell`, as the parent of every page.
*/
/**
 * `hidden` is focus mode (C1a): the shell keeps the nav MOUNTED and collapses
 * it to a zero row, rather than unmounting it. `inert` takes it out of the tab
 * order, the pointer AND the accessibility tree, and `[data-chrome-hidden]`
 * (index.css) takes its height and border to zero.
 *
 * `inert` ALONE, never with `aria-hidden`, though the spec names both: Chrome
 * refuses `aria-hidden` on an element whose descendant holds focus, which is
 * the lesson recorded in `PuzzleLiveCard.tsx` (2026-08-13). The string form is
 * React 18's, which does not know the attribute.
 */
export const Navigation = ({ hidden = false }: { hidden?: boolean }) => {
  /*
    THE AIR IS IN CSS (#55). It used to be computed here - `14 * (1 + 0.5 *
    log2(vh / 467))` - and written into an inline style from a passive effect, so
    the bar rendered short and grew a moment later. App pages measure their
    available height in a LAYOUT effect, which runs first, so they measured a bar
    that was still going to change and pinned their columns 6px too tall.

    `--nav-air` is now four chords between the approved anchor heights, in
    `index.css`. The row's geometry is final during the browser's first layout,
    which is what the app pages need and what this component was quietly
    preventing.
  */
  const rowRef = useRef<HTMLDivElement>(null);

  /*
    THE MENU TYPE IS DECLARED IN CSS, NOT FITTED HERE (#55, #67).

    A `useLayoutEffect` used to walk the type up until the rendered row stopped
    it, then write `--nav-type` back. It was removed, with its `ResizeObserver`
    and its resize listeners, because the measurement itself was the defect:

      - it wrote AFTER first paint, so the correction was visible. That is the
        flicker this issue was filed for.
      - its answer depended on what the row contained, so `/analysis` settled at
        18.5px where every other route got 19px, and a signed-in row got less
        again. The bar changed shape by route and by auth state.

    `--nav-type` is now a `clamp()` on viewport width in `index.css`, evaluated
    before paint and identical on every route. See that file for the poles and
    why each was chosen.
  */



  const location = useLocation();

  /*
    THE MARKED ITEM COMES FROM THE ROUTER, not from the page and not from a
    regex over the pathname: `useMatch` is the router's own matching, so it stays
    correct if a route's shape ever changes. The one exception is the layout skeleton, which
    lives at `/dev/puzzles-layout` while it is being built and IS the puzzles
    page, so `startsWith('/puzzles')` is false and nothing would light.
  */
  const devSkeleton = useMatch('/dev/puzzles-layout/*');
  const activePath = devSkeleton ? '/puzzles' : location.pathname;
  const navigate = useNavigate();
  const [isEventLive, setIsEventLive] = useState(false);
  const [isTournamentDay, setIsTournamentDay] = useState(false);
  const [liveTarget, setLiveTarget] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /*
   * The Live link follows the 2026 World Championship (features/world-championship/
   * match.ts, the one copy of its schedule; this file kept a second copy of the
   * Candidates schedule until 2026-11-11). From now until the closing day it leads
   * to the match: today's game page while one is on, the hub otherwise, so every
   * page links to the hub while it is being indexed. After the match, /live-events.
   */
  const checkTournamentStatus = () => {
    const now = new Date();
    const { duringMatch, todaysGame, liveNow } = calendarState(now);
    const beforeOrDuring = genevaDate(now) <= MATCH_LAST_DAY;
    // A transition: never urgent, and held while React is still taking over a built page (prerender plan A16).
    startTransition(() => {
      setIsEventLive(liveNow);
      setIsTournamentDay(duringMatch);
      setLiveTarget(
        todaysGame ? gamePath(todaysGame.game) : beforeOrDuring ? MATCH_PATH : null,
      );
    });
  };

  useEffect(() => {
    checkTournamentStatus();
    const interval = setInterval(checkTournamentStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Champion Challenge went live 2026-07-26: corpus v2 (997 positions) and
  // migration 013 are on the production host and the API is serving.
  const CHAMPION_CHALLENGE_LIVE = true;

  // Challenge leads and Live trails: Live is only interesting on tournament
  // days, so the first slot was being spent on a link that is usually inert,
  // while the Challenge sat last. Live keeps its live/tournament-day dot, which
  // is what draws the eye back to it when there is actually something on.
  const navLinks = [
    // Owner, 2026-11-13 (the opening trainer's release, plan F2): Openings leads and Explain leaves the nav, which
    // keeps eight items (an eighth item more needed ~960px, measured; the row starts at 840). Explain stays on the
    // homepage cards and in the footer.
    { to: '/openings', icon: BookOpen, label: 'Openings' },
    // Puzzles carries a list too, like Play: the puzzles we pick and My Games (components/nav/PuzzlesMenu.tsx).
    { to: '/puzzles', icon: MdPsychology, label: 'Puzzles', isPuzzles: true },
    // #308: Play goes to the Master (/play) and carries the list of ways to play (components/nav/PlayMenu.tsx).
    { to: '/play', icon: Swords, label: 'Play', isPlay: true },
    { to: liveTarget ?? '/live-events', icon: Radio, label: 'Live', isLive: isEventLive, isTournamentDay },
    ...(CHAMPION_CHALLENGE_LIVE
      ? [{ to: '/champion-challenge', icon: Crown, label: 'Challenge' }]
      : []),
    { to: '/champions', icon: Users, label: 'Champions' },
    { to: '/analysis', icon: BarChart3, label: 'Analysis' },
    { to: '/news', icon: Newspaper, label: 'News' },
  ];

  /*
   * True only *below* /champions — on a champion's games or best-games page,
   * never on the index.
   *
   * The breadcrumb links to /champions, so on the index route it was a link to
   * the page already open: visible, clickable, and inert (UI issues log #3).
   * The mobile title keys off the same value, since it is hidden precisely to
   * make room for this breadcrumb; one boolean keeps the two from drifting.
   *
   * Anchored rather than `.includes('/champions')`, which would also match any
   * future route that merely contains the segment.
   */
  const inChampionSubPage = /^\/champions\/.+/.test(location.pathname);

  return (
    <nav
      onClick={(e) => reportNavClick(e.nativeEvent, location.pathname)}
      className="bg-background/80 backdrop-blur-xl border-b border-border/50 sticky top-0 z-50"
      data-chrome-hidden={hidden || undefined}
      {...(hidden ? { inert: '' as unknown as boolean } : {})}
    >
      {/*
        THE SHELL READS NOTHING A PAGE PUBLISHES (#55, 2026-08-23).

        This was `max-w-[var(--content-w,80rem)]` with `--content-pad` insets, so
        a page could hand the bar its own width. Exactly one did - /puzzles - and
        the bar rendered 1493px wide there against 1216px on every other route,
        starting 138.5px further left. That is the shape change this issue was
        filed for, and no amount of tuning the fallbacks fixes it: a shell that
        any page can set is a shell that differs by page.

        Fixed at `max-w-7xl` with the site's own insets. A page that wants a
        different content width changes its own body, never this.
      */}
      <div data-nav-container className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/*
          THE HEADER SCALES WITH THE SCREEN (owner, 2026-08-15: *"the size of it
          needs to be adapted to the resolution, can't be as big as on bigger
          resolutions, the height needs to be adapted so the space it leaves
          available bellow is reasonably and proportionate"*).

          It was a flat 64px, so on a 467px viewport the site's chrome took a
          seventh of the screen before the page said anything. `clamp` rather
          than a breakpoint, so there is no width at which the row jumps.
        */}
        <div ref={rowRef} data-nav-row className="flex items-center justify-between relative">
          {/* THE NAME IN THE MIDDLE OF THE PHONE'S BAR, AND IT IS THE WAY HOME (owner, 2026-11-25, from a mockup:
              hamburger left, name centred, account right, no home icon on a phone). Everywhere the hamburger is,
              champion pages included. Centred on the bar, not between its neighbours (index.css,
              `[data-nav-center-title]`, which also sizes it). */}
          <Link to="/" data-nav-center-title translate="no" className="navrow:hidden font-playfair font-bold whitespace-nowrap text-foreground hover:text-link transition-colors">
            Chess <span data-wordmark-accent>Playbook</span>
          </Link>

          {/* THE HAMBURGER ON THE LEFT (owner, 2026-11-25), so the account stands alone on the right. First in the DOM, not moved by CSS `order`, so Tab reaches it first too. `-ml-2.5` puts the icon
              on the page's edge rather than its padding. */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="navrow:hidden p-2.5 -ml-2.5 mr-1 shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          {/* Left side - Logo/Home + Breadcrumbs.
              `min-w-0` lets this group absorb the squeeze, so a long breadcrumb
              truncates instead of forcing the row to overflow. */}
          <div className="flex items-center gap-4 min-w-0">
            {/* Desktop only: on a phone the centred name above is the way home. */}
            <Link to="/" aria-label="Chess Playbook" className="hidden navrow:flex items-center gap-2 shrink-0 text-foreground hover:text-link transition-colors">
              {/* A HOME ICON, LIKE EVERY OTHER MENU ITEM (owner, #330, 2026-11-18: option B of three). It
                  replaces the queen logo rather than joining it: beside the queen it cost ~2px of every gap and
                  at 840px wide (1.3px gaps) the items overlapped by 4.5px; in its place the row gains ~1px a gap.
                  The queen stays the browser-tab and home-screen icon (index.html). Sized like the menu's icons
                  (index.css, `[data-nav-home]`); the link's own label names it, the icon is decoration. */}
              <Home data-nav-home aria-hidden="true" className="shrink-0" />
              {/* Hidden in the 1024–1279 band only. That is where the desktop
                  nav (7 items + dropdown) is revealed but the row is still
                  narrow, and the wordmark was the thing pushing it over — it
                  wrapped to two lines and, on champion sub-pages, overflowed.
                  Below 1024 the hamburger leaves plenty of room, and from 1280
                  the full row fits, so the wordmark shows in both. */}
              <span data-nav-wordmark translate="no" className="font-playfair font-bold text-lg whitespace-nowrap hidden md:inline">
                Chess <span data-wordmark-accent>Playbook</span>
              </span>
            </Link>

            {/*
              THE BACK LINK SHOWS ONLY WITHOUT THE FULL MENU (owner, 2026-10-10, D35).

              With the full menu, its own "Champions" item is on screen, marked as the
              current section and linking to the same place, so "‹ Champions" said it
              twice and cost the row its room: at 808-904px wide it was squeezed out of
              its group and printed over "Explain" and "Challenge" (live), and up to
              ~1100px every gap in the row shrank to fit it. Below `navrow` the menu
              is behind the hamburger, and there the back link is the way back.

              The "<player>'s Games" crumb went with it: it showed only from `xl`,
              where the full menu always shows.

              JUST THE ARROW ON A PHONE (2026-11-25): with the name centred in the bar the word does not fit beside
              it below ~640px, so the arrow alone is the link there, named for screen readers; the word comes back
              from `sm`.
            */}
            {inChampionSubPage && (
              <Link
                to="/champions"
                aria-label="Back to Champions"
                className="flex items-center gap-2 text-sm shrink-0 whitespace-nowrap navrow:hidden p-1.5 -ml-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronLeft className="h-5 w-5 shrink-0" />
                <span className="hidden sm:inline">Champions</span>
              </Link>
            )}
          </div>

          {/* Desktop navigation.
              Gated at `lg`, not `md`: with the Champion Challenge link the row
              is 7 items plus the user dropdown, which measures ~893px. At the
              old `md` (768px) breakpoint that overflowed the viewport and made
              the whole page scroll sideways. */}
          {/*
            SHOWN WHEREVER THE THREE-COLUMN LAYOUT IS (owner, 2026-08-15: *"in
            the landscape layout the menu should not be mobile like, should be
            desktop like, the size of the fonts need to be adapted so the menu
            fits"*). `cols` is that layout's own media query - landscape and wide
            enough - so the two can never disagree about which page shape is on
            screen. The type shrinks with the row; see `index.css`.
          */}
          <div data-nav-desktop className="hidden navrow:flex items-center gap-1 shrink-0">
            {navLinks.map((link) => {
              if (link.isPlay) return <PlayMenu key={link.to} isActive={isPlayPath(activePath)} />;
              if (link.isPuzzles) return <PuzzlesMenu key={link.to} isActive={isPuzzlesPath(activePath)} />;
              const isActive = (activePath ?? location.pathname).startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={isActive ? (e) => { e.preventDefault(); navigate(link.to, { state: { t: Date.now(), reset: true } }); } : undefined}
                >
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    data-active={isActive ? 'true' : undefined}
                    className={`gap-2 relative ${
                      !isActive && link.isTournamentDay
                        ? link.isLive
                          ? 'text-live hover:bg-live/10'
                          : 'text-event-day hover:bg-event-day/10'
                        : ''
                    }`}
                  >
                    <link.icon className={`h-4 w-4 ${link.label === 'Puzzles' ? 'scale-[1.4]' : ''} ${link.isLive ? 'animate-pulse' : ''}`} />
                    <NavLabel text={link.label} />
                    {link.isLive && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-live rounded-full animate-pulse" />
                    )}
                    {link.isTournamentDay && !link.isLive && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-event-day rounded-full" />
                    )}
                  </Button>
                </Link>
              );
            })}
            {/* The site theme (F3): a direct child, so the row's rules size it.
                It is why the row starts at 840 rather than 800: with it, the
                gaps at 800 were 0px. */}
            <NavThemeButton />
            <div className="nav-account-slot">
              <Suspense fallback={<div className="w-16 h-8" />}>
                <UserDropdown />
              </Suspense>
            </div>
          </div>

          {/*
            THE ACCOUNT ALONE ON THE RIGHT OF THE PHONE'S BAR (owner, 2026-11-25: inside the hamburger panel "is not
            OK"; then the hamburger moved to the left). `ml-auto` pins it to the right edge. Its menu opens down from
            the bar like the desktop one, and Sign in sits here for a guest, the same slot.
          */}
          <div data-nav-account-mobile className="nav-account-mobile navrow:hidden ml-auto pl-2 shrink-0 flex items-center whitespace-nowrap">
            <Suspense fallback={<div className="w-8 h-8" />}>
              <UserDropdown />
            </Suspense>
          </div>

        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          /* AT MOST THE SCREEN UNDER THE BAR, SCROLLING INSIDE (#467 A3). The nav is sticky, so a taller panel ran past
             the screen's bottom with nothing to scroll: on a 360x640 phone the account menu's Sign out sat at y=1055. */
          <div
            className="navrow:hidden py-4 border-t border-border/50 animate-fade-in overflow-y-auto overscroll-contain"
            style={{ animationDuration: '0.2s', maxHeight: 'calc(100dvh - var(--nav-block, 3.5rem))' }}
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                if (link.isPlay) {
                  return <PlayMenuGroup key={link.to} isActive={isPlayPath(activePath)} onNavigate={() => setMobileMenuOpen(false)} />;
                }
                if (link.isPuzzles) {
                  return <PuzzlesMenuGroup key={link.to} isActive={isPuzzlesPath(activePath)} onNavigate={() => setMobileMenuOpen(false)} />;
                }
                const isActive = (activePath ?? location.pathname).startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive ? 'bg-primary/10 text-link'
                      : link.isTournamentDay
                        ? link.isLive
                          ? 'text-live hover:bg-live/10'
                          : 'text-event-day hover:bg-event-day/10'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                    onClick={isActive ? (e) => { e.preventDefault(); navigate(link.to, { state: { t: Date.now(), reset: true } }); setMobileMenuOpen(false); } : () => setMobileMenuOpen(false)}
                  >
                    <link.icon className={`h-5 w-5 ${link.label === 'Puzzles' ? 'scale-[1.4]' : ''} ${link.isLive ? 'animate-pulse' : ''}`} />
                    <NavLabel text={link.label} className="font-medium" />
                    {link.isLive && (
                      <span className="w-2 h-2 bg-live rounded-full animate-pulse ml-auto" />
                    )}
                    {link.isTournamentDay && !link.isLive && (
                      <span className="w-2 h-2 bg-event-day rounded-full ml-auto" />
                    )}
                  </Link>
                );
              })}
              {/* #44: the phone menu has room the desktop row does not. */}
              <Link
                to={contactHref('mobile_menu', undefined, null)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-muted-foreground hover:text-foreground hover:bg-muted/50"
                onClick={() => { logGA4Event({ name: 'support_entry_clicked', params: { surface: 'mobile_menu' } }); setMobileMenuOpen(false); }}
              >
                <MessageSquare className="h-5 w-5" />
                <span className="font-medium">Contact</span>
              </Link>
              <div className="border-t border-border/50 mt-1 pt-2">
                <MenuThemeChoice />
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
