#!/usr/bin/env node
/**
 * Keeps the CloudFront viewer-request function's route table derived from
 * src/app/routes.tsx instead of hand-copied into it.
 *
 * Why this exists
 * ---------------
 * On 2026-08-07 a third-party SEO audit found that an unknown URL answered
 * `200 OK` carrying the homepage's title and canonical: the SPA fallback
 * (CloudFront 403/404 -> /index.html at status 200) serves the shell for
 * anything S3 does not have, and React only injects `noindex` afterwards,
 * client-side. So a nonexistent page looked indexable to every crawler that
 * does not run JS — the same served-versus-rendered divergence as the
 * 2026-07-28 four-month invisibility, pointing the other way.
 *
 * The correction has to live in what CloudFront SERVES, and the only thing
 * that can tell "unknown URL" from "real route with no prerendered file"
 * (/player/:username, /champions/:name/games/:gameIndex, /candidates-2026/:slug
 * and friends all rely on that fallback) is the viewer-request function.
 *
 * That means the function needs a list of the site's routes — which is a
 * second copy of routes.tsx, and this codebase has been burned repeatedly by
 * exactly that (sitemap vs robots tag, sitemap vs route manifest, Helmet vs
 * static HTML — all one bug: two sources of truth kept in sync by hand). A
 * stale copy here is worse than the bug being fixed: a real page would start
 * returning 404. So the list is GENERATED, and `--check` fails the build when
 * the checked-in function has drifted.
 *
 * Usage:
 *   node scripts/generate-cloudfront-function.cjs           # rewrite the block
 *   node scripts/generate-cloudfront-function.cjs --check    # fail if stale
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ROUTES_FILE = path.join(ROOT, 'src/app/routes.tsx');
const FUNCTION_FILE = path.join(ROOT, 'deploy/cloudfront-canonical-function.js');
/*
 * The prerender manifest, written by generate-route-html.cjs earlier in `npm run build`. The SHELL list (routes
 * with no prerendered file, which the function serves /index.html as a 200 so the CSP is added) is derived from
 * it, so this script needs a build first.
 */
const MANIFEST = path.join(ROOT, 'dist/_routes/manifest.tsv');
/*
 * WHAT IS PUBLISHED (2026-11-13). CloudFront counts comments toward the 10 KB limit, and the commented source had
 * reached 10,229 bytes, so one more route would not have fit. The source keeps its comments (they record why each
 * rule exists); the published copy is the same code with comments removed. The size
 * limit, the 404 verifier and the deploy's live check all read the published copy, because that is what runs.
 */
const PUBLISHED_FILE = path.join(ROOT, 'deploy/cloudfront-canonical-function.published.js');
const PUBLISHED_HEADER = '// GENERATED from deploy/cloudfront-canonical-function.js by scripts/generate-cloudfront-function.cjs. Publish THIS file. Do not edit.\n';

/** Block comments and whole-line `//` comments out (never a `//` inside a line: URLs live in strings). */
function stripComments(s) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => !/^\s*\/\//.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n';
}

function publishedText(source) {
  return PUBLISHED_HEADER + stripComments(source);
}

const BEGIN = '// --- BEGIN GENERATED ROUTE TABLE (scripts/generate-cloudfront-function.cjs) ---';
const END = '// --- END GENERATED ROUTE TABLE ---';

/**
 * CloudFront Functions cap the source at 10 KB, so the table is one
 * space-separated string rather than an array literal, and a parameter
 * segment is a bare ':' — the function never reads a parameter's NAME, only
 * that the segment is a wildcard.
 */
