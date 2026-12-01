import { useEffect, type ReactNode } from "react";
import type { QueryClient } from "@tanstack/react-query";
import { Providers } from "@/app/providers";
import { AppRoutes } from "@/app/routes";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { usePresenceHeartbeat } from "@/hooks/usePresenceHeartbeat";
import { captureFirstTouch, flushFunnelMemory, hasInteracted, onFirstInteraction, recordVisit } from "@/services/funnel";
import { startConsent, subscribeConsent } from "@/services/consent";
import { isPrerendering, onPrerenderActivated } from "@/services/prerender";
import { ThemeRouteSync } from '@/design/theme/ThemeProvider';

/**
 * THE APP BELOW ITS ROUTER (prerender plan A3, 2026-11-19). The browser renders it inside `BrowserRouter` (App.tsx);
 * the build renders the same tree inside a static router at a page's URL (src/entry-prerender.tsx), with its own
 * QueryClient and a Helmet context it discards. One tree, so the built HTML and the browser's first render come from the
 * same components.
 */
export function AppTree({ router, queryClient, helmetContext, initialPath }: {
  /** Wraps the routed content in a router: `BrowserRouter` in the browser, a static router at build. */
  router: (content: ReactNode) => ReactNode;
  queryClient?: QueryClient;
  helmetContext?: object;
  /** The page's path at build (the theme's page rules); the browser reads its own. */
  initialPath?: string;
}) {
  return (
    <ErrorBoundary>
      <Providers queryClient={queryClient} helmetContext={helmetContext} initialPath={initialPath}>
        {router(
          <>
            <PresenceHeartbeat />
            <FunnelVisit />
            {/* The theme follows the page too: the v2 homepage is always dark (redesign plan C3). */}
            <ThemeRouteSync />
            <AppRoutes />
          </>,
        )}
      </Providers>
    </ErrorBoundary>
  );
}

function PresenceHeartbeat() {
  usePresenceHeartbeat();
  return null;
}

/**
 * The funnel's first touch and daily visit (#46). The first touch is read from the page
 * the browser loaded, so it runs once, before any navigation; a prerendered page waits
 * until someone actually sees it. A tab left open past midnight records the new day
 * when it is looked at again.
 */
function FunnelVisit() {
  useEffect(() => {
    // The visit itself waits for the page's first real input (see onFirstInteraction).
    let stopWaiting: (() => void) | undefined;
    const start = () => { captureFirstTouch(); stopWaiting = onFirstInteraction(() => void recordVisit()); };
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !isPrerendering() && hasInteracted()) void recordVisit();
    };
    document.addEventListener('visibilitychange', onVisible);
    let stop: (() => void) | undefined;
    if (isPrerendering()) stop = onPrerenderActivated(start);
    else start();
    // #564: the funnel keeps its keys in memory until Measurement is allowed, then writes them.
    void startConsent().then(flushFunnelMemory);
    const stopConsent = subscribeConsent(flushFunnelMemory);
    return () => { document.removeEventListener('visibilitychange', onVisible); stop?.(); stopWaiting?.(); stopConsent(); };
  }, []);
  return null;
}
