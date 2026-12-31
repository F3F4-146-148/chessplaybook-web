import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";
import { SiteShell } from "@/app/SiteShell";
import { DocumentLayout } from "@/app/DocumentLayout";
import { FocusedLayout } from "@/app/FocusedLayout";
import { WorkspaceKindLayout } from "@/app/WorkspaceKindLayout";
// `lazyRetry` (a chunk that fails on a flaky connection retries) and the prerendered pages, defined once with their
// loaders (prerender plan A5): see prerenderRoutes.tsx.
import {
  lazyRetry, Terms, Privacy, RefundPolicy, OpeningTrainer, PuzzleTrainer, PlayComputer,
  ChampionsList, ChampionGames, ChampionBestGames, FischerChampionPage, CarlsenChampionPage, SindarovChampionPage, ChampionStories,
  ChampionsRapid, ChampionsBlitz,
  // Phase E: the articles, hubs and fixed-text pages.
  News, CandidatesArticle2026, CandidatesArticleWomen2026, CandidatesRound1Recap2026, CandidatesRound3Recap2026,
  CandidatesConclusion2026, SindarovGukeshHeadToHead, WorldRapidBlitz2026Preview, WorldChampionship2026Conclusion, VaishaliJuWenjunTitleMatch, WorldChampionship2026Announced,
  Candidates2026Hub, LiveEventsHub, WorldCup2025Hub, WorldChampionship2026Hub, WorldChampionshipCycle, Contact, Credits,
  WorldChampionship2026Recap, WorldRapidBlitz2026Hub, WorldRapidBlitz2026Day, TataSteelHistory, TataSteelHub, EventPage,
  // Phase F: the homepage, Premium and Explain.
  Home, Premium, Explain,
  // #761: the free game review landing page.
  GameReview, Guides, GuideReviewChessCom, GuideGoodAccuracy, GuideBlunderMistake,
} from "@/app/prerenderRoutes";

// Critical pages: eagerly loaded (above-the-fold, high traffic)
// The homepage is still in the main bundle, through the registry (prerender plan Phase F): `Home` above.
// The champion pages are built at deploy time since the prerender plan's Phase D: defined in prerenderRoutes.tsx.
import NotFound from "@/pages/NotFound";



// Lazy-loaded pages (with automatic retry on chunk load failure)
const Reminders = lazy(() => lazyRetry(() => import("@/pages/Reminders")));
const CoursesAndBooks = lazy(() => lazyRetry(() => import("@/pages/CoursesAndBooks")));
const SetPassword = lazy(() => lazyRetry(() => import("@/pages/SetPassword")));
/* #467: the account's Premium, managed, and the plans for a free account. Personal: noindex, not built. */
const Membership = lazy(() => lazyRetry(() => import("@/pages/Membership")));
const PlayOnline = lazy(() => lazyRetry(() => import("@/features/online/pages/PlayOnline")));
const PuzzleProgress = lazy(() => lazyRetry(() => import("@/features/puzzles/pages/PuzzleProgress")));
const PuzzlePlan = lazy(() => lazyRetry(() => import("@/features/puzzles/pages/PuzzlePlan")));
const PuzzlesFromGames = lazy(() => lazyRetry(() => import("@/features/game-puzzles/pages/PuzzlesFromGames")));
const Analysis = lazy(() => lazyRetry(() => import("@/pages/Analysis")));
const GameReviewBoard = lazy(() => lazyRetry(() => import("@/features/game-review/GameReviewBoard")));
const ChampionChallenge = lazy(() => lazyRetry(() => import("@/features/champion-challenge/pages/ChampionChallenge")));
const ChallengeSessionPage = lazy(() => lazyRetry(() => import("@/features/champion-challenge/pages/ChallengeSessionPage")));

// Dev-only design prototype. Both the lazy() and its dynamic import() live
// inside an `import.meta.env.DEV` branch that Vite statically resolves to
// `false` in production, so Rollup tree-shakes the import entirely, the
// gallery never enters the production bundle.
const ExplainerCardGallery = import.meta.env.DEV
  ? lazy(() => import("@/components/game-analysis/design-prototype/ExplainerCardGallery"))
  : null;
// Layout redesign C2: the Workspace primitive on a fixture, same dev-only treatment.
const WorkspaceFixture = import.meta.env.DEV
  ? lazy(() => import("@/components/workspace/WorkspaceFixture"))
  : null;
