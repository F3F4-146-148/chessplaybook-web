import { defineConfig, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";
import { BOARD_THEME_PREPAINT_MARKER, boardThemePrePaintScript } from "./src/design/boardThemePrePaint";
import { MATCH_DAY_PREPAINT_MARKER, matchDayPrePaintScript } from "./src/features/world-championship/matchDayPrePaint";
import { APP_THEME_PREPAINT_MARKER, appThemeHead } from "./src/design/theme/themePrePaint";
import { THEME_CHOICE_LIVE } from "./src/design/theme/themeCore";
import { DESIGN_V2_LIVE, HOME_DAY_RELEASED, HOME_V2_LIVE, PLAY_ONE_PANEL_LIVE, PUZZLES_ONE_PANEL_LIVE } from "./src/design/designFlags";
import { homeDayPrePaintScript } from "./src/features/home/homeDayPrePaint";
import { heroSizes, heroSrcSet } from "./src/features/home/homeAssets";
import { isProductionApiTarget } from "./src/config/devProxyGuard";

/*
  THE BOARD-THEME PRE-PAINT SCRIPT IS GENERATED, NOT COPIED.

  `index.html` used to carry a hand-kept copy of the six board themes so it
  could paint the board before React loads. It now carries a marker, and this
  plugin replaces it with a script built from `src/config/boardThemes.ts`: the
  same table, the same default, the same storage key. A missing marker fails
  the build rather than shipping a page that flashes the default board.
*/
const boardThemePrePaint: Plugin = {
  name: 'board-theme-prepaint',
  transformIndexHtml(html) {
    if (!html.includes(BOARD_THEME_PREPAINT_MARKER)) {
      throw new Error(`board-theme-prepaint: index.html has no ${BOARD_THEME_PREPAINT_MARKER} marker`);
    }
    return html.replace(BOARD_THEME_PREPAINT_MARKER, boardThemePrePaintScript());
  },
};

/*
  THE MATCH DAY IS SET BEFORE FIRST PAINT (#662 A5): the phone header's Live line is in every page's HTML, shown by
  `html[data-match-day]`. The script is built from `match.ts` (src/features/world-championship/matchDayPrePaint.ts),
  so the line is in place from the first paint instead of pushing the page down when the app starts.
*/
const matchDayPrePaint: Plugin = {
  name: 'match-day-prepaint',
  transformIndexHtml(html) {
    if (!html.includes(MATCH_DAY_PREPAINT_MARKER)) {
      throw new Error(`match-day-prepaint: index.html has no ${MATCH_DAY_PREPAINT_MARKER} marker`);
    }
    return html.replace(MATCH_DAY_PREPAINT_MARKER, matchDayPrePaintScript());
  },
};

/*
  THE APP-THEME HEAD IS GENERATED TOO (layout redesign B3): the `theme-color`
  meta(s) and the script that puts the theme on `<html>` before first paint,
  from the colour tokens and `theme.ts`. The dev server (`ctx.server`) honours
  a stored preference so the light theme can be checked; a build does so only
  once `THEME_CHOICE_LIVE` is true (F3), and until then is always dark.
*/
const appThemePrePaint: Plugin = {
  name: 'app-theme-prepaint',
  transformIndexHtml(html, ctx) {
    if (!html.includes(APP_THEME_PREPAINT_MARKER)) {
      throw new Error(`app-theme-prepaint: index.html has no ${APP_THEME_PREPAINT_MARKER} marker`);
    }
    let withHead = html.replace(APP_THEME_PREPAINT_MARKER, appThemeHead(THEME_CHOICE_LIVE || !!ctx.server));
    /*
      THE HOMEPAGE HERO STARTS DURING HTML PARSE (redesign plan C6a). It is the LCP element of `/`, and without
      this it is found only after React renders the stage. For `/` only, as `/puzzles` preloads its daily puzzle;
      the same srcset and sizes as the <img>, so the browser picks the same file and fetches it once. Emitted only
      while the v2 homepage is on.
    */
    if (HOME_V2_LIVE) {
      const link = `<link rel="preload" as="image" imagesrcset="${heroSrcSet()}" imagesizes="${heroSizes()}" fetchpriority="high">`;
      withHead = withHead.replace('</head>', `<script>if(location.pathname==='/'){document.head.insertAdjacentHTML('beforeend',${JSON.stringify(link)})}</script></head>`);
    }
    /*
      /PUZZLES' PICTURE STARTS DURING HTML PARSE TOO (board pages, 2026-12-04): measured on the slow-phone setting, the
      castle behind the one panel was the page's LCP at 2.8s, fetched behind the scripts. The theme's picture only (the
      pre-paint script above has set `data-theme`), and exactly the files the CSS asks for (`.board-backdrop-*` in
      index.css: image-set by density, under 1024px wide and from it), so it is fetched once.
    */
    if (PUZZLES_ONE_PANEL_LIVE || PLAY_ONE_PANEL_LIVE) {
      const pics = {
        dark: [['(max-width: 1023px)', '/assets/images/hero-v2/sunset-toon-720.webp 1x, /assets/images/hero-v2/sunset-toon-1200.webp 2x'],
          ['(min-width: 1024px)', '/assets/images/hero-v2/sunset-toon-1200.webp 1x, /assets/images/hero-v2/sunset-toon-2400.webp 2x']],
        light: [['(max-width: 1023px)', '/assets/images/board-bg-v1/morning-720.webp 1x, /assets/images/board-bg-v1/morning-1536.webp 2x'],
          ['(min-width: 1024px)', '/assets/images/board-bg-v1/morning-1536.webp 1x']],
      };
      const links = (t: 'dark' | 'light') => pics[t].map(([m, set]) => `<link rel="preload" as="image" imagesrcset="${set}" media="${m}" fetchpriority="high">`).join('');
      withHead = withHead.replace('</head>', `<script>if(${JSON.stringify([PUZZLES_ONE_PANEL_LIVE && '/puzzles', PLAY_ONE_PANEL_LIVE && '/play', '/analysis'].filter(Boolean))}.indexOf(location.pathname)>=0){document.head.insertAdjacentHTML('beforeend',document.documentElement.getAttribute('data-theme')==='light'?${JSON.stringify(links('light'))}:${JSON.stringify(links('dark'))})}</script></head>`);
    }
    /* "Your day" (#662 D3): the returning mark before first paint, only while the switch is on. */
    /* The config runs in Node, where import.meta.env is not the app's: the build variable is read here directly. */
    if (HOME_DAY_RELEASED || process.env.VITE_HOME_DAY_LIVE === 'on') withHead = withHead.replace('</head>', `${homeDayPrePaintScript()}</head>`);
    /*
      DESIGN V2 IS AN ATTRIBUTE IN THE HTML, NOT A SCRIPT (redesign plan B1). Written into the
      `<html>` tag at build time, so its rules apply before first paint, the critical-CSS step
      (Beasties, which inlines only rules that match the static document) inlines them, and every
      prerendered route inherits it. Light-theme visitors are untouched: each v2 rule is scoped
      `:not([data-theme="light"])`, and the pre-paint script sets `data-theme` before paint.
    */
    if (!DESIGN_V2_LIVE) return withHead;
    if (!/<html lang="en">/.test(withHead)) throw new Error('app-theme-prepaint: no <html lang="en"> tag to mark with data-design');
    return withHead.replace('<html lang="en">', '<html lang="en" data-design="v2">');
  },
};

// https://vitejs.dev/config/
const DEV_API_TARGET = process.env.DEV_API_TARGET || 'https://api.chessplaybook.com';
// Fail-closed with an allowlist (#35): any chessplaybook.com host but the known
// staging API is production. See src/config/devProxyGuard.ts.
const DEV_API_IS_PRODUCTION = isProductionApiTarget(DEV_API_TARGET);
const DEV_API_WRITES_ALLOWED = process.env.DEV_API_WRITES === '1';

/*
  THE DEV SERVER READS PRODUCTION AND MAY NOT WRITE TO IT.

  `npm run dev` proxies `/api` to the live API unless `DEV_API_TARGET` says
  otherwise, and every Playwright context mints a fresh anonymous id — so each
  local run of a guard would write real rows into the production database,
  indistinguishable from a visitor, and test data has had to be cleaned out of
  production before.

  READING PRODUCTION IS THE POINT and is untouched: pointing dev at the live API
  is how real data is seen while working on a page. It is only WRITES that had
  no legitimate caller — a guard driving the trainer never intended to record an
  attempt against the real corpus, and a person testing a change locally wants
  their own database, not everyone else's.

  A 403 is deliberate rather than a silent drop: the guard fails loudly and says
  why, which is the difference between discovering this in seconds and
  discovering it in a fortnight.

  THE ESCAPE HATCH IS NAMED, NOT INFERRED. `DEV_API_WRITES=1` allows them for
  one session. It is not keyed on anything automatic, because every automatic
  test for "is this a probe" is a test a probe can pass.

  Pointing at a local backend disables all of this, since the target is then not
  production:  DEV_API_TARGET=http://localhost:3000 npm run dev
*/
const devApiWriteGuard: Plugin = {
  name: 'dev-api-write-guard',
  /*
    A plain `configureServer` function runs BEFORE Vite installs its internal
    middlewares, and the proxy is one of them — so this sees the request first.
    Returning a function here would defer it until after the proxy and the guard
    would never fire.
  */
  configureServer(server: ViteDevServer) {
    if (!DEV_API_IS_PRODUCTION || DEV_API_WRITES_ALLOWED) return;
    server.middlewares.use('/api', (req, res, next) => {
      if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method ?? 'GET')) return next();
      res.statusCode = 403;
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({
        error: 'dev-api-write-guard',
        message:
          `Refusing to ${req.method} ${req.url} against ${DEV_API_TARGET}. `
          + 'The dev server may read production but not write to it. '
          + 'Run a local backend (DEV_API_TARGET=http://localhost:3000 npm run dev), '
          + 'or set DEV_API_WRITES=1 if you really mean to write to the live database.',
      }));
    });
  },
};

