#!/usr/bin/env node
/**
 * Guard for the unknown-URL 404 added to the viewer-request function on
 * 2026-08-08.
 *
 * The failure this exists to catch is NOT the one being fixed. It is the
 * opposite: the function now decides, before CloudFront ever reaches S3,
 * whether a path is a page at all — so a route missing from its generated
 * table returns a hard 404 to real users. That is strictly worse than the
 * soft-404 it replaces, and it would be invisible on a deploy because nothing
 * else in the build touches this file.
 *
 * So every case here is derived rather than typed: every route in
 * src/app/routes.tsx (with parameters filled), and every prerendered key in
 * the build manifest. A route added tomorrow is covered tomorrow.
 *
 * Usage:
 *   node scripts/verify-cloudfront-404.mjs
 *   node scripts/verify-cloudfront-404.mjs --counterfactual
 *
 * `--counterfactual` empties the route table and asserts the suite then FAILS.
 * `--counterfactual-shell` empties the SHELL list (routes with no prerendered
 * file, served /index.html so the CSP is added) and asserts the same.
 * A guard that passes in both directions proves nothing, which this project
 * has now written down three times.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FUNCTION_FILE = path.join(ROOT, 'deploy/cloudfront-canonical-function.published.js'); // what is published (2026-11-13)
const MANIFEST = path.join(ROOT, 'dist/_routes/manifest.tsv');

const counterfactualShell = process.argv.includes('--counterfactual-shell');
const counterfactual = process.argv.includes('--counterfactual') || counterfactualShell;

let source = fs.readFileSync(FUNCTION_FILE, 'utf-8');
if (counterfactualShell) {
  source = source.replace(/var SHELL = '[^']*'/, "var SHELL = ''");
} else if (counterfactual) {
  source = source.replace(/var ROUTES = '[^']*'/, "var ROUTES = ''");
}
const handler = new Function(`${source}\nreturn handler;`)();

/** Build the event shape CloudFront passes a viewer-request function. */
function call(uri, { host = 'www.chessplaybook.com', proto = 'https', querystring = {}, country } = {}) {
  const out = handler({
    request: {
      uri,
      querystring,
      headers: {
        host: { value: host },
        'cloudfront-forwarded-proto': { value: proto },
        ...(country ? { 'cloudfront-viewer-country': { value: country } } : {}),
      },
    },
  });
  if (out && typeof out.statusCode === 'number') {
    return { kind: out.statusCode === 404 ? '404' : String(out.statusCode), response: out };
  }
  return { kind: 'pass', request: out };
}

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
}

/* ---------------------------------------------------------------- routes */

/*
 * The generator's parser, imported rather than reimplemented.
 *
 * Codex raised the shared-oracle risk — a guard that parses with the same code
 * as the thing it guards cannot catch a parse bug. The answer is not a second
 * hand-written parser, which would drift and give false confidence; it is to
 * check the shipped table against sources that have nothing to do with
 * routes.tsx. Those are the SITEMAP and prerender MANIFEST cross-checks below,
 * plus the generator's own refusal to emit when a `<Route>` has no readable
 * path.
 */
const { collectRoutePaths } = createRequire(import.meta.url)(
  './generate-cloudfront-function.cjs',
);
const routePaths = collectRoutePaths();

/**
 * Parameter values chosen to be realistic rather than convenient: a champion
 * slug, a game index, a username. A value containing a dot would be treated as
 * a file by design, so none is used here.
 */
const SAMPLE = {
  ':name': 'gukesh',
  ':gameIndex': '12',
  ':slug': 'round-5',
  ':roundId': '9',
  ':gameId': '3',
  ':username': 'someplayer',
};

/*
 * WHICH URI REACHES S3 (2026-11-13). A page with a prerendered file must keep
 * its URI, or it loses its own title, description and canonical to the
 * homepage's. A page with none must be rewritten to its own app shell,
 * /shell-<pattern>.html (2026-12-10; before, /index.html, the homepage's head):
 * through the 403 error path it shipped with no CSP, and no route may be served
 * index.html at all. The expectation comes from the
 * MANIFEST, not from the function's SHELL list, so a wrong list fails here.
 */
const manifestKeys = fs.existsSync(MANIFEST)
  ? fs
      .readFileSync(MANIFEST, 'utf-8')
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => '/' + line.split('\t')[1])
  : null;