// Layout redesign B2: both colour themes side by side, same dev-only treatment.
// #374 (plan A1): the Game report from fixtures.
const GameReportPreview = import.meta.env.DEV
  ? lazy(() => import("@/components/game-analysis/design-prototype/GameReportPreview"))
  : null;
const ThemePreview = import.meta.env.DEV
  ? lazy(() => import("@/design/preview/ThemePreview"))
  : null;
// Visual redesign experiment: the homepage in design v2, same dev-only treatment.
// Own-game puzzles plan A1: the generator's speed on this device, same dev-only treatment.
const GamePuzzlesBench = import.meta.env.DEV
  ? lazy(() => import("@/features/game-puzzles/dev/GamePuzzlesBench"))
  : null;
// #654 analysis v2: a chapter of his life and a famous game told move by move, dev-only until the owner approves the gate.
const HomeV2Preview = import.meta.env.DEV
  ? lazy(() => import("@/design/preview/v2/HomeV2Preview"))
  : null;
// Marketing videos plan A2: one frame of a video for a given time, rendered by scripts/video/render.mjs.
const VideoPage = import.meta.env.DEV
  ? lazy(() => import("@/features/marketing-video/VideoPage"))
  : null;
/*
  THE REBUILT PUZZLES PAGE, which `/puzzles` serves as of 2026-08-16.

  It began on 2026-08-15 as the trainer's geometry with empty cards - see the
  header of `TrainerLayoutSkeleton` for why that was built as the real layout
  rather than as a drawing - and it kept the name through every card being
  filled. Renaming it is a separate change from swapping the route, and doing
  both at once would make the swap unreviewable.

  `lazyRetry` like every other route: a chunk that fails to load on a flaky
  connection retries rather than leaving a blank page. Since the prerender
  plan's Phase B (2026-11-19) it is `PuzzleTrainer`, defined in
  prerenderRoutes.tsx, because its HTML is built at deploy time.
*/
/*
  AND IT KEEPS ITS DEV URL, which is not redundant. Every layout guard on this
  page - `verify-layout-frozen`, `verify-card-content-fits`,
  `verify-puzzles-viewports` - drives `/dev/puzzles-layout`, and pointing them at
  `/puzzles` would make them depend on the version flag: a rollback to `v2` would
  turn a layout guard into a guard of a different page, passing or failing for
  reasons that have nothing to do with what it measures.

  DEV-gated, so it is tree-shaken from the production build. Verified on the
  built artefact: `/dev/puzzles-layout` 404s there while `/puzzles` renders.
*/
// Opening trainer: at `/openings` since its release (plan F2, 2026-11-13); it was `/dev/openings`, dev-only.
// Built at deploy time since the prerender plan's Phase B: `OpeningTrainer` comes from prerenderRoutes.tsx.
const TrainerLayoutSkeleton = import.meta.env.DEV
  ? lazy(() => import("@/features/puzzles/components/TrainerLayoutSkeleton"))
  : null;
const LoginPage = lazy(() => lazyRetry(() => import("@/features/auth/pages/LoginPage")));
const SignupPage = lazy(() => lazyRetry(() => import("@/features/auth/pages/SignupPage")));
const VerifyEmailPage = lazy(() => lazyRetry(() => import("@/features/auth/pages/VerifyEmailPage")));
const ForgotPasswordPage = lazy(() => lazyRetry(() => import("@/features/auth/pages/ForgotPasswordPage")));
const ResetPasswordPage = lazy(() => lazyRetry(() => import("@/features/auth/pages/ResetPasswordPage")));
const AuthCallbackPage = lazy(() => lazyRetry(() => import("@/features/auth/pages/AuthCallbackPage")));
const ProfilePage = lazy(() => lazyRetry(() => import("@/features/auth/pages/ProfilePage")));
const GameHistory = lazy(() => lazyRetry(() => import("@/features/online/pages/GameHistory")));
const SharedGame = lazy(() => lazyRetry(() => import("@/pages/SharedGame")));
const PlayerProfile = lazy(() => lazyRetry(() => import("@/features/online/pages/PlayerProfile")));
const Leaderboard = lazy(() => lazyRetry(() => import("@/features/online/pages/Leaderboard")));

const ProtectedRoute = lazy(() => lazyRetry(() => import("@/features/auth/components/ProtectedRoute").then(m => ({ default: m.ProtectedRoute }))));


function LazyFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

/**
 * A SHARED PUZZLE (#903, owner 2026-12-13): `/puzzle/<id>` is the link the Share button sends, so a chat app shows the
 * challenge's own preview (the served page is shell-puzzle-x.html). It opens the puzzle on /puzzles (`#id=`, read once
 * at mount), `replace` so Back does not return to this address.
 */