/*
  THE VISUAL REDESIGN'S PREVIEW ASSETS, DEV ONLY (VISUAL_REDESIGN_IMPLEMENTATION_PLAN A1).
  They live in `preview-assets/` at the repo root: not in `public/` (copied to `dist`, cached
  immutable for a year) and not in `src/` (republished as GPL source on every deploy). The dev
  server serves them at their old URL so the preview at /dev/home-v2 is unchanged. A build has no
  dev server, so they cannot ship; `scripts/check-no-preview-assets.cjs` fails the build if any
  reference to them is left.
*/
const PREVIEW_ASSETS_DIR = path.resolve(__dirname, 'preview-assets/home-preview');
const PREVIEW_ASSET_TYPES: Record<string, string> = {
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
};
const previewAssets: Plugin = {
  name: 'preview-assets-dev-only',
  apply: 'serve',
  configureServer(server: ViteDevServer) {
    server.middlewares.use('/assets/images/home-preview', (req, res, next) => {
      const rel = decodeURIComponent((req.url ?? '').split('?')[0]);
      const file = path.resolve(PREVIEW_ASSETS_DIR, '.' + rel);
      const type = PREVIEW_ASSET_TYPES[path.extname(file).toLowerCase()];
      if (!file.startsWith(PREVIEW_ASSETS_DIR + path.sep) || !type || !fs.existsSync(file)) return next();
      res.setHeader('content-type', type);
      res.setHeader('cache-control', 'no-cache');
      fs.createReadStream(file).pipe(res);
    });
  },
};

