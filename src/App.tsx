import { useEffect, useRef } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppTree } from "@/app/AppTree";

// ---------------------------------------------------------------------------
// Analytics: deferred loading
// ---------------------------------------------------------------------------
// Page views have exactly two sources, and neither is manual:
//   - the entry page_view comes from gtag's own `config` (send_page_view, left
//     at its default true);
//   - SPA navigations come from GA4 Enhanced Measurement ("page changes based
//     on browser history events").
//
// Enhanced Measurement does NOT cover the initial load. Suppressing the config
// page_view therefore made every non-navigating visitor invisible — see the
// note in services/analytics.ts. Do not add a manual page_view call: that is
// what caused the duplicates this comment used to warn about.

const App = () => {
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    // Prerender plan A2/A10: the first render, or the hydration of a built page, ends here (main.tsx marks its start).
    performance.mark('app-first-effect');
    const hydrated = performance.getEntriesByName('hydrate-start', 'mark').length > 0;
    try {
      performance.measure(hydrated ? 'hydrate' : 'app-first-render', hydrated ? 'hydrate-start' : 'app-render-start', 'app-first-effect');
    } catch { /* no start mark */ }

    const load = () => {
      import('./services/analytics').then(m => {
        m.initializeAnalytics();
        // Prerender plan A14: how a page built at deploy time was rendered (main.tsx), and React's recovered mismatches.
        const w = window as unknown as { __prerender?: { route: string; mode: 'hydrate' | 'create' }; __prerenderRecoverable?: number };
        if (w.__prerender) {
          m.logGA4Event({ name: 'prerender_load', params: { ...w.__prerender, recoverable_errors: w.__prerenderRecoverable ?? 0 } });
        }
        // #652 A4: a visitor reading the page through Chrome's translation, once per page load.
        void import('./services/translationWatch').then(t => {
          t.watchTranslation(r => m.logGA4Event({ name: 'page_translated', params: { ...r } }));
        });
        // #762: the visit's slowest tap, for Google's INP. Earlier taps are still read: the browser keeps them.
        void import('./services/inpWatch').then(t => {
          t.watchInp(r => m.logGA4Event({ name: 'inp', params: { ...r } }));
        });
      });
      // The Meta Pixel was removed on 2026-12-01 (owner: no Meta campaign; it was ~200 ms of a phone's blocking
      // time on every page). Consent still starts from the banner and AppTree.
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(load, { timeout: 5000 });
    } else {
      setTimeout(load, 3000);
    }
  }, []);

  return <AppTree router={(content) => <BrowserRouter>{content}</BrowserRouter>} />;
};

export default App;
