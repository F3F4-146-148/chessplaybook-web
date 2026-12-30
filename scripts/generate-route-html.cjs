/**
 * Per-route static HTML for the champion pages.
 *
 * WHY THIS EXISTS
 *
 * The site is a client-rendered SPA behind CloudFront: every unknown path 404s at
 * S3 and CloudFront rewrites it to /index.html. So all 36 champion pages served
 * BYTE-IDENTICAL raw HTML — the generic homepage title, the homepage description,
 * and no canonical. Champion-specific meta only appeared after JS ran AND an
 * api.chessplaybook.com call resolved. Google renders JS, but in a deferred second
 * pass, and 36 URLs that are indistinguishable on first fetch is exactly what
 * produces "Crawled - currently not indexed". Requesting indexing does not help,
 * because it does not change what the crawler receives.
 *
 * HOW IT WORKS — no CloudFront change required
 *
 * CloudFront's viewer-request function does no path rewriting, and the SPA fallback
 * is a 403/404 custom error response. So an S3 object at the EXACT key
 * `champions/gukesh/games` (no extension) is found and served directly, and every
 * other route keeps falling through to /index.html as before. That is why output
 * files here are extensionless: the key must match the URL path character for
 * character.
 *
 * Because the keys have no extension, `aws s3 sync` would guess
 * application/octet-stream and browsers would download the page instead of
 * rendering it. deploy/deploy.sh therefore uploads these with an explicit
 * --content-type; see step 2f there. Do not fold them back into the bulk sync.
 *
 * WHAT IT EMITS
 *
 * dist/index.html with title/description/canonical/og/twitter replaced per route,
 * plus a short text block (injectServedText) so the page carries unique body text even on the
 * first, non-rendered fetch. The tags carry data-rh="true" so react-helmet-async
 * REPLACES them on mount rather than appending a second copy — the same contract
 * index.html follows, for the same reason (see SEO_DUPLICATE_META_FIX).
 *
 * Static copy deliberately carries NO game counts. The React pages put the live
 * count in their titles, but the count comes from the API and is unknowable at
 * build time; baking a stale number into the crawlable HTML is worse than omitting
 * it. Helmet supplies the real thing once JS runs.
 *
 * Usage: node scripts/generate-route-html.cjs   (runs after generate-sitemap)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

/*
  THE SITE THIS BUILD IS FOR (#34).

  Hardcoded to production until 2026-08-23, so a staging build emitted PRODUCTION
  canonicals - an SEO hazard on top of a configuration one, and the kind that is
  invisible until Google has already read it. Defaults to production, so a build
  with `SITE_URL` unset is byte-identical to before.
*/
const PRODUCTION_DOMAIN = 'https://www.chessplaybook.com';
const DOMAIN = (process.env.SITE_URL || PRODUCTION_DOMAIN).replace(/\/$/, '');
const IS_PRODUCTION_SITE = DOMAIN === PRODUCTION_DOMAIN;
const DIST_DIR = path.join(__dirname, '../dist');
const INDEX_PATH = path.join(DIST_DIR, 'index.html');
const PLAYERS_JSON_PATH = path.join(__dirname, '../public/assets/players/players_list.json');
const CHAMPION_ROUTE_META = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/config/champion-route-meta.json'), 'utf-8'));
const CHAMPION_CONTENT = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/config/champion-content.json'), 'utf-8'));