/**
 * The props text of every `<Route ...>` tag, found by scanning to the tag's
 * closing `>` at BRACE DEPTH ZERO.
 *
 * Two regexes were tried and both were wrong, which is why this is a scanner:
 *
 *   /<Route\s+path=/       required `path` to be the first prop on the same
 *                          line. A Codex review named the refactor that breaks
 *                          it — `<Route element={...} path="/x" />`.
 *   /<Route\b([^>]*?)>/    stops at the FIRST `>`, which for that same example
 *                          is the one inside `element={<PuzzlesRoute />}`, so
 *                          it captured `element={<PuzzlesRoute` and lost the
 *                          path. Verified by running it.
 *
 * Depth counting handles nested JSX, and prop order and line wrapping stop
 * mattering. A route this cannot read is a route that would 404 in production,
 * so `collectRoutePaths` refuses to generate rather than dropping it.
 */
function routeTagProps(src) {
  const out = [];
  const re = /<Route\b/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const from = m.index + m[0].length;
    let depth = 0;
    let i = from;
    for (; i < src.length; i++) {
      const c = src[i];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) break;
    }
    out.push(src.slice(from, i));
  }
  return out;
}

function collectRoutePaths() {
  const src = fs.readFileSync(ROUTES_FILE, 'utf-8');

  const paths = [];
  const pathless = [];

  /*
   * LAYOUT ROUTES ARE THE ONLY LEGITIMATE PATHLESS ROUTES (#55, #72).
   *
   * `<Route element={<SiteShell />}>` wraps every page so the site chrome is
   * mounted once, and inside it the page-kind layouts (`<DocumentLayout />`,
   * `<FocusedLayout />`, `<WorkspaceKindLayout />` and the transitional
   * `<AppLayout />`, layout redesign A6) declare each page's kind. None of them
   * matches a URL of its own, so they contribute nothing to the CloudFront table
   * and are not unreadable paths.
   *
   * Matched on the components BY NAME rather than on "has no path", because the
   * exemption must stay as narrow as its reason: any OTHER pathless route is
   * still a route that would 404, and still throws below. Adding a layout route
   * is therefore a deliberate edit here, which is the point - #72 hit this guard
   * on its first build, exactly as #55's own comment anticipated.
   */
  const LAYOUT_ROUTE =
    /element\s*=\s*\{\s*<(?:SiteShell|DocumentLayout|FocusedLayout|WorkspaceKindLayout|AppLayout)\s*\/>\s*\}/;

  for (const props of routeTagProps(src)) {
    const m = props.match(/\bpath\s*=\s*["']([^"']+)["']/);
    if (m) paths.push(m[1]);
    else if (LAYOUT_ROUTE.test(props)) continue;
    else pathless.push(props.replace(/\s+/g, ' ').trim().slice(0, 60));
  }

  /*
   * EVERY <Route> MUST BE ACCOUNTED FOR.
   *
   * This is the invariant that makes a parser miss loud instead of silent. A
   * route whose path this cannot read is a route that will 404, so refusing to
   * generate is the only safe response — an index route (legitimately
   * pathless) would need an explicit exemption here, which is the point.
   */
  if (pathless.length) {
    throw new Error(
      `${pathless.length} <Route> tag(s) in routes.tsx have no readable path=. ` +
        'Every route must be in the CloudFront table or it will 404 in ' +
        `production:\n  ${pathless.join('\n  ')}`,
    );
  }

  if (paths.length === 0) {
    throw new Error('Parsed 0 routes from routes.tsx — the parser is stale.');
  }

  return paths.filter((p) => {
    // The catch-all IS the thing being replaced; matching it would make every
    // URL known and the function a no-op.
    if (p === '*') return false;
    // The dev galleries are tree-shaken out of a production build
    // (import.meta.env.DEV), so in production they are genuinely not routes.
    if (p.startsWith('/dev/')) return false;
    return true;
  });
}

let patternCount = 0;
let shellCount = 0;
let shellPatterns = [];

/*
 * NO FALLBACK (2026-12-10). Every SHELL pattern is served dist/shell-<pattern>.html (generate-route-html.cjs
 * APP_SHELLS); index.html is served to no address. A pattern with no file would be a 403 from S3, now a 404: a
 * working page gone. A file with no pattern is a page nothing serves. Either fails the build.
 * '/champions' is a SHELL pattern only because no file matches it: the function answers it with a 301 first.
 */