const prerendered = new Set(manifestKeys ?? []);

/* A route pattern some prerendered file matches is not in SHELL, so an UNKNOWN value of it keeps its URI and takes the
   error path (the function's own rule: /champions/nobody/games "is not a real page"). Until game 1's recap
   (2026-11-24) every such pattern's sample happened to be prerendered; /news/world-championship-2026/round-5 is not. */
function patternOf(routePath) {
  return routePath.replace(/^\//, '').replace(/:[A-Za-z0-9_]+/g, ':').split('/');
}
function hasPrerenderedPage(routePath) {
  const a = patternOf(routePath);
  return [...prerendered].some((key) => {
    const b = key.replace(/^\//, '').split('/');
    return a.length === b.length && a.every((seg, i) => seg === ':' || seg === b[i]);
  });
}

function expectedUri(url, routePath) {
  // The homepage is served from its own prerendered object (P2, generate-route-html.cjs), not index.html.
  if (url === '/') return '/home.html';
  if (prerendered.has(url)) return url;
  return hasPrerenderedPage(routePath) ? url : appShellOf(routePath);
}

/* 2026-12-10: every route with no prerendered page has its own file (generate-route-html.cjs APP_SHELLS). */
function appShellOf(routePath) {
  return '/shell-' + patternOf(routePath).join('-').replace(/:/g, 'x') + '.html';
}

/* A route kept only to redirect in the app: the function answers it with a 301 (checked below), so it never passes. */
const REDIRECTED = new Set(['/champions']);
/* #903: a shared puzzle's link with a puzzle id is answered by the function itself (its link preview, then on to the
   puzzle), checked below; an id it does not draw still passes to the route's app shell. */
const ANSWERED = new Set(['/puzzle/:id']);

for (const routePath of routePaths) {
  if (REDIRECTED.has(routePath)) continue;
  const concrete = ANSWERED.has(routePath) ? routePath.replace(/:[A-Za-z0-9_]+/g, 'x_y') : routePath.replace(/:[A-Za-z0-9_]+/g, (p) => SAMPLE[p] ?? 'sample');
  const { kind, request } = call(concrete);
  check(`route ${routePath} -> ${concrete}`, kind === 'pass', `got ${kind}, expected pass-through`);
  if (kind === 'pass' && manifestKeys) {
    const want = expectedUri(concrete, routePath);
    check(`route ${concrete} reaches S3 as ${want}`, request.uri === want, `got ${request.uri}`);
    // No fallback (2026-12-10): no route is served index.html, and the app shell it is served exists.
    check(`route ${concrete} is not served index.html`, request.uri !== '/index.html', `got ${request.uri}`);
    if (want.startsWith('/shell-')) {
      check(`app shell ${want} is built`, fs.existsSync(path.join(ROOT, 'dist', want)), 'missing from dist');
    }
  }
}

{
  /* #903: the shared puzzle's preview page: 200, noindex, its own picture, the one script allowed by hash. */
  const out = handler({ request: { uri: '/puzzle/gHcyb', querystring: {}, headers: { host: { value: 'www.chessplaybook.com' } } } });
  const html = out?.body?.data ?? '';
  check('shared puzzle /puzzle/gHcyb is answered 200', out?.statusCode === 200, `got ${out?.statusCode}`);
  check('shared puzzle names its picture', html.includes('content="https://api.chessplaybook.com/api/share/puzzle/gHcyb.png"'), 'og:image missing');
  check('shared puzzle is noindex', out?.headers?.['x-robots-tag']?.value === 'noindex' && html.includes('content="noindex"'), 'no noindex');
  const script = /<script>(.*?)<\/script>/.exec(html)?.[1] ?? '';
  const hash = (await import('node:crypto')).createHash('sha256').update(script).digest('base64');
  check('shared puzzle script matches its CSP hash', script !== '' && (out?.headers?.['content-security-policy']?.value ?? '').includes(`'sha256-${hash}'`), 'hash differs');
}

/* ------------------------------------------------------------- manifest */

if (manifestKeys) {
  for (const key of manifestKeys) {
    const { kind, request } = call(key);
    check(`prerendered ${key}`, kind === 'pass', `got ${kind}, expected pass-through`);
    check(`prerendered ${key} keeps its own file`, request?.uri === key, `got ${request?.uri}`);
  }
} else {
  check('manifest present', false, `${path.relative(ROOT, MANIFEST)} missing — run npm run build`);
}

/* ---------------------------------------------------------------- assets */

const ASSETS = [
  '/assets/index-CJ7abc12.js',
  '/assets/index-CJ7abc12.css',
  '/assets/players/players_list.json',
  '/stockfish/stockfish-17.1-lite-single.wasm',
  '/fonts/fonts.css',
  '/robots.txt',
  '/sitemap.xml',
  '/sw.js',
  '/favicon.ico',
  '/chess-queen-icon.png',
  '/placeholder.svg',
];
for (const asset of ASSETS) {
  const { kind, request } = call(asset);
  check(`asset ${asset}`, kind === 'pass', `got ${kind}, expected pass-through`);
  check(`asset ${asset} is not rewritten`, request?.uri === asset, `got ${request?.uri}`);
}

/* The root goes to its own prerendered object; a shell page's query string is left alone. */
{
  const root = call('/');
  check('root is served from its prerendered object', root.request?.uri === '/home.html', `got ${root.request?.uri}`);
  const homeFile = call('/home.html');
  check('/home.html asked for directly is a 404, not a duplicate homepage', homeFile.kind === '404', `got ${homeFile.kind}`);
  // #416: a shared game is served its own shell; the shell asked for directly is a 404, and /game alone is no page.
  const shared = call('/game/4c394303-d5b2-4b21-8e64-7091651f0f9c');
  check('a shared game is served its own shell', shared.request?.uri === '/shell-game-x.html', `got ${shared.kind} ${shared.request?.uri}`);
  check('/shell-game-x.html asked for directly is a 404', call('/shell-game-x.html').kind === '404');
  check('/game with no id is a 404', call('/game').kind === '404');
  // 2026-12-08: a player's profile is served player-shell.html (noindex in the served HTML), its name as it arrives.
  const player = call('/player/Rishabh%20Pandey');
  check('a player profile is served its own shell', player.request?.uri === '/shell-player-x.html', `got ${player.kind} ${player.request?.uri}`);
  check('/shell-player-x.html asked for directly is a 404', call('/shell-player-x.html').kind === '404');
  check('/player with no name is a 404', call('/player').kind === '404');
  // 2026-12-11 (SEO audit): a name with a dot was read as a file and answered 404.
  for (const name of ['P.S%20Sriharini', 'a.b', 'j.doe.html']) {
    const dotted = call(`/player/${name}`);
    check(`/player/${name} (a dot in the name) is served the player shell`, dotted.request?.uri === '/shell-player-x.html', `got ${dotted.kind} ${dotted.request?.uri}`);
  }
  const qs = call('/player/someplayer', { querystring: { tab: { value: 'games' } } });
  check(
    'a shell page keeps its query string',
    qs.request?.uri === '/shell-player-x.html' && qs.request.querystring.tab?.value === 'games',
    JSON.stringify(qs.request),
  );
  const plain = call('/profile', { querystring: { tab: { value: 'games' } } });
  check('an account page is served its own shell', plain.request?.uri === '/shell-profile.html', `got ${plain.kind} ${plain.request?.uri}`);
  const challenge = call('/champion-challenge/fischer');
  check('a Challenge session is served its own shell', challenge.request?.uri === '/shell-champion-challenge-x.html', `got ${challenge.kind} ${challenge.request?.uri}`);
}

/* ------------------------------------------ sitemap, an independent oracle */

/*
 * Every sitemapped URL must be a route this function recognises.
 *
 * This is the only check here that does NOT derive from routes.tsx, so it is
 * the only one that survives the parser above being wrong. The sitemap comes
 * from generate-sitemap.cjs via route-meta.json — a different generator, a
 * different source — and a URL Google is being asked to crawl that the edge
 * answers with 404 is the worst outcome this whole change could produce.
 */
const SITEMAP = path.join(ROOT, 'dist/sitemap.xml');
if (fs.existsSync(SITEMAP)) {
  /*
    The sitemap's origin is whatever `SITE_URL` the build used (#34), so the
    prefix to strip cannot be hardcoded. It was, and a staging build fed this
    checker full URLs as if they were paths: 63 of them 404'd and it reported
    159/222 against a build with nothing wrong.

    The FUNCTION is still exercised against the production host below - it is
    the production CloudFront function, and testing it against a staging host
    would prove nothing about what is deployed.
  */
  const origin = (process.env.SITE_URL || 'https://www.chessplaybook.com').replace(/\/$/, '');
  const urls = [...fs.readFileSync(SITEMAP, 'utf-8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].replace(origin, ''))
    .map((p) => (p === '' ? '/' : p));
  for (const url of urls) {
    const { kind } = call(url);
    check(`sitemapped ${url}`, kind === 'pass', `got ${kind}, expected pass-through`);
  }
} else {
  check('sitemap present', false, 'dist/sitemap.xml missing — run npm run build');
}

/* ------------------------------------------------------------- mixed case */

/*
 * REACT ROUTER MATCHES CASE-INSENSITIVELY BY DEFAULT, so /Puzzles rendered the
 * puzzles page before this function existed. The first version compared
 * literal segments exactly and turned every mixed-case real URL into a hard
 * 404 — found by a Codex review, confirmed on production (/Puzzles, /Explain,
 * /News and /Play-Online were all 404). They must redirect, not 404, and not
 * merely pass through: serving them at 200 is the homepage-meta soft duplicate
 * the /champions rule was added to kill in 2026-07-27.
 */
const MIXED_CASE = [
  ['/Puzzles', '/puzzles'],
  ['/Explain', '/explain'],
  ['/News', '/news'],
  ['/Play-Online', '/play-online'],
  ['/PUZZLES/PLAN', '/puzzles/plan'],
  ['/Champions/List', '/champions/list'],
  ['/News/Candidates-2026', '/news/candidates-2026'],
];
for (const [from, to] of MIXED_CASE) {
  const { response } = call(from);
  check(
    `mixed case ${from} -> 301 ${to}`,
    response?.statusCode === 301 &&
      response.headers.location.value === `https://www.chessplaybook.com${to}`,
    `got ${response?.statusCode} ${response?.headers?.location?.value ?? ''}`,
  );
}

/*
 * ONE PAGE FOR THE CHAMPIONS (2026-12-09): /champions, in any form, answers ONE 301 to /champions/list, the query kept.
 * The list itself and the champion pages under /champions/ are not touched.
 */
for (const [from, opts] of [['/champions', {}], ['/champions/', {}], ['/Champions', {}], ['/champions/index.html', {}],
  ['/champions', { querystring: { tab: { value: 'x' } } }]]) {
  const { response } = call(from, opts);
  const want = 'https://www.chessplaybook.com/champions/list' + (opts.querystring ? '?tab=x' : '');
  check(`${from}${opts.querystring ? '?tab=x' : ''} -> 301 /champions/list`,
    response?.statusCode === 301 && response.headers.location.value === want,
    `got ${response?.statusCode} ${response?.headers?.location?.value ?? ''}`);
}
for (const keep of ['/champions/list', '/champions/fischer', '/champions/carlsen', '/champions/tal/games', '/champions/tal/best-games']) {
  const { kind } = call(keep);
  check(`${keep} is not redirected`, kind === 'pass', `got ${kind}`);
}
{
  const { response } = call('/champions', { host: 'chessplaybook.com' });
  check('apex /champions -> one 301 to www /champions/list',
    response?.statusCode === 301 && response.headers.location.value === 'https://www.chessplaybook.com/champions/list',
    `got ${response?.statusCode} ${response?.headers?.location?.value ?? ''}`);
}

/*
 * A PARAMETER IS DATA, NOT PATH VOCABULARY. Lowercasing a username would break
 * the lookup, so only literal segments are canonicalised.
 */
{
  const { kind, request } = call('/player/SomeUser');
  check('parameter case is preserved', kind === 'pass', `got ${kind}`);
  const mixed = call('/Player/SomeUser');
  check(
    'literal lowercased, parameter untouched',
    mixed.response?.headers?.location?.value ===
      'https://www.chessplaybook.com/player/SomeUser',
    mixed.response?.headers?.location?.value ?? `got ${mixed.kind}`,
  );
}

/* --------------------------------------------------------------- unknown */

const UNKNOWN = [
  '/this-page-does-not-exist-abc123',
  '/foo/bar',
  '/champions/gukesh/nope',
  '/champions/gukesh/games/12/extra',
  '/news/no-such-article',
  '/puzzles/nope',
  '/wp-admin',
  '/.env',
  '/dev/explainer-card',
  '/dev/session-states',
  // Document extensions are not assets. Exempting anything with a dot handed
  // these the SPA shell at 200 — the defect this function exists to remove,
  // on the URLs a migrating site is most likely to be linked at.
  '/old-page.html',
  '/news/nope.html',
  '/index.php',
  '/admin.aspx',
];
for (const url of UNKNOWN) {
  const { kind } = call(url);
  check(`unknown ${url}`, kind === '404', `got ${kind}, expected 404`);
}

/* The address families removed on 10 Dec 2026 (one page per collection) answer 410 Gone (SEO plan D1, owner D5):
   a game opens over its list, a round or game over its hub, after `#`. Same page and headers as the 404. */
const GONE = [
  '/champions/fischer/games/5',
  '/champions/carlsen/best-games/7',
  '/world-championship-2026/game-12',
  '/candidates-2026/round-1',
  '/world-cup-2025/final',
  '/live-game/abcd1234/efgh5678',
  '/champions/Fischer/games/5', // capitalised: lowercased first, then gone
];
for (const url of GONE) {
  const { kind, response } = call(url);
  check(`removed ${url} is 410`, kind === '410', `got ${kind}, expected 410`);
  check(`removed ${url} carries noindex and its own CSP`,
    /noindex/i.test(response?.headers?.['x-robots-tag']?.value ?? '') &&
      (response?.headers?.['content-security-policy']?.value ?? '').includes("default-src 'none'"), '');
}
// The hubs and lists themselves are pages, never gone.
for (const url of ['/champions/fischer/games', '/champions/fischer/best-games', '/world-championship-2026', '/candidates-2026', '/world-cup-2025']) {
  check(`${url} is not gone`, call(url).kind !== '410', `got ${call(url).kind}`);
}

/* -------------------------------------------------- the 404 response body */

{
  const { response } = call('/definitely-not-a-page');
  const html = response?.body?.data ?? '';
  check('404 status', response?.statusCode === 404, `got ${response?.statusCode}`);
  check('404 is html', response?.headers?.['content-type']?.value?.includes('text/html'), '');
  check('404 carries noindex meta', /name="robots"[^>]*noindex/i.test(html), '');
  check('404 carries x-robots-tag', /noindex/i.test(response?.headers?.['x-robots-tag']?.value ?? ''), '');
  // The viewer-RESPONSE CSP function never runs on a generated response, so
  // this page has to carry its own or it ships with none at all.
  const csp = response?.headers?.['content-security-policy']?.value ?? '';
  check('404 carries its own CSP', csp.includes("default-src 'none'"), csp || '(absent)');
  check('404 CSP forbids scripts', !/script-src/.test(csp), csp);
  check('404 has its own title', /<title>Page not found/i.test(html), '');
  check(
    '404 does NOT claim a canonical',
    !/rel=["']canonical["']/i.test(html),
    'a canonical on a 404 is the defect being removed',
  );
  check(
    '404 does not carry the homepage title',
    !/Play, Solve,? (and )?Understand Chess/i.test(html),
    '',
  );
}

/* ------------------------------------------------- canonicalisation still works */

{
  const indexHtml = call('/index.html');
  check(
    '/index.html still 301s to /',
    indexHtml.response?.statusCode === 301 &&
      indexHtml.response.headers.location.value === 'https://www.chessplaybook.com/',
    JSON.stringify(indexHtml.response?.headers?.location),
  );

  const upper = call('/champions/Gukesh/games');
  check(
    'capitalised champion path still 301s, not 404s',
    upper.response?.statusCode === 301 &&
      upper.response.headers.location.value ===
        'https://www.chessplaybook.com/champions/gukesh/games',
    JSON.stringify(upper.response?.headers?.location),
  );

  const apex = call('/explain', { host: 'chessplaybook.com' });
  check(
    'apex still 301s to www',
    apex.response?.statusCode === 301 &&
      apex.response.headers.location.value === 'https://www.chessplaybook.com/explain',
    JSON.stringify(apex.response?.headers?.location),
  );

  const trailing = call('/explain/');
  check(
    'trailing slash still 301s',
    trailing.response?.statusCode === 301 &&
      trailing.response.headers.location.value === 'https://www.chessplaybook.com/explain',
    JSON.stringify(trailing.response?.headers?.location),
  );

  const qs = call('/puzzles', { querystring: { theme: { value: 'fork' } } , host: 'chessplaybook.com' });
  check(
    'query string survives the redirect',
    qs.response?.headers?.location?.value === 'https://www.chessplaybook.com/puzzles?theme=fork',
    JSON.stringify(qs.response?.headers?.location),
  );

  // A junk URL should cost ONE round trip, not a 301 into a 404.
  const junkTrailing = call('/no-such-page/', { host: 'chessplaybook.com', proto: 'http' });
  check(
    'junk URL 404s directly instead of redirecting first',
    junkTrailing.response?.statusCode === 404,
    `got ${junkTrailing.response?.statusCode}`,
  );
}

/* ------------------------------------- /premium for two-card countries */

/*
 * SEO audit, 2026-12-01: /premium is served from premium-2cards.html to a country shown two plan cards, so the room
 * held while the prices load is the right one. Checked against the page's own price code for EVERY country Paddle
 * sells in (not the generator's list), plus no country, an unknown one, and the file named directly (a 404).
 */
{
  const { priceFor } = await import(new URL('../src/features/premium/countryPrices.js', import.meta.url).href);
  const { mergedLocalPrices } = await import(new URL('../src/features/premium/stripeLocalPrices.js', import.meta.url).href);
  const req = createRequire(import.meta.url);
  const local = mergedLocalPrices(req('../src/config/premium-local-prices.json').prices, req('../src/config/stripe-local-prices.json').prices);
  const lists = req('../src/config/premium-full-price-countries.json');
  const { supported } = req('../src/config/paddle-supported-countries.json');
  let wrong = [];
  for (const cc of supported) {
    const two = priceFor(cc, 'monthly', local, lists, supported) === null;
    const got = call('/premium', { country: cc });
    const want = two ? '/premium-2cards.html' : '/premium';
    if (got.kind !== 'pass' || got.request.uri !== want) wrong.push(`${cc}: ${got.request?.uri ?? got.kind}, want ${want}`);
  }
  check(`/premium file per country (${supported.length} countries)`, wrong.length === 0, wrong.slice(0, 5).join('; '));
  const india = call('/premium', { country: 'IN' });
  check('/premium in India is the two-card file', india.kind === 'pass' && india.request.uri === '/premium-2cards.html');
  for (const [label, country] of [['no country', undefined], ['US', 'US'], ['an unknown code', 'XX']]) {
    const r = call('/premium', { country });
    check(`/premium with ${label} is the three-card file`, r.kind === 'pass' && r.request.uri === '/premium');
  }
  check('/premium-2cards.html named directly is a 404', call('/premium-2cards.html', { country: 'IN' }).kind === '404');

  /* The two built files differ by the one attribute and nothing else (title, canonical, JSON-LD, text). */
  const three = path.join(ROOT, 'dist/_routes/premium');
  const twoFile = path.join(ROOT, 'dist/premium-2cards.html');
  if (fs.existsSync(three)) {
    const a = fs.readFileSync(three, 'utf-8');
    const b = fs.existsSync(twoFile) ? fs.readFileSync(twoFile, 'utf-8') : null;
    check('dist/premium-2cards.html is /premium with data-premium-cards="2" and nothing else',
      b !== null && b === a.replace(/<html\b/, '<html data-premium-cards="2"') && b !== a);
  }
}

/* ---------------------------------------------------------------- report */

const passed = results.filter((r) => r.ok).length;
for (const r of results) {
  if (!r.ok) console.error(`  FAIL  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
const line = `verify-cloudfront-404: ${passed}/${results.length}`;

if (counterfactual) {
  if (passed === results.length) {
    console.error(
      `${line}\nCOUNTERFACTUAL FAILED: the suite passes with an EMPTY ${counterfactualShell ? 'SHELL list' : 'route table'}, ` +
        'so it does not actually test it.',
    );
    process.exit(1);
  }
  console.log(
    `${line} — counterfactual OK: emptying the ${counterfactualShell ? 'SHELL list' : 'route table'} breaks ` +
      `${results.length - passed} check(s), as it must.`,
  );
  process.exit(0);
}

console.log(line);
if (passed !== results.length) process.exit(1);