function PuzzleLinkRedirect() {
  const { id = '' } = useParams();
  return <Navigate to={/^[A-Za-z0-9_]{1,32}$/.test(id) ? `/puzzles#id=${id}` : '/puzzles'} replace />;
}

/**
 * ONE PAGE FOR THE CHAMPIONS (2026-12-09): /champions (the old gallery) is part of /champions/list now. The CDN
 * answers 301 for a request; this covers a link followed inside the app. Query kept, `replace` so the old address is
 * not left in the back history.
 */
function ChampionsListRedirect() {
  const location = useLocation();
  return <Navigate to={`/champions/list${location.search}${location.hash}`} replace />;
}

/**
 * Champion slugs are lowercase ("gukesh"), and the API matches on the slug
 * exactly: a capitalised segment 404s and the page renders "Failed to load".
 *
 * That mattered because the sitemap advertised the capitalised form until
 * 2026-07-26, so Google holds 36 such URLs. Rather than let them decay as soft
 * 404s, this redirects them onto the canonical lowercase URL, which also
 * consolidates any signal they picked up instead of splitting it.
 *
 * `replace` so the broken URL does not sit in the user's back history.
 */
function ChampionSlugGuard({ children }: { children: React.ReactNode }) {
  const { name } = useParams();
  const location = useLocation();

  if (name && name !== name.toLowerCase()) {
    const canonical = location.pathname.replace(
      `/champions/${name}`,
      `/champions/${name.toLowerCase()}`,
    );
    return <Navigate to={canonical + location.search} replace />;
  }

  return <>{children}</>;
}