const REDIRECTED = new Set(['champions']);
function shellFileName(pattern) {
  return 'shell-' + pattern.split('/').join('-').replace(/:/g, 'x') + '.html';
}
function checkAppShells() {
  const dist = path.join(ROOT, 'dist');
  const wanted = shellPatterns.filter((p) => !REDIRECTED.has(p)).map(shellFileName);
  const missing = wanted.filter((f) => !fs.existsSync(path.join(dist, f)));
  const extra = fs.readdirSync(dist).filter((f) => /^shell-.*\.html$/.test(f) && !wanted.includes(f));
  if (missing.length || extra.length) {
    if (missing.length) console.error(`App shells MISSING (a route with no file is a 404): ${missing.join(', ')}. Add it to APP_SHELLS in scripts/generate-route-html.cjs.`);
    if (extra.length) console.error(`App shells with no route: ${extra.join(', ')}. Remove them from APP_SHELLS.`);
    process.exit(1);
  }
}

/** The function's own segment matching: ':' matches any non-empty segment, literals compare lowercased. */
function patternMatches(pattern, routePath) {
  const a = pattern.split('/');
  const b = routePath.split('/');
  if (a.length !== b.length) return false;
  return a.every((seg, i) => b[i] !== '' && (seg === ':' || seg === b[i].toLowerCase()));
}