export default defineConfig(({ mode, command, isSsrBuild }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      // Dev requests are same-origin (see the VITE_API_URL define below) and
      // proxied to production by default — READS only, see devApiWriteGuard above.
      // Point them at a local backend with:
      //   DEV_API_TARGET=http://localhost:3000 npm run dev
      '/api': {
        target: DEV_API_TARGET,
        changeOrigin: true,
        secure: true,
      },
      /*
        THE GAME SOCKET, under the same rule as `/api` (2026-10-09). It used to
        bypass this config entirely and open on production whatever
        DEV_API_TARGET said, so local probes wrote seeks, challenges and rating
        rows to the live server. Against a local backend it is proxied there;
        against production it is not proxied at all unless DEV_API_WRITES=1,
        because a socket that can seek is a write. Online play then reads as
        offline in that mode, which is loud on purpose.
      */
      ...(!DEV_API_IS_PRODUCTION || DEV_API_WRITES_ALLOWED
        ? { '/ws': { target: DEV_API_TARGET, ws: true, changeOrigin: true, secure: true } }
        : {}),
      /*
        THE MASTER'S RECORDINGS, from the site (2026-11-18). They are not in git and run to tens of thousands of files
        (the opening reasons, the move sentences); copied into `public/` they stalled the dev server for up to 90 s at
        a time while it took them in, measured. The site has them all, read-only.
      */
      // every voice folder (master-v2, master-v3, ...): naming one left the dev server silent after the move to v3
      '/audio': {
        target: 'https://www.chessplaybook.com', changeOrigin: true, secure: true,
        /*
          A RECORDING IN `public/` IS SERVED FROM THERE (#418, found by the owner 2026-11-22): new recordings exist only
          locally until they are uploaded, and the site answers a file it does not have with its HTML page, so the
          moment's lines were proxied to a page and he said nothing. A file that exists locally skips the proxy.
        */
        bypass: (req) => {
          const url = (req.url ?? '').split('?')[0];
          try {
            return fs.existsSync(path.join(__dirname, 'public', decodeURIComponent(url))) ? url : undefined;
          } catch {
            return undefined;
          }
        },
      },
    },
  },
  plugins: [react(), devApiWriteGuard, previewAssets, boardThemePrePaint, matchDayPrePaint, appThemePrePaint, mode === "development" && componentTagger()].filter(Boolean),
  /* The brilliant-move check (#379) loads Maia through onnxruntime-web only when a report reaches it, so a fresh dev
     server found the library then, prepared it and reloaded every open tab: the report ran twice (owner, 2026-12-13).
     Prepared at start instead. Dev server only; a build is unaffected. */
  optimizeDeps: { include: ["onnxruntime-web/wasm"] },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    /*
      THE BUILD'S YEAR (prerender plan A4, 2026-11-19): the footer's first render shows it, in the build's render and
      the browser's alike, then the visitor's year after hydration. A year read during render would differ between a
      page built in December and a visit in January.
    */
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
    /*
      The single API-origin source of truth, consumed via src/config/env.ts.

      IT USED TO BE UNOVERRIDABLE, and that was the defect (#34). The comment
      here read "this define OVERRIDES any VITE_API_URL in a .env file - the .env
      entries are documentation, not configuration", which meant the frontend
      could not be built against a non-production API AT ALL. A staging build was
      impossible by construction, not by omission.

      An explicit value now wins. With nothing set the behaviour is exactly what
      it was: '' in dev so requests stay same-origin and hit the proxy above, the
      full origin in production.

      `??`, NOT `||`. An empty string is MEANINGFUL - it is how dev routes through
      the proxy - and `src/config/env.ts` checks `!== undefined` for the same
      reason. `||` here would silently upgrade a deliberate '' to production.
    */
    'import.meta.env.VITE_API_URL': JSON.stringify(
      process.env.VITE_API_URL ?? (mode === 'production' ? 'https://api.chessplaybook.com' : ''),
    ),
    /*
      '' on the dev server: same origin, through the `/ws` proxy above. See
      src/config/env.ts. DEFINED FOR THE DEV SERVER ONLY: a define beats a .env
      file, so defining it for builds too would shadow `.env.staging`'s socket
      URL and send a staging build's socket to its own website host. Builds
      read the .env files as they always did, and env.ts defaults to production.
    */
    ...(command === 'serve'
      ? { 'import.meta.env.VITE_WS_BASE_URL': JSON.stringify(process.env.VITE_WS_BASE_URL ?? '') }
      : {}),
  },
  /*
    NARRATIVE LOGGING IS DROPPED FROM PRODUCTION BUILDS; DIAGNOSTICS ARE NOT.

    Asked on 2026-08-10 whether the console noise on the dev server reaches
    production. It does not — the lines reported were Vite's HMR client,
    React's development build, React Router's `warnOnce` and our own
    `[AnalysisService] Engine config`, which is behind `import.meta.env.DEV`.
    Measured, not assumed: four pages on the live site printed **zero** console
    messages of any kind.

    Nothing ENFORCED that, though, and the same measurement found a genuine
    leak — `AnalysisService`'s commentary-search `console.info` is unguarded, so
    it prints on `/explain`'s custom-position path in production. It was missed
    by a sweep of page loads because it only fires when someone actually uses
    the feature. 34 unguarded `log`/`info`/`debug` calls exist in `src/`, and
    hand-auditing them is work that has to be redone on every new one.

    `pure` and not `drop: ['console']`, which is the important half.
    `warn` and `error` SURVIVE. They are what a production incident is
    diagnosed from, and this project has repeatedly been saved by console
    evidence — the engine double-init, four days of GA4 silence, the Meta Pixel
    CSP violations. Deleting the site's ability to report that it is broken, in
    order to tidy output nobody sees when it is working, would be a bad trade.

    `pure` marks the call side-effect-free so the minifier removes it along
    with its arguments — including any expensive string building — rather than
    leaving a call whose result is discarded.
  */
  esbuild: {
    pure: mode === 'production'
      ? ['console.log', 'console.info', 'console.debug']
      : [],
  },
  /*
    THE BUILD-TIME RENDER (prerender plan A6, 2026-11-19): `vite build --ssr src/entry-prerender.tsx --outDir dist-ssr`
    builds the site's own code for Node, so scripts/generate-route-html.cjs can render the allowlisted pages into their
    HTML. It is never deployed (dist-ssr/ sits outside dist/). react-helmet-async is bundled: as an external CommonJS
    module its named exports do not resolve under Node's ESM loader (measured 2026-11-19).
  */
  ssr: {
    noExternal: ['react-helmet-async'],
  },
  build: isSsrBuild
    ? { outDir: 'dist-ssr', emptyOutDir: true, copyPublicDir: false }
    : {
      // The client manifest maps each route's source to its hashed chunk, for the modulepreload of a built page
      // (A9). It lands in dist/.vite/, which deploy.sh does not upload.
      manifest: true,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-ui': ['@radix-ui/react-dialog', '@radix-ui/react-slot', '@radix-ui/react-select', '@radix-ui/react-tabs'],
            'vendor-chess': ['chess.js', '@lichess-org/chessground'],
            'vendor-aws': ['aws-amplify'],
          },
        },
      },
    },
}));