/*
  NO SUSPENSE BOUNDARY HERE. It lives inside `SiteShell`, around the outlet only
  - see the note there. A boundary at this level replaces the shell itself while
  a route's chunk loads, which is the one way the persistent nav could still be
  taken off screen.
*/
export function AppRoutes() {
  return (
    <Routes>
        {/*
          THE LAYOUT ROUTE (#55). Every page is a child of `SiteShell`, which
          renders the chrome once and an `<Outlet />` where the page goes. Before
          a different element on every route and nothing could guarantee it was
          the same. Adding a page here gets the shell; it cannot forget to, and
          it has no way to change it.
        */}
        <Route element={<SiteShell />}>
        {/*
          PAGE KINDS, DECLARED (#72, layout redesign A6). Each group stamps its
          kind on the page region as `data-kind`, and the kind decides the
          footer and, from C1, the scroll model: Document (read and left, with
          the footer), Focused (one short task, no footer), Workspace (a board
          locked to the viewport). It used to be decided by whether a page
          component happened to render the footer itself - 35 call sites across
          32 files did.

          (Written without the footer element's own literal on purpose:
          `pageKind.test` scans the source for it, and a mention in prose reads
          as an offender. The same false positive the 2026-08-07
          `potentialAction` comment produced.)

          EVERY GROUP NESTS INSIDE THE ONE `SiteShell`. Sibling shells would
          remount the chrome on every navigation between kinds and give back the
          new-nav-node defect #55 exists to prevent. `pageKind.test.tsx`
          requires every route to be inside exactly one group, so a new page
          cannot get a footer, or miss one, by accident.
        */}
        {/*
          WORKSPACE. A route joins it in the same commit its page moves onto the
          `Workspace` primitive, and not before. First member: the C2 fixture.
        */}
        <Route element={<WorkspaceKindLayout />}>
        {/* C2: the primitive's fixture, the first route to render `Workspace`. */}
        {import.meta.env.DEV && WorkspaceFixture && (
          <Route path="/dev/workspace" element={<WorkspaceFixture />} />
        )}
        {/*
          C5b: `/puzzles` on the Workspace. C6 deleted trainers v1 and v2 and the
          `?trainer=` / `VITE_PUZZLE_TRAINER_VERSION` switch between them, so a
          rollback is now a deploy of an older ref (decision log Q2).
        */}
        <Route path="/puzzles" element={<PuzzleTrainer />} />
        {/* D1: `/play` on the Workspace, the second page after `/puzzles`. */}
        <Route path="/play" element={<PlayComputer />} />
        {/* D2a: `/play-online`, the third. */}
        <Route path="/play-online" element={<PlayOnline />} />
        {/* D3b: `/analysis`, the fourth; its review mode since E6, on the shared
            game viewer page. */}
        <Route path="/analysis" element={<Analysis />} />
        {/* #761 D: the game review board, the landing `/game-review`'s own Workspace (owner, 2026-12-08). */}
        <Route path="/game-review/game" element={<GameReviewBoard />} />
        {/* D4b: Champion Challenge's session, the fifth. Its own route since #68,
            so the picker at `/champion-challenge` can be a Document. */}
        <Route path="/champion-challenge/:champion" element={<ChallengeSessionPage />} />
        {/* E4b-1: the champion game viewers, the sixth and seventh: the board, the
            moves and the game on the Workspace instead of the Lichess viewer. */}
        {/* #416: a game played on the site, opened from a shared link (noindex, its own app shell, shell-game-x.html). */}
        <Route path="/game/:id" element={<SharedGame />} />
        {/*
          `/dev/puzzles-layout` moves WITH `/puzzles`, as it always said it would:
          it is the same component, and the layout guards drive it as the
          trainer's stand-in. DEV-only.
        */}
        {import.meta.env.DEV && TrainerLayoutSkeleton && (
          <Route path="/dev/puzzles-layout" element={<TrainerLayoutSkeleton />} />
        )}
        {/* Opening trainer: the ninth Workspace page (plan D2, released at F2). */}
        <Route path="/openings" element={<OpeningTrainer />} />
        </Route>

        {/* FOCUSED: auth. One short task each, no footer, as before. */}
        <Route element={<FocusedLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        </Route>

        <Route element={<DocumentLayout />}>
        {/*
          The training record (TRAINING_SYSTEM C7). Deliberately NOT wrapped in
          ProtectedRoute: the attempt log is keyed on an anonymous UUID as well
          as a Cognito sub, and most traffic has no account.

          A DOCUMENT SINCE A6, and so it gains the footer. Neither this page nor
          the plan below has a board or a fitted height; they are read and
          scrolled like an article.
        */}
        <Route path="/puzzles/progress" element={<PuzzleProgress />} />
        {/*
          The training plan (plan-page work A3). Not wrapped in ProtectedRoute
          for the same reason as the record above: plan routes require an
          identity, which an anonymous UUID satisfies, and most traffic has no
          account.
        */}
        <Route path="/puzzles/plan" element={<PuzzlePlan />} />
        {/*
          Puzzles from the player's own games (#245, own-game puzzles C1). A form and a list,
          so a Document; not in ProtectedRoute, for the same reason as the plan: a guest's
          anonymous id is an identity, and most traffic has no account.
        */}
        <Route path="/puzzles/from-games" element={<PuzzlesFromGames />} />

        {/* Dev-only galleries, tree-shaken from production builds (guarded by
            import.meta.env.DEV; Vite drops the dead branch and the lazy import
            never enters the prod bundle). Scrolling sheets of cards, so
            Documents. */}
        {import.meta.env.DEV && ExplainerCardGallery && (
          <Route path="/dev/explainer-card" element={<ExplainerCardGallery />} />
        )}
        {import.meta.env.DEV && GameReportPreview && (
          <Route path="/dev/game-report" element={<GameReportPreview />} />
        )}
        {import.meta.env.DEV && ThemePreview && (
          <Route path="/dev/theme-preview" element={<ThemePreview />} />
        )}
        {import.meta.env.DEV && GamePuzzlesBench && (
          <Route path="/dev/game-puzzles" element={<GamePuzzlesBench />} />
        )}
        {import.meta.env.DEV && HomeV2Preview && (
          <Route path="/dev/home-v2" element={<HomeV2Preview />} />
        )}
        {import.meta.env.DEV && VideoPage && (
          <Route path="/dev/video" element={<VideoPage />} />
        )}

        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Champions & Games */}
        {/* One page for the champions since 2026-12-09: the old gallery address goes to the list (the CDN answers 301). */}
        <Route path="/champions" element={<ChampionsListRedirect />} />
        {/* #903: a shared puzzle. Its own served page carries the challenge's link preview (shell-puzzle-x.html,
            noindex); the app opens the puzzle on /puzzles. */}
        <Route path="/puzzle/:id" element={<PuzzleLinkRedirect />} />
        {/* A literal route, not /champions/:name: the other slugs and junk ones stay 404 (#654 B3). */}
        <Route path="/champions/fischer" element={<FischerChampionPage />} />
        <Route path="/champions/carlsen" element={<CarlsenChampionPage />} />
        <Route path="/champions/sindarov" element={<SindarovChampionPage />} />
        <Route path="/champions/list" element={<ChampionsList />} />
        <Route path="/champions/stories" element={<ChampionStories />} />
        <Route path="/champions/rapid" element={<ChampionsRapid />} />
        <Route path="/champions/blitz" element={<ChampionsBlitz />} />
        <Route path="/champions/:name/games" element={<ChampionSlugGuard><ChampionGames /></ChampionSlugGuard>} />
        <Route path="/champions/:name/best-games" element={<ChampionSlugGuard><ChampionBestGames /></ChampionSlugGuard>} />

        {/* ALWAYS ITS OWN PAGE (SEO audit 2026-11-30, owner): it used to redirect in the browser to the day's game page,
            which is noindex, so Google read a sitemapped URL as noindex on every game day. The live game is the hub's
            first link instead. */}
        <Route path="/live-events" element={<LiveEventsHub />} />
        <Route path="/world-cup-2025" element={<WorldCup2025Hub />} />
        {/* One page per collection (plan B, 2026-12-10): a tournament's rounds and games open over its hub
            (?game=, ?round=); /<hub>/<round or game> and /live-game/... are gone, so they answer 404. */}
        <Route path="/world-championship-2026" element={<WorldChampionship2026Hub />} />
        <Route path="/candidates-2026" element={<Candidates2026Hub />} />

        {/* News */}
        <Route path="/news" element={<News />} />
        <Route path="/news/candidates-2026" element={<CandidatesArticle2026 />} />
        <Route path="/news/candidates-2026-women" element={<CandidatesArticleWomen2026 />} />
        <Route path="/news/candidates-2026-round-1" element={<CandidatesRound1Recap2026 />} />
        <Route path="/news/candidates-2026-round-3" element={<CandidatesRound3Recap2026 />} />
        <Route path="/news/candidates-2026-conclusion" element={<CandidatesConclusion2026 />} />
        <Route path="/news/sindarov-gukesh-head-to-head" element={<SindarovGukeshHeadToHead />} />
        <Route path="/news/world-rapid-blitz-2026-preview" element={<WorldRapidBlitz2026Preview />} />
        <Route path="/news/world-championship-2026-conclusion" element={<WorldChampionship2026Conclusion />} />
        <Route path="/news/vaishali-ju-wenjun-title-match" element={<VaishaliJuWenjunTitleMatch />} />
        <Route path="/news/world-championship-2026-geneva" element={<WorldChampionship2026Announced />} />
        {/* A game recap per match game (owner, 2026-11-23); the slug picks the recap, an unknown one is the 404 page. */}
        <Route path="/news/world-championship-2026/:slug" element={<WorldChampionship2026Recap />} />
        {/* The World Rapid and Blitz 2026 (growth W3, owner 2026-12-14): one page per day, an unknown slug is the 404 page. */}
        <Route path="/news/world-rapid-blitz-2026/:slug" element={<WorldRapidBlitz2026Day />} />
        <Route path="/world-rapid-blitz-championship" element={<WorldRapidBlitz2026Hub />} />
        <Route path="/tata-steel-chess-tournament" element={<TataSteelHub />} />
        <Route path="/events/:slug" element={<EventPage />} />
        <Route path="/tata-steel-chess-tournament/history" element={<TataSteelHistory />} />

        {/* Legal & Info */}
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/premium" element={<Premium />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/reminders" element={<Reminders />} />
        {/* #721 step one: the Train menu's "Coming soon" item lands here (noindex). */}
        <Route path="/courses-and-books" element={<CoursesAndBooks />} />
        <Route path="/set-password" element={<SetPassword />} />
        <Route path="/membership" element={<Membership />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/world-championship-cycle" element={<WorldChampionshipCycle />} />

        {/* Accounts and rankings: read-and-leave pages, so they keep the footer */}
        <Route path="/game-history" element={<GameHistory />} />
        <Route path="/player/:username" element={<PlayerProfile />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/explain" element={<Explain />} />
        <Route path="/game-review" element={<GameReview />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/guides/review-chess-com-games-free" element={<GuideReviewChessCom />} />
        <Route path="/guides/what-is-a-good-accuracy-in-chess" element={<GuideGoodAccuracy />} />
        <Route path="/guides/blunder-mistake-inaccuracy" element={<GuideBlunderMistake />} />
        {/* The Champion Challenge picker: a Document since #68 (owner). It has no
            board; its sessions are `/champion-challenge/:champion`, Workspaces. */}
        <Route path="/champion-challenge" element={<ChampionChallenge />} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
        </Route>
        </Route>
      </Routes>
  );
}