function prerenderedPaths() {
  if (!fs.existsSync(MANIFEST)) {
    console.error(`${path.relative(ROOT, MANIFEST)} is missing: run npm run build (the SHELL list is derived from it).`);
    process.exit(1);
  }
  return fs
    .readFileSync(MANIFEST, 'utf-8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.split('\t')[1]);
}

/*
 * THE TWO-CARD COUNTRIES (SEO audit, 2026-12-01). /premium is built twice: dist/_routes/premium (three plan cards'
 * room while the prices load) and dist/premium-2cards.html (two). The function serves the second to a visitor whose
 * country is shown two cards, so nothing moves when the prices arrive. The list is computed by the page's own
 * priceFor (no monthly plan there), never copied: an unknown country, or one Paddle does not sell in, gets three.
 */
async function twoCardCountries() {
  const { pathToFileURL } = require('url');
  const { priceFor } = await import(pathToFileURL(path.join(ROOT, 'src/features/premium/countryPrices.js')).href);
  const { mergedLocalPrices } = await import(pathToFileURL(path.join(ROOT, 'src/features/premium/stripeLocalPrices.js')).href);
  // The same table premiumPlans.ts prices the page from.
  const local = mergedLocalPrices(
    require(path.join(ROOT, 'src/config/premium-local-prices.json')).prices,
    require(path.join(ROOT, 'src/config/stripe-local-prices.json')).prices,
  );
  const lists = require(path.join(ROOT, 'src/config/premium-full-price-countries.json'));
  const { supported } = require(path.join(ROOT, 'src/config/paddle-supported-countries.json'));
  const two = supported.filter((cc) => priceFor(cc, 'monthly', local, lists, supported) === null).sort();
  if (two.length < 50 || two.length >= supported.length) throw new Error(`two-card countries look wrong (${two.length} of ${supported.length})`);
  return two;
}

function buildTable(routePaths, prerendered, twoCards) {
  const encoded = routePaths
    .map((p) => p.replace(/^\//, '').replace(/:[A-Za-z0-9_]+/g, ':'))
    // '/' encodes to the empty string, which split(' ') cannot carry. The
    // function special-cases the root before consulting the table.
    .filter((p) => p !== '')
    .sort();

  const unique = [...new Set(encoded)];
  patternCount = unique.length;
  // A pattern no prerendered file matches: the function serves it /index.html as a 200, so the CSP is added.
  const shell = unique.filter((pattern) => !prerendered.some((p) => patternMatches(pattern, p)));
  shellCount = shell.length;
  shellPatterns = shell;
  return (
    `${BEGIN}\nvar ROUTES = '${unique.join(' ')}'.split(' ');\n` +
    `var SHELL = '${shell.join(' ')}'.split(' ');\n` +
    `var TWO_CARDS = '${twoCards.join(' ')}';\n${END}`
  );
}

async function main() {
  const check = process.argv.includes('--check');
  const table = buildTable(collectRoutePaths(), prerenderedPaths(), await twoCardCountries());
  checkAppShells();
  const current = fs.readFileSync(FUNCTION_FILE, 'utf-8');

  const beginAt = current.indexOf(BEGIN);
  const endAt = current.indexOf(END);
  if (beginAt === -1 || endAt === -1) {
    console.error(
      `${path.relative(ROOT, FUNCTION_FILE)} has no generated route-table block.\n` +
        `Expected the markers:\n${BEGIN}\n${END}`,
    );
    process.exit(1);
  }

  const next = current.slice(0, beginAt) + table + current.slice(endAt + END.length);

  /*
   * The 10 KB ceiling is checked on EVERY run, before anything else.
   *
   * It used to be checked only on the write path, so a version that had grown
   * past the limit through an ordinary comment edit sailed through `--check`
   * and through a clean build, and the first thing to notice was
   * `aws cloudfront update-function` answering FunctionSizeLimitExceeded. The
   * build is the right place to learn that, not the deploy.
   */
  const published = publishedText(next);
  const size = Buffer.byteLength(published, 'utf-8');
  if (size > 10240) {
    console.error(
      `${path.relative(ROOT, PUBLISHED_FILE)} is ${size} bytes — over the 10240-byte ` +
        'CloudFront Functions limit, so it cannot be published.',
    );
    process.exit(1);
  }
  const publishedStale = !fs.existsSync(PUBLISHED_FILE) || fs.readFileSync(PUBLISHED_FILE, 'utf-8') !== published;

  if (next === current && !publishedStale) {
    if (!check) console.log(`CloudFront route table already up to date (published copy ${size} bytes).`);
    return;
  }

  if (check) {
    if (next !== current) {
      console.error(
        'CloudFront function route table is STALE — it no longer matches ' +
          'src/app/routes.tsx and the prerender manifest.\n' +
          'A route missing from that table returns a hard 404 in production.',
      );
    }
    if (publishedStale) console.error(`${path.relative(ROOT, PUBLISHED_FILE)} is STALE — it no longer matches its source.`);
    console.error('Run: node scripts/generate-cloudfront-function.cjs');
    process.exit(1);
  }

  if (next !== current) {
    fs.writeFileSync(FUNCTION_FILE, next);
    console.log(
      `CloudFront route table regenerated: ${patternCount} patterns ` +
        `(plus the root, special-cased in the function), ${shellCount} with no prerendered file.`,
    );
  }
  if (publishedStale) {
    fs.writeFileSync(PUBLISHED_FILE, published);
    console.log(`${path.relative(ROOT, PUBLISHED_FILE)} regenerated: ${size} bytes (limit 10240).`);
  }
}

/* Staging's two functions were generated here from production's until the staging stack was removed
   (2026-12-09). */

/*
 * `verify-cloudfront-404.mjs` imports the parser rather than keeping its own.
 *
 * That is deliberate, and it is NOT the shared-oracle problem Codex raised:
 * two hand-written parsers of the same file drift, and the second one being
 * subtly different is how a guard passes while the real thing is wrong. The
 * verifier's independence comes instead from cross-checking the shipped route
 * table against the SITEMAP and the prerender MANIFEST — both produced by
 * different generators from different sources — plus the pathless-Route throw
 * above, which turns an unreadable route into a build failure rather than a
 * silent omission.
 */
module.exports = { collectRoutePaths, routeTagProps };

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