/** Escape a string for use inside a double-quoted HTML attribute. */
function attr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Escape a string for use as HTML text content. */
function text(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Replace the value of a <meta> tag identified by attribute name/value, or insert
 * it before </head> if the template does not already carry it.
 *
 * Throws rather than silently no-oping: a missed replacement would ship the
 * homepage copy again, which is the exact bug this script exists to fix, and it
 * would do so invisibly.
 */
function setMeta(html, attrName, attrValue, content) {
  // The closing delimiter must be the SAME quote character the tag opened with.
  // A naive [^"']* terminates early on an apostrophe inside the value — the
  // homepage description contains "the champion's playbook", which silently left
  // the tail of the old copy appended to the new. Hence one pattern per quote
  // style, each matching only its own delimiter.
  const patterns = [
    new RegExp(
      `(<meta\\b[^>]*\\b${attrName}=["']${attrValue}["'][^>]*\\bcontent=")[^"]*(")`,
      'i'
    ),
    new RegExp(
      `(<meta\\b[^>]*\\b${attrName}=["']${attrValue}["'][^>]*\\bcontent=')[^']*(')`,
      'i'
    ),
  ];
  for (const pattern of patterns) {
    if (pattern.test(html)) {
      return html.replace(pattern, `$1${attr(content)}$2`);
    }
  }
  const tag = `    <meta data-rh="true" ${attrName}="${attrValue}" content="${attr(content)}" />\n`;
  return html.replace('</head>', `${tag}  </head>`);
}

function setTitle(html, title) {
  if (!/<title>[\s\S]*?<\/title>/i.test(html)) {
    throw new Error('index.html has no <title> to replace');
  }
  return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${text(title)}</title>`);
}

/**
 * Replace the `description` inside the static WebSite JSON-LD block, so the
 * homepage's structured data cannot disagree with its <meta description>.
 * Scoped to that block by anchoring on `"@type": "WebSite"` — a bare
 * `"description":` replace would also hit any other schema on the page.
 */
function setJsonLdDescription(html, description) {
  return html.replace(
    /("@type":\s*"WebSite"[\s\S]*?"description":\s*)"(?:[^"\\]|\\.)*"/,
    (_m, prefix) => `${prefix}${JSON.stringify(description)}`,
  );
}

/**
 * Remove the homepage's `WebSite` JSON-LD from a non-home route.
 *
 * Every route file is a copy of `dist/index.html`, so until 2026-08-07 all 60 of
 * them shipped the homepage's structured data — name, url, the homepage
 * description. After the 08-06 meta rewrite that
 * became visibly self-contradictory: `/puzzles` served a correct
 * `<meta description>` describing the training system and, three tags later, a
 * schema description describing the homepage. Two answers to one question, on one
 * page.
 *
 * REMOVED rather than replaced with a per-page `WebApplication`. `WebSite` is a
 * claim about the SITE, so exactly one page should make it, and the homepage
 * already does — writing a second, page-specific block would be a second copy of
 * the same sentence, which is the failure mode this generator exists to end.
 * Articles are the exception and keep their own schema, built below from the same
 * fields the meta tags come from.
 *
 * Throws when the block is absent: a silent no-op here would ship the homepage
 * schema on every route again, invisibly, which is the bug itself.
 *
 * LIMIT, worth knowing before changing the schema layout. This removes a WHOLE
 * `<script>` element, matched by the `@type` inside it. That is right while each
 * block is one entity, which is today's shape. If the page's structured data is
 * ever consolidated into a single `@graph` script holding `WebSite` alongside
 * page or article nodes, this would take all of them out — and the build would
 * still pass, because the guard only asserts `WebSite` is absent. Splitting the
 * graph, or filtering nodes rather than elements, has to happen in the same
 * change.
 */
const WEBSITE_JSONLD = new RegExp(
  '\\s*<script\\b[^>]*type=["\']application/ld\\+json["\'][^>]*>' +
    '(?:(?!</script>)[\\s\\S])*?"@type"\\s*:\\s*"WebSite"' +
    '(?:(?!</script>)[\\s\\S])*?</script>',
  'i',
);

function stripWebsiteJsonLd(html, routeKey) {
  if (!WEBSITE_JSONLD.test(html)) {
    throw new Error(
      `index.html has no WebSite JSON-LD block to strip for /${routeKey}. ` +
        'If it was moved or renamed, update stripWebsiteJsonLd — do not delete ' +
        'this check, or every route silently ships the homepage schema again.',
    );
  }
  return html.replace(WEBSITE_JSONLD, '');
}

/**
 * `noindex, follow` for the per-user pages, IN THE SERVED HTML.
 *
 * These are one person's training plan and one person's record. Nobody searches
 * for them, a crawler sees an empty loading state, and they are reachable from
 * `/puzzles` — so left alone they are thin pages with no demand behind them.
 * `follow`, so the links back into the site still count.
 *
 * WHY HERE AND NOT IN `SeoHead`. The 2026-07-28 incident was not caused by
 * `noindex`; it was caused by an INVISIBLE one. Three live pages carried a
 * client-injected robots tag for four months: the prerendered HTML was clean, so
 * `curl` returned a healthy 200 and two audits missed it — only a JS-rendering
 * crawler ever saw the block. Emitted here it is in the file that is served,
 * visible to `curl`, to a human, and to `check-indexability`.
 *
 * NO `data-rh`, and that attribute is the whole trap. Every other tag this
 * generator writes carries it so react-helmet-async takes ownership and replaces
 * it on mount. `SeoHead` renders no robots tag — so a `data-rh` robots tag would
 * be adopted by Helmet and then REMOVED the moment the app hydrates, leaving
 * exactly the invisible-difference-between-served-and-rendered state that caused
 * the original bug, pointing the other way.
 */
// `reminders` (2026-11-12): one person's email setting, reached from their own emails.
/*
  EVERY APP PAGE IS SERVED A FILE OF ITS OWN (2026-12-10, SEO slip analysis F1/S2; owner: "fix the issues properly").
  An address with no prerendered page used to be served index.html, the homepage's head: its title, its WebSite
  block, no robots tag. Each such address reached a crawler as a copy of the homepage until JavaScript said `noindex`
  ("Duplicate without user-selected canonical", 1,606 "Excluded by 'noindex' tag"). Now every route pattern with no
  prerendered page has its own file, dist/shell-<pattern>.html: its own title and description, no canonical, no
  WebSite block, `noindex` in the served HTML. They are app pages (sign-in, account, play sessions, game pages), never
  for search. The CloudFront function serves the file named after the matched pattern, and generate-cloudfront-
  function.cjs fails the build when a pattern has no file. index.html is served to no address.
  Keys are the function's encoding of a route ('champion-challenge/:'); shellFileName() is the function's naming.
*/
const APP_SHELLS = {
  // #416: a game played on the site, opened from a shared link: the preview every shared link shows (owner, 2026-11-25).
  'game/:': { title: 'A game played on Chess Playbook', description: 'Replay it move by move, copy or download the PGN.' },
  // 2026-12-08: a player's public profile names a real person, so it is never in search, and its preview names no one.
  // #903 (owner, 2026-12-13): a shared puzzle; the preview a friend sees in a chat, the same for every puzzle.
  'puzzle/:': {
    title: 'Can you solve this chess puzzle?',
    description: 'A friend solved it. Find the best move on Chess Playbook.',
    image: { file: 'puzzle-challenge.jpg', alt: 'A chess board and the Master, with the words Can you solve it?' },
  },
  'player/:': { title: 'A player on Chess Playbook', description: 'Ratings and recent games of a Chess Playbook player.' },
  'login': { title: 'Sign In - Chess Playbook', description: 'Sign in to your Chess Playbook account.' },
  'signup': { title: 'Create Account - Chess Playbook', description: 'Create a free Chess Playbook account.' },
  'forgot-password': { title: 'Forgot Password - Chess Playbook', description: 'Reset the password of your Chess Playbook account.' },
  'reset-password': { title: 'Reset Password - Chess Playbook', description: 'Choose a new password for your Chess Playbook account.' },
  'verify-email': { title: 'Verify Email - Chess Playbook', description: 'Confirm the email address of your Chess Playbook account.' },
  'auth/callback': { title: 'Signing In - Chess Playbook', description: 'Finishing your sign-in to Chess Playbook.' },
  'profile': { title: 'My Profile - Chess Playbook', description: 'Your Chess Playbook account.' },
  'game-history': { title: 'Game History - Chess Playbook', description: 'The games you played on Chess Playbook.' },
  'champion-challenge/:': { title: 'Champion Challenge - Chess Playbook', description: 'Find the World Champion\'s move, one position at a time.' },
};

/** The served file for a route pattern. MUST match shellFile() in deploy/cloudfront-canonical-function.js. */
function shellFileName(pattern) {
  return 'shell-' + pattern.split('/').join('-').replace(/:/g, 'x') + '.html';
}

// `set-password` (2026-11-27, #521 Phase F): one person's link from the email after a purchase without an account.
// `courses-and-books` (2026-12-07, #721): a "Coming soon" page; nothing to search for until the section opens.
// `game-review/game` (2026-12-08, #761): one visitor's game under review; the landing `/game-review` is the page for search.
const NOINDEX_ROUTES = new Set(['puzzles/plan', 'puzzles/progress', 'puzzles/from-games', 'reminders', 'membership', 'set-password', 'courses-and-books', 'game-review/game']);

/*
  A NON-PRODUCTION SITE IS noindex IN FULL (#34).

  The two routes above are noindex because of what they contain. This is a
  different reason: a staging copy of the whole site, reachable and crawlable,
  competes with production for its own content - and by the time that shows up in
  Search Console the damage is already indexed. So when `SITE_URL` names anything
  other than production, EVERY prerendered route gets the tag.

  Written into the prerendered HTML for exactly the reason the per-user pages are:
  a robots rule that exists only in a config, or only in the rendered DOM, is the
  2026-07-28 failure with the sign flipped. `check-indexability.cjs` REQUIRES this
  on a non-production build rather than merely tolerating it.
*/
function routeIsNoindex(routeKey) {
  return !IS_PRODUCTION_SITE || NOINDEX_ROUTES.has(routeKey);
}

function setRobotsNoindex(html) {
  const pattern = /<meta\b[^>]*\bname=["']robots["'][^>]*>/i;
  const tag = '<meta name="robots" content="noindex, follow" />';
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `    ${tag}
  </head>`);
}

function setCanonical(html, href) {
  const pattern = /<link\b[^>]*\brel=["']canonical["'][^>]*>/i;
  const tag = `<link data-rh="true" rel="canonical" href="${attr(href)}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

/**
 * Inject crawlable body text into the #root element.
 *
 * A page not built at deploy time (/play-online, /analysis, ...) is served with its
 * heading and one line. Until 2026-12-29 they sat inside a <noscript>, which Bing
 * does not count: it reported "h1 tag missing". Now they are ordinary page text,
 * hidden the way the page's own `sr-only` heading is (one clipped pixel, out of the
 * flow), so nothing is painted and nothing can move. React replaces #root when it
 * starts, so there is never a second heading. With JavaScript off, the <noscript>
 * style shows the text, as before.
 */
const SERVED_TEXT_HIDDEN =
  'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
const SERVED_TEXT_NO_JS =
  '<noscript><style>#served-text{position:static!important;width:auto!important;height:auto!important;' +
  'margin:24px!important;clip:auto!important;white-space:normal!important}</style></noscript>';

/** The page's questions (PageQuestions.tsx), for a page not built at deploy time: the same words the page shows (#1306). */
const PAGE_QUESTIONS = require('../src/config/page-questions.json');
function servedQuestions(key) {
  const page = PAGE_QUESTIONS[key];
  if (!page) return '';
  const link = (l) => (l ? ` <a href="${attr(l.to)}">${text(l.text)}</a>` : '');
  return `<h2>${text(page.title)}</h2>`
    + page.items.map(({ q, a, link: l }) => `<h3>${text(q)}</h3><p>${text(a)}${link(l)}</p>`).join('')
    + (page.after ? `<p>${text(page.after.text)}${link(page.after.link)}</p>` : '');
}

function injectServedText(html, block) {
  const rootPattern = /(<div\b[^>]*\bid=["']root["'][^>]*>)/i;
  if (!rootPattern.test(html)) {
    throw new Error('index.html has no #root element to inject into');
  }
  return html.replace(rootPattern, `$1${SERVED_TEXT_NO_JS}<div id="served-text" style="${SERVED_TEXT_HIDDEN}">${block}</div>`);
}

/**
 * THE BUILT PAGE (prerender plan A8, 2026-11-19): the page's own content, rendered at build from the same components
 * the browser renders (src/entry-prerender.tsx), written into #root. `data-prerendered` tells main.tsx the page may be
 * taken over in place (hydrated); `data-built-at` is the build's time, which the first render of anything that shows a
 * date uses (A4). A built page has no <noscript> copy: its real content is the page.
 */
function injectPrerendered(html, body, routeKey, builtAt) {
  const rootPattern = /<div\b[^>]*\bid=["']root["'][^>]*>\s*<\/div>/i;
  if (!rootPattern.test(html)) {
    throw new Error('index.html has no empty #root element to render into');
  }
  return html.replace(
    rootPattern,
    () => `<div id="root" data-prerendered="${attr(routeKey)}" data-built-at="${attr(builtAt)}">${body}</div>`,
  );
}

/**
 * THE HEAD CHECK OF A BUILT PAGE (prerender plan A10). src/app/hydrateCheck.js decides whether the browser may take the
 * built page over in place; its source is copied here, comments removed, so the head and main.tsx run the same rules.
 * When the answer is no, a class on <html> hides the built body before the first paint, and main.tsx (removing the
 * marker) builds the page from scratch as before: the built text never shows and then disappears. Without JavaScript
 * nothing is hidden, which is what a crawler that does not run it reads.
 */
/**
 * A BUILT PAGE CARRIES THE STRUCTURED DATA REACT RENDERS FOR IT (SEO audit 2026-11-30). The pages add their JSON-LD
 * through Helmet (breadcrumbs, events, the FAQ, a recap's Short, the article itself), and until then the served HTML had
 * only the generator's copies (an article's schema, index.html's WebSite), so the rest reached Google only after it
 * rendered the page. The build render's Helmet scripts (`renderedHeadScripts`, entry-prerender.tsx) replace the
 * generator's own `data-rh` JSON-LD, so served and rendered are the same tags. index.html's WebSite (no `data-rh`,
 * the homepage's alone) is untouched. A page the build does not render keeps the generator's copy.
 * `renderedHeadScripts` holds the LAST render's scripts: right only because pages are rendered one at a time, here.
 * On staging the scripts carry the production origin, as the rendered page does too (staging is noindex throughout).
 */
function withRenderedJsonLd(html, helmetScripts) {
  const jsonLd = (helmetScripts || '').match(/<script[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script>/g) || [];
  if (!jsonLd.length) return html;
  for (const tag of jsonLd) {
    const body = tag.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');
    JSON.parse(body); // a script that is not valid JSON fails the build rather than shipping
  }
  const ours = /<script data-rh="true" type="application\/ld\+json">[\s\S]*?<\/script>/g;
  // A function, not a string: a `$&` or `$'` in a description would otherwise be read as a pattern (Fable, 2026-11-30).
  return html.replace(ours, '').replace('</head>', () => `${jsonLd.join('')}</head>`);
}

const HYDRATE_CHECK_PATH = path.join(__dirname, '../src/app/hydrateCheck.js');
function hydrateHeadScript(routeKey) {
  const source = fs.readFileSync(HYDRATE_CHECK_PATH, 'utf-8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\bexport\s+/g, '')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
  if (!/function shouldHydrate\(/.test(source) || !/PRERENDER_HYDRATE\s*=/.test(source)) {
    throw new Error('prerender: src/app/hydrateCheck.js no longer defines shouldHydrate and PRERENDER_HYDRATE');
  }
  const key = JSON.stringify(routeKey);
  return '<style>html.cp-no-hydrate #root[data-prerendered]{display:none}</style>' +
    `<script>(function(){${source}\ntry{if(!PRERENDER_HYDRATE||!shouldHydrate(location.search,${key},window.localStorage,location.hash))` +
    `document.documentElement.classList.add('cp-no-hydrate')}catch(e){document.documentElement.classList.add('cp-no-hydrate')}})()</script>`;
}

/**
 * Which pages are built (prerender plan A8): the allowlist, unless `PRERENDER=off` (the rollback switch, A11). Every
 * key must be a route the generator writes and a page of the registry (src/app/prerenderRoutes.tsx); the render
 * refuses the second, and the check after the loop the first.
 */
/** A built page over this, compressed and with its critical CSS, fails the build (plan §2, row G3): lib/prerenderSize.cjs. */
const { gzipSize, assertPrerenderSizes } = require('./lib/prerenderSize.cjs');
// Measured as it ships: strip-html-comments.cjs removes the developers' notes after this step (2026-12-23).
const { strip } = require('./strip-html-comments.cjs');
const SSR_ENTRY = path.join(__dirname, '../dist-ssr/entry-prerender.js');

/**
 * A BUILT PAGE'S OWN STYLESHEETS (prerender plan B4, 2026-11-19). Vite puts a page's CSS (the Workspace's, for one) in
 * its chunk's stylesheet, which the browser fetches only with the page's JavaScript. The built body painted without it
 * (the lanes at 0x0) and moved by 0.92 CLS when it arrived. Every stylesheet the page's module imports, from the client
 * manifest, is linked here, before the critical CSS step, which inlines what the body uses and loads the rest without
 * blocking. Vite then finds the link already there and does not add it again.
 */
const CLIENT_MANIFEST = path.join(__dirname, '../dist/.vite/manifest.json');
/*
 * A page's record in the manifest (2026-12-10). Normally keyed by its source file. When the page's chunk is also a
 * shared chunk (the World Championship hub, whose lazily loaded game layer imports modules Rollup kept in the hub's
 * chunk), Vite keys the record by the chunk instead ('_WorldChampionship2026Hub-<hash>.js'), with the page's name and
 * isDynamicEntry. That record is used only when exactly one chunk matches; anything else is still an error.
 */
function manifestKeyFor(manifest, source) {
  if (manifest[source]) return source;
  const name = path.basename(source).replace(/\.[jt]sx?$/, '');
  const hits = Object.keys(manifest).filter((k) => manifest[k].isDynamicEntry && !manifest[k].src && manifest[k].name === name);
  if (hits.length === 1) return hits[0];
  throw new Error(`prerender: ${source} is not in the client manifest (the registry's source is wrong)`);
}
function withPageStylesheets(html, source) {
  const manifest = JSON.parse(fs.readFileSync(CLIENT_MANIFEST, 'utf-8'));
  const entry = manifestKeyFor(manifest, source);
  const css = new Set();
  const seen = new Set();
  (function walk(key) {
    if (seen.has(key) || !manifest[key]) return;
    seen.add(key);
    for (const c of manifest[key].css || []) css.add(c);
    for (const i of manifest[key].imports || []) walk(i);
  })(entry);
  const links = [...css]
    .filter((c) => !html.includes(`href="/${c}"`))
    .map((c) => `<link rel="stylesheet" crossorigin href="/${c}">`);
  return links.length ? html.replace('</head>', `    ${links.join('')}
  </head>`) : html;
}
function prerenderAllowlist() {
  if (process.env.PRERENDER === 'off') return new Set();
  // E2b: the named pages and every family (all articles), read the one way the browser check reads them.
  return new Set(require('./lib/prerenderAllowlist.cjs').allowlistRoutes());
}

/**
 * News routes, added after the article launch showed the SPA-fallback cost twice:
 * `x-cache: Error from cloudfront` on every article fetch (the 403→index.html
 * error path, slower and poorly cached at the edge), and generic homepage meta on
 * the first crawl — the same "Crawled - currently not indexed" trap the champion
 * pages were in.
 *
 * These strings are COPIES of each page's Helmet block, not imports — this script
 * runs in plain Node against .cjs, before anything TSX exists. If an article's
 * Helmet title or description changes, change it here too. The static and
 * rendered values must match across Google's two passes, which is the whole
 * contract (see the champion routes above).
 *
 * og:image is set per-article here, unlike the champion routes, because articles
 * are what get shared: a link preview is generated from the first fetch, where
 * only this static HTML exists.
 */
/**
 * Static + article routes come from `src/config/route-meta.json`, which is
 * ALSO what `<SeoHead>` renders at runtime. One file, both passes.
 *
 * This used to be two hand-maintained arrays of copies, with a comment telling
 * whoever edited a page's Helmet block to remember to edit here too. By
 * 2026-07-28 eight routes had drifted apart, and `/live-events` had never been
 * added at all — so a sitemapped, nav-linked page served the homepage's title
 * and canonical on every non-rendering fetch.
 *
 * og:image is per-article: a link preview is generated from the first fetch,
 * where only this static HTML exists.
 */
function buildMetaRoutes() {
  const meta = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../src/config/route-meta.json'), 'utf-8')
  );
  return Object.entries(meta).map(([key, value]) => ({ key, ...value }));
}

function buildRoutes(playersData) {
  const routes = [];

  Object.keys(playersData).forEach(playerName => {
    const slug = playerName.toLowerCase();
    const data = playersData[playerName];
    // fullName is what the React pages use as pageTitle once the API resolves, so
    // matching it keeps the static and rendered titles consistent across Google's
    // two passes.
    const name = data.fullName || playerName;
    const years = (data.championshipYears || '').trim();
    const bio = (data.biography || '').trim();
    const reign = years ? ` ${years}.` : '';

    // Title and description come from src/config/champion-route-meta.json, which the
    // rendered pages read too, so both passes carry the same text. A champion with
    // written content (champion-content.json) gets its intro as the crawlable body.
    const fill = tpl => tpl.replace(/\{name\}/g, name).replace(/\{slug\}/g, slug);
    const intro = CHAMPION_CONTENT[slug] && CHAMPION_CONTENT[slug].intro;
    for (const [kind, segment] of [['games', 'games'], ['bestGames', 'best-games']]) {
      const m = CHAMPION_ROUTE_META[kind];
      routes.push({
        key: `champions/${slug}/${segment}`,
        title: fill((m.titleBySlug && m.titleBySlug[slug]) || m.title),
        description: fill(m.description),
        ogTitle: fill(m.ogTitle),
        ogDescription: fill(m.ogDescription),
        keywords: fill(m.keywords),
        heading: fill(m.heading),
        body: intro || (kind === 'games'
          ? `Replay the games of ${name}, World Chess Champion.${reign}` + (bio ? ` ${bio}` : '')
          : `The highest-quality games of ${name}, World Chess Champion, ranked by engine-measured accuracy.${reign}` + (bio ? ` ${bio}` : '')),
      });
    }
  });

  return routes;
}

async function generate() {
  if (!fs.existsSync(INDEX_PATH)) {
    console.error(`Error: ${INDEX_PATH} not found. Run the build first.`);
    process.exit(1);
  }
  if (!fs.existsSync(PLAYERS_JSON_PATH)) {
    console.error('Error: players_list.json not found');
    process.exit(1);
  }

  const template = fs.readFileSync(INDEX_PATH, 'utf-8');
  const ROUTES_DIR = path.join(DIST_DIR, '_routes');
  fs.rmSync(ROUTES_DIR, { recursive: true, force: true });
  fs.mkdirSync(ROUTES_DIR, { recursive: true });
  const manifest = [];
  const playersData = JSON.parse(fs.readFileSync(PLAYERS_JSON_PATH, 'utf-8'));
  const allMeta = buildMetaRoutes();

  /**
   * The '' key is the homepage. It is not a _routes object — S3 serves
   * dist/index.html at '/' directly — so it patches that file in place
   * instead, from the same source as every other route.
   *
   * This matters more than a normal route: index.html is ALSO the SPA shell
   * served for any path without its own object, so its <head> is what a
   * crawler sees on every soft 404. It carried the long-superseded
   * "Chess Playbook - Master Your Game" / "Elevate your chess strategy…"
   * copy while the rendered homepage said something completely different.
   */
  const homeMeta = allMeta.find(r => r.key === '');
  const routes = buildRoutes(playersData).concat(allMeta.filter(r => r.key !== ''));

  // Prerender plan A8: the build's own render of the allowlisted pages, from dist-ssr/ (built just before).
  const allow = prerenderAllowlist();
  let renderPage = null;
  let pageSource = null;
  let renderedHeadScripts = null;
  let pagePreloadImages = null;
  if (allow.size) {
    if (!fs.existsSync(SSR_ENTRY)) throw new Error(`prerender: ${SSR_ENTRY} not found (vite build --ssr runs before this)`);
    ({ render: renderPage, pageSource, renderedHeadScripts, pagePreloadImages } = await import(pathToFileURL(SSR_ENTRY).href));
  }
  const builtAt = new Date().toISOString();
  const rendered = [];
  const builtSizes = []; // { key, size } of every built page, checked against the limit after the loop
  // A9: a built page starts from the raw page (before the shell's critical CSS) and gets the critical CSS of its own
  // content, then the route preload, as the shell does.
  let rawTemplate = null;
  let criticalize = null;
  let preload = null;
  if (allow.size) {
    ({ criticalize, RAW_PATH: rawTemplate } = require('./inline-critical-css.cjs'));
    rawTemplate = fs.readFileSync(rawTemplate, 'utf-8');
    preload = require('./preload-route-chunks.cjs').preloadScript();
  }

  for (const route of routes) {
    const url = `${DOMAIN}/${route.key}`;
    const building = allow.has(route.key);
    // The route's head (title, description, canonical, social tags, schema), applied to either starting page (A9).
    const withMeta = (start) => {
    let html = start;

    // The site-level schema belongs to the homepage alone; see above.
    html = stripWebsiteJsonLd(html, route.key);

    html = setTitle(html, route.title);
    html = setMeta(html, 'name', 'description', route.description);
    html = setMeta(html, 'name', 'keywords', route.keywords);
    html = setCanonical(html, url);
    if (routeIsNoindex(route.key)) html = setRobotsNoindex(html);

    html = setMeta(html, 'property', 'og:title', route.ogTitle);
    html = setMeta(html, 'property', 'og:description', route.ogDescription);
    html = setMeta(html, 'property', 'og:url', url);

    html = setMeta(html, 'name', 'twitter:title', route.ogTitle);
    html = setMeta(html, 'name', 'twitter:description', route.ogDescription);

    // Articles override the homepage og:image; champion routes keep it.
    if (route.ogImage) {
      html = setMeta(html, 'property', 'og:image', route.ogImage);
      html = setMeta(html, 'name', 'twitter:image', route.ogImage);
      html = setMeta(html, 'property', 'og:image:alt', route.ogTitle || route.title);
      html = setMeta(html, 'name', 'twitter:image:alt', route.ogTitle || route.title);
    }

    // Article schema, built from the same fields <SeoHead> derives it from.
    // Without this the prerendered article carries index.html's `WebSite`
    // schema, so Google's first pass and every social scraper see no article,
    // no publish date and no author.
    // `data-rh` (plan P1, 2026-11-14): Helmet owns a head tag only if it carries it. Without it this
    // block stayed when <SeoHead> rendered its own, so every article declared its Article twice.
    if (route.articleType) {
      const schema = {
        '@context': 'https://schema.org',
        '@type': route.articleType,
        headline: route.ogTitle || route.title,
        description: route.description,
        image: route.ogImage,
        datePublished: route.datePublished,
        dateModified: route.dateModified || route.datePublished,
        author: { '@type': 'Organization', name: 'Chess Playbook', url: DOMAIN },
        publisher: { '@type': 'Organization', name: 'Chess Playbook', url: DOMAIN },
        mainEntityOfPage: url,
      };
      html = html.replace(
        '</head>',
        `<script data-rh="true" type="application/ld+json">${JSON.stringify(schema)}</script></head>`
      );
    }

    return html;
    };
    let html = withMeta(template);
    let built = null;
    if (building) {
      built = injectPrerendered(withMeta(rawTemplate), await renderPage(`/${route.key}`, builtAt), route.key, builtAt);
      built = withRenderedJsonLd(built, renderedHeadScripts());
      built = withPageStylesheets(built, pageSource(`/${route.key}`));
      // A page's own image preloads, each for the screens that show it (prerenderRoutes.tsx `preloadImages`).
      const images = pagePreloadImages(`/${route.key}`)
        .map((i) => `<link rel="preload" as="image" href="${i.href}" media="${i.media}" fetchpriority="high">`);
      if (images.length) built = built.replace('</head>', () => `    ${images.join('')}
  </head>`);
      built = await criticalize(built);
      if (preload) built = built.replace('</head>', `    ${preload}\n  </head>`);
      built = built.replace('</head>', `    ${hydrateHeadScript(route.key)}\n  </head>`);
      builtSizes.push({ key: route.key, size: gzipSize(strip(built)) });
    }
    if (built) {
      html = built;
      rendered.push(route.key);
    } else {
      html = injectServedText(
        html,
        `<h1>${text(route.heading)}</h1><p>${text(route.body)}</p>${servedQuestions(route.key)}`
      );
    }

    // All route HTML goes under dist/_routes/ with '/' flattened to '__',
    // because S3's flat keyspace allows `news` and `news/x` to coexist while a
    // filesystem cannot hold a file and a directory of the same name. The
    // manifest maps each flat file back to its real S3 key; deploy.sh step 2f
    // uploads from it and the bulk sync excludes _routes/ wholesale.
    const outPath = path.join(ROUTES_DIR, route.key.replace(/\//g, '__'));
    fs.writeFileSync(outPath, html, 'utf-8');
    manifest.push(`${route.key.replace(/\//g, '__')}\t${route.key}`);
  }

  // A page over the size limit fails the build; it was written without its body until 2026-12-03 (plan row G3).
  assertPrerenderSizes(builtSizes);
  // An allowlisted key that is not a route file would be built nowhere, silently.
  const unknown = [...allow].filter((k) => k !== '' && !rendered.includes(k));
  if (unknown.length) throw new Error(`prerender: allowlisted but not a route file: ${unknown.join(', ')}`);

  fs.writeFileSync(path.join(ROUTES_DIR, 'manifest.tsv'), manifest.join('\n') + '\n', 'utf-8');

  /*
    /premium TWICE (SEO audit, 2026-12-01). While the prices load, the page holds the plan cards' room with the
    cards drawn invisible: three of them, the count a full-price or unknown country is shown. A country shown two
    cards (no monthly plan) gets this copy, the same bytes with one attribute on <html>, under which the CSS hides
    the third (index.css, data-premium-cards). The CloudFront canonical function serves it for /premium to those
    countries; a request for /premium-2cards.html itself is a 404 there (a .html URL is not a route).
  */
  if (rendered.includes('premium')) {
    const premium = fs.readFileSync(path.join(ROUTES_DIR, 'premium'), 'utf-8');
    const opening = premium.match(/<html\b/g) || [];
    if (opening.length !== 1) throw new Error(`premium: expected one <html> tag, found ${opening.length}`);
    fs.writeFileSync(path.join(DIST_DIR, 'premium-2cards.html'), premium.replace(/<html\b/, '<html data-premium-cards="2"'), 'utf-8');
    console.log('  /premium for two-card countries written to dist/premium-2cards.html');
  }

  // Homepage: patch dist/index.html in place from the same source.
  if (homeMeta) {
    // The homepage's head, applied to either starting page (the shell, or the raw page for a built homepage, F1).
    const withHomeMeta = (start) => {
    let home = start;
    home = setTitle(home, homeMeta.title);
    home = setMeta(home, 'name', 'description', homeMeta.description);
    home = setMeta(home, 'name', 'keywords', homeMeta.keywords);
    home = setCanonical(home, `${DOMAIN}/`);
    home = setMeta(home, 'property', 'og:title', homeMeta.ogTitle);
    home = setMeta(home, 'property', 'og:description', homeMeta.ogDescription);
    home = setMeta(home, 'property', 'og:url', `${DOMAIN}/`);
    home = setMeta(home, 'name', 'twitter:title', homeMeta.ogTitle);
    home = setMeta(home, 'name', 'twitter:description', homeMeta.ogDescription);
    // The WebSite JSON-LD description too, derived rather than hand-kept.
    // It was a third copy of the homepage description and went stale for
    // months (it still said "replay legendary games" long after the page had
    // moved on), because nothing tied it to route-meta.json.
    home = setJsonLdDescription(home, homeMeta.description);
    return home;
    };
    const home = withHomeMeta(template);
    /*
      THE SHELL CLAIMS NO URL (SEO audit, 2026-11-15). Since '/' is served from home.html (P2, 2026-11-14),
      dist/index.html is only the shell for paths without their own file: game, player and live pages, and
      unknown champion slugs. With the homepage's canonical and og:url, every one of them told a crawler that
      had not run the JavaScript "I am the homepage". A page that declares a canonical still gets its own once
      rendered (SeoHead and the pages' Helmet add it); the rest are noindex once rendered.
    */
    const shell = home
      .replace(/[ \t]*<link\b[^>]*\brel=["']canonical["'][^>]*>\r?\n?/i, '')
      .replace(/[ \t]*<meta\b[^>]*\bproperty=["']og:url["'][^>]*>\r?\n?/i, '');
    if (/rel=["']canonical["']|property=["']og:url["']/i.test(shell)) {
      throw new Error('generate-route-html: the shell still carries a canonical or og:url');
    }
    /*
      index.html IS NOBODY'S PAGE (2026-12-10). No address is served it: every route has a prerendered page or an
      app shell below, an unknown address is a 404 from the function, and a missing file a 404 from the distribution
      (404.html below). It stays the build's template and Vite's entry, so it is written neutral all the same.
    */
    const neutral = (html, routeKey, meta) => {
      let out = stripWebsiteJsonLd(html, routeKey);
      out = setTitle(out, meta.title);
      out = setMeta(out, 'name', 'description', meta.description);
      out = setMeta(out, 'property', 'og:title', meta.title);
      out = setMeta(out, 'property', 'og:description', meta.description);
      out = setMeta(out, 'name', 'twitter:title', meta.title);
      out = setMeta(out, 'name', 'twitter:description', meta.description);
      if (meta.image) {
        const url = `https://www.chessplaybook.com/assets/share/${meta.image.file}`;
        out = setMeta(out, 'property', 'og:image', url);
        out = setMeta(out, 'name', 'twitter:image', url);
        out = setMeta(out, 'property', 'og:image:alt', meta.image.alt);
        out = setMeta(out, 'name', 'twitter:image:alt', meta.image.alt);
      }
      return setRobotsNoindex(out);
    };
    fs.writeFileSync(INDEX_PATH, neutral(shell, 'shell', { title: 'Chess Playbook', description: 'Chess Playbook: play, solve and understand chess.' }), 'utf-8');
    console.log('  dist/index.html written neutral (served to no address: no canonical, no WebSite block, noindex)');

    for (const [pattern, meta] of Object.entries(APP_SHELLS)) {
      fs.writeFileSync(path.join(DIST_DIR, shellFileName(pattern)), neutral(shell, pattern, meta), 'utf-8');
    }
    console.log(`  App shells written: ${Object.keys(APP_SHELLS).length} files (dist/shell-*.html, own title, noindex)`);

    /*
      THE 404 PAGE FOR A MISSING FILE (2026-12-10). The distribution answered a missing object (S3 says 403 or 404)
      with index.html at status 200, a soft 404 at every file address. It now answers /404.html at status 404. The
      markup is the function's own NOT_FOUND_HTML, read from its source, so the two 404s cannot drift apart.
    */
    const fnSource = fs.readFileSync(path.join(__dirname, '..', 'deploy', 'cloudfront-canonical-function.js'), 'utf-8');
    const notFoundExpr = (fnSource.match(/var NOT_FOUND_HTML =([\s\S]*?);\r?\n/) || [])[1];
    if (!notFoundExpr) throw new Error('generate-route-html: NOT_FOUND_HTML not found in the CloudFront function');
    const notFoundHtml = new Function(`return (${notFoundExpr});`)();
    if (!/<title>Page not found/.test(notFoundHtml) || !/noindex/.test(notFoundHtml)) {
      throw new Error('generate-route-html: NOT_FOUND_HTML does not look like the 404 page');
    }
    fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf-8');
    console.log('  dist/404.html written (the function\'s 404 page, for missing files)');

    // P2 (2026-11-14): the homepage's own prerendered object, with the served <h1> and text every other route
    // has. It cannot go into index.html, which is also the shell for every route without its own file (game,
    // player and live pages): they would all carry the homepage's heading. The CloudFront canonical function
    // serves '/' from /home.html; a request for /home.html itself is a 404 there (a .html URL is not a route).
    let homePage = null;
    // Prerender plan F1: the homepage built like any other page when its key ('') is allowlisted.
    if (allow.has('')) {
      homePage = injectPrerendered(withHomeMeta(rawTemplate), await renderPage('/', builtAt), '', builtAt);
      homePage = withRenderedJsonLd(homePage, renderedHeadScripts()); // its Organization (Fable and Codex, 2026-11-30)
      // No page stylesheets to link: the homepage is in the main bundle, whose stylesheet every page has.
      homePage = await criticalize(homePage);
      if (preload) homePage = homePage.replace('</head>', `    ${preload}\n  </head>`);
      homePage = homePage.replace('</head>', `    ${hydrateHeadScript('')}\n  </head>`);
      // No first paint before the stage has arrived (HomeStage.tsx's marker): its photo is sized from the whole section.
      // Only here: in the shared shell the marker never comes, and every page would wait for its whole document.
      homePage = homePage.replace('</head>', `    <link rel="expect" href="#home-stage-end" blocking="render">\n  </head>`);
      assertPrerenderSizes([{ key: '', size: gzipSize(strip(homePage)) }]);
      rendered.push('');
    }
    if (!homePage) homePage = injectServedText(home, `<h1>${text(homeMeta.heading)}</h1><p>${text(homeMeta.body)}</p>`);
    fs.writeFileSync(path.join(DIST_DIR, 'home.html'), homePage, 'utf-8');
    console.log('  Homepage prerendered to dist/home.html');
  }

  // What was actually built, for the guards (A12) and the tests ('' is the homepage, home.html).
  fs.writeFileSync(path.join(DIST_DIR, 'prerendered.json'), JSON.stringify({ builtAt, routes: rendered }, null, 2) + '\n', 'utf-8');
  console.log(`  Prerendered: ${rendered.length ? rendered.map((k) => k || '(homepage)').join(', ') : 'none'}${process.env.PRERENDER === 'off' ? ' (PRERENDER=off)' : ''}`);
  console.log(`Route HTML generated: ${routes.length} pages`);
  console.log(`  Output: ${ROUTES_DIR} (flat files + manifest.tsv)`);
}

// Run as a script (the build); a test requires it for buildRoutes alone.
if (require.main === module) {
  generate().catch((error) => {
    console.error('Error generating route HTML:', error);
    process.exit(1);
  });
}

module.exports = { buildRoutes };
