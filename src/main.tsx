import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import { PRERENDER_HYDRATE, shouldHydrate } from "@/app/hydrateCheck.js";
import { resolvePrerendered } from "@/app/prerenderRoutes";
import { fixRenderClock } from "@/app/buildClock";
import "./index.css";
import { installTranslationGuard } from "@/app/translationGuard";
import { captureInviteFromLocation, INVITE_EVENT } from "@/features/premium/invitation";
import { captureSetPasswordToken } from "@/features/premium/setPasswordToken";
import { captureIncomingGame } from "@/features/game-review/incomingGame";

// Chrome's translation must not crash the page (#652): before React mounts. See src/app/translationGuard.ts.
installTranslationGuard();

// A Premium invitation link (`/premium#invite=<token>`, grants plan D6): stored and removed from the address bar
// before the first render and before analytics starts (App's first effect), so no page_view or tag sees the token.
captureInviteFromLocation();
// The set-password link after a purchase without an account (`/set-password#token=`, #521 Phase F): the same.
captureSetPasswordToken();
// A game handed to the review by a link (`/game-review/game#pgn=`, #901, the browser extension): the same, so the
// PGN never reaches a page_view. The extension opens a new tab; a link pasted into an open tab is caught below.
captureIncomingGame();
// The same link opened in a tab already showing the site changes only the fragment, without a reload (Codex): caught
// here too, and the banner told to read it. `popstate` comes before `hashchange` on such a navigation and is what GA4's
// history tracking listens to; registered here, before analytics loads, ours runs first.
const onNavigate = () => {
  if (captureInviteFromLocation()) window.dispatchEvent(new Event(INVITE_EVENT));
  /* A handed game in a tab already open (#901): kept and the fragment removed, then the page loads it afresh. */
  if (captureIncomingGame()) window.location.reload();
};
window.addEventListener('popstate', onNavigate);
window.addEventListener('hashchange', onNavigate);

// Visual redesign experiment (DEV only): `/dev/home-v2` can keep design v2 on for
// every page, so the Workspace pages can be judged in it too. Production never sets it.
if (import.meta.env.DEV) {
  try {
    if (localStorage.getItem('cpb.designPreview') === 'v2') document.documentElement.setAttribute('data-design', 'v2');
  } catch { /* storage blocked: preview stays off */ }
}

/*
  TAKE OVER A BUILT PAGE, OR BUILD IT FROM SCRATCH (prerender plan A10, 2026-11-19).

  A page built at deploy time (`#root[data-prerendered]`) is hydrated in place when this visitor's first render is the
  same as the build's (hydrateCheck.js, which the page's <head> has already run): its code is loaded first, so nothing
  suspends during hydration. Otherwise, and on every page without a built body, React renders from scratch exactly as
  before; the head script has already hidden a built body before the first paint, and the marker is removed so React's
  own content shows.

  Timing (A2): `app-render-start` or `hydrate-start` here, their end at the app's first effect (App.tsx).
*/
const container = document.getElementById("root")!;
const builtRoute = container.dataset.prerendered;

function safeStorage(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}

/** For the telemetry (A14): which built page this was, and how it was rendered; App sends it once analytics loads. */
function notePrerender(mode: 'hydrate' | 'create') {
  if (builtRoute !== undefined) (window as unknown as { __prerender?: object }).__prerender = { route: builtRoute, mode };
}

function renderFromScratch() {
  notePrerender('create');
  if (builtRoute !== undefined) {
    // Empty first, then un-hide: React's first commit is not immediate, and un-hiding the built body before it lands
    // showed it for a moment and then took it away (seen on staging, A16). Empty, the page is as it always was.
    container.replaceChildren();
    container.removeAttribute('data-prerendered');
  }
  performance.mark('app-render-start');
  createRoot(container).render(<App />);
}

if (builtRoute !== undefined && PRERENDER_HYDRATE && shouldHydrate(location.search, builtRoute, safeStorage(), location.hash)) {
  void resolvePrerendered(location.pathname).then((ready) => {
    if (!ready) { renderFromScratch(); return; }
    notePrerender('hydrate');
    // E1: the first render reads the build's time, as the build did; the page's boundary releases it (PageRegion.tsx).
    fixRenderClock(container.dataset.builtAt ?? null);
    performance.mark('hydrate-start');
    hydrateRoot(container, <App />, {
      // A mismatch React recovered from by rendering part of the page again: counted for the telemetry (A14).
      onRecoverableError(error) {
        (window as unknown as { __prerenderRecoverable?: number }).__prerenderRecoverable =
          ((window as unknown as { __prerenderRecoverable?: number }).__prerenderRecoverable ?? 0) + 1;
        // In production too: React's code (418 a mismatch, 423 the page redrawn, 421 an update before hydration ended)
        // is what tells a built page's problem apart, and a warning costs nothing.
        console.warn('[prerender] recoverable hydration error', String((error as Error)?.message ?? error).slice(0, 200));
      },
    });
  });
} else {
  renderFromScratch();
}

// Register service worker for return-visitor caching (deferred, non-blocking)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Silent fail — SW is an enhancement, not a requirement
    });
  });
}
