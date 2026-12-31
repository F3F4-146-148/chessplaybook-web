/*
 * Canonical-URL + unknown-URL viewer-request function.
 *
 * ONE 301 to the one canonical form, never a chain: https, www only, no
 * trailing slash (except root), /index.html and <path>/index.html stripped,
 * /champions/* lowercased, and every other route's LITERAL segments lowercased
 * (see canonicalRoute). Each rule replaced a 200 soft-duplicate serving the
 * homepage's title and canonical.
 *
 * AND IT ANSWERS UNKNOWN URLS WITH A REAL 404 (2026-08-08).
 *
 * The distribution maps BOTH 403 and 404 to /index.html at status 200. That is
 * the SPA fallback and it must stay — several real routes have no prerendered
 * S3 object and depend on it (/player/:username,
 * /champions/:name/games/:gameIndex, /candidates-2026/:slug,
 * /world-cup-2025/:slug, /live-game/:roundId/:gameId). The cost was that a
 * NONEXISTENT url answered 200 with the homepage's meta, corrected to
 * `noindex` only by React, client-side — so only a JS-rendering crawler saw
 * it. Same served-versus-rendered divergence as the 2026-07-28 four-month
 * invisibility, pointing the other way.
 *
 * This is the only layer that knows the site's routes, so it is the only one
 * that can tell an unknown URL from a real route with no file:
 *
 *   - a path with a non-document extension is never judged (S3 answers it);
 *   - a path matching a route passes through, prerendered or not;
 *   - anything else gets a generated 404.
 *
 * AND A ROUTE WITH NO PRERENDERED FILE IS SERVED ITS OWN APP SHELL BY THIS
 * FUNCTION (2026-11-13; one file per route pattern since 2026-12-10, see
 * shellFile below), not by the error path. Through the 403 -> /index.html custom
 * error response the page reached the browser with NO Content-Security-Policy:
 * CloudFront does not run the viewer-response function (ChessPlaybook-CSP) on
 * an error response, so /profile, /login, /signup, /player/:username and the
 * rest went out with HSTS (the response-headers policy) and nothing else
 * (measured on production, "X-Cache: Error from cloudfront"). Rewriting the
 * request makes S3 answer 200 with the same object, so the CSP is added. The
 * SHELL list is those route patterns no prerendered file matches. A
 * prerendered pattern with an unknown parameter (/champions/nobody/games)
 * still takes the error path: it is not a real page.
 *
 * THE ROUTE TABLE IS GENERATED from src/app/routes.tsx by
 * scripts/generate-cloudfront-function.cjs, re-checked by `npm run build`. Do
 * not edit it by hand: a route missing from it is a hard 404 on a working
 * page, which is worse than the bug this fixes.
 */

// --- BEGIN GENERATED ROUTE TABLE (scripts/generate-cloudfront-function.cjs) ---
var ROUTES = 'analysis auth/callback candidates-2026 champion-challenge champion-challenge/: champions champions/:/best-games champions/:/games champions/blitz champions/carlsen champions/fischer champions/list champions/rapid champions/sindarov champions/stories contact courses-and-books credits events/: explain forgot-password game-history game-review game-review/game game/: guides guides/blunder-mistake-inaccuracy guides/review-chess-com-games-free guides/what-is-a-good-accuracy-in-chess leaderboard live-events login membership news news/candidates-2026 news/candidates-2026-conclusion news/candidates-2026-round-1 news/candidates-2026-round-3 news/candidates-2026-women news/sindarov-gukesh-head-to-head news/vaishali-ju-wenjun-title-match news/world-championship-2026-conclusion news/world-championship-2026-geneva news/world-championship-2026/: news/world-rapid-blitz-2026-preview news/world-rapid-blitz-2026/: openings play play-online player/: premium privacy profile puzzle/: puzzles puzzles/from-games puzzles/plan puzzles/progress refund-policy reminders reset-password set-password signup tata-steel-chess-tournament tata-steel-chess-tournament/history terms verify-email world-championship-2026 world-championship-cycle world-cup-2025 world-rapid-blitz-championship'.split(' ');
var SHELL = 'auth/callback champion-challenge/: champions forgot-password game-history game/: login player/: profile puzzle/: reset-password signup verify-email'.split(' ');
var TWO_CARDS = 'AG AI AL AM AO AR AS AW AZ BA BB BD BF BI BJ BO BQ BR BS BT BV BW BZ CC CG CI CK CL CM CN CO CR CV CW CX DJ DM DO DZ EC EG EH ER ET FJ FK FM GA GD GE GH GM GN GQ GS GT GW GY HM HN ID IN IO IQ JM JO KE KG KH KI KM KN KZ LA LB LC LK LR LS MA MD ME MG MH MK MN MP MR MS MU MV MW MX MY MZ NA NC NE NF NG NP NR NU PA PE PF PG PH PK PN PS PW PY RS RW SB SC SH SL SN SR ST SV SX SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TZ UA UG UM UY UZ VC VG VN VU WF WS XK ZA ZM';
// --- END GENERATED ROUTE TABLE ---

/*
 * EVERY APP PAGE HAS A FILE OF ITS OWN (2026-12-10). A route with no
 * prerendered page is served /shell-<pattern>.html, written by
 * generate-route-html.cjs (shellFileName, the same naming): its own title,
 * noindex, no canonical, no WebSite block. Before, all of them were served
 * /index.html, the homepage's head, and reached crawlers as copies of the
 * homepage. The build fails if a SHELL pattern has no file.
 */
function shellFile(uri) {
  for (var i = 0; i < SHELL.length; i++) {
    if (matchTable([SHELL[i]], uri) !== null) {
      return '/shell-' + SHELL[i].split('/').join('-').replace(/:/g, 'x') + '.html';
    }
  }
  return null;
}

/*
 * Inlined because a viewer-request function can only GENERATE a response, not
 * fetch one. That is the deliberate cost: static HTML in the site's palette,
 * not the React NotFound screen with its navigation. Carries `noindex` and,
 * deliberately, NO canonical — a homepage canonical on a nonexistent URL is
 * the defect being removed.
 */
var NOT_FOUND_HTML =
  '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<meta name="robots" content="noindex,follow">' +
  '<meta name="theme-color" content="#080f17">' +
  '<title>Page not found | Chess Playbook</title><style>' +
  'html,body{margin:0;height:100%}' +
  'body{background:hsl(212 48% 6%);color:hsl(36 55% 94%);' +
  'font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
  'display:flex;align-items:center;justify-content:center;padding:24px}' +
  'main{max-width:32rem;text-align:center}' +
  '.n{font-size:3rem;font-weight:700;color:hsl(36 78% 62%);margin:0}' +
  'h1{font-size:1.5rem;margin:.5rem 0 1rem}' +
  'p.m{color:hsl(30 8% 72%);margin:0 0 1.75rem}' +
  'a{display:inline-block;padding:.6rem 1.25rem;border-radius:.375rem;' +
  'background:hsl(36 78% 62%);color:hsl(212 48% 6%);font-weight:600;' +
  'text-decoration:none}' +
  '</style></head><body><main>' +
  '<p class="n">404</p><h1>This page does not exist</h1>' +
  '<p class="m">The address may be mistyped, or the page may have moved.</p>' +
  '<a href="https://www.chessplaybook.com/">Go to the home page</a>' +
  '</main></body></html>';

/*
 * Returns the CANONICAL form of a known route, or null if it is not a route.
 * Segment matching, not regex, so it needs nothing beyond String.split. ':' is
 * a wildcard; an empty segment never matches, so '/champions//games' is not a
 * route.
 *
 * LITERAL SEGMENTS MATCH CASE-INSENSITIVELY AND COME BACK LOWERCASED. React
 * Router matches case-insensitively by default, so /Puzzles rendered the
 * puzzles page before this function existed; the first version compared
 * literals exactly and hard-404'd every mixed-case real URL. Caught by a Codex
 * review, confirmed on production (/Puzzles, /Explain, /News, /Play-Online).
 * They 301 rather than merely pass, because serving them at 200 is the
 * homepage-meta duplicate the /champions rule was added to kill.
 *
 * PARAMETERS KEEP THEIR CASE — a username or slug is data, not vocabulary, and
 * lowercasing /player/SomeUser would break the lookup. /champions/:name is the
 * exception, handled above by the older whole-path rule, because those slugs
 * really are lowercase.
 */
function canonicalRoute(uri) {
  if (uri === '/') return '/';
  return matchTable(ROUTES, uri);
}

/* The canonical form of uri if a pattern in table matches it, else null. */
function matchTable(table, uri) {
  var parts = uri.split('/'); // leading '' because uri starts with '/'
  var depth = parts.length - 1;

  for (var i = 0; i < table.length; i++) {
    var pattern = table[i].split('/');
    if (pattern.length !== depth) continue;

    var ok = true;
    var out = '';
    for (var j = 0; j < pattern.length; j++) {
      var segment = parts[j + 1];
      if (segment === '') { ok = false; break; }
      if (pattern[j] === ':') { out += '/' + segment; continue; }
      if (pattern[j] !== segment.toLowerCase()) { ok = false; break; }
      out += '/' + pattern[j];
    }
    if (ok) return out;
  }
  return null;
}

/**
 * A request for a file, not a page. Route paths never contain a dot (but a
 * player's name may: /player/P.S%20Sriharini answered 404 until 2026-12-11, so
 * nothing under /player/ is a file), so every
 * asset reaches S3 without the route table knowing about any of them — while
 * the per-route prerendered objects, deliberately EXTENSIONLESS, are judged as
 * routes. Two things a dot does NOT exempt, because both would otherwise get
 * the SPA shell at 200, which is the defect being removed:
 *
 *   - a LEADING dot (/.env and the rest of the scanner vocabulary);
 *   - a DOCUMENT extension — /old-page.html is not an asset, it is a
 *     nonexistent page wearing an extension. This site has never served a
 *     .html URL except /index.html, rewritten above.
 */
var DOC_EXT = '|html|htm|php|asp|aspx|jsp|cgi|shtml|';

function looksLikeFile(uri) {
  if (uri.indexOf('/player/') === 0) return false;
  var last = uri.slice(uri.lastIndexOf('/') + 1);
  var dot = last.lastIndexOf('.');
  if (dot < 1) return false;
  return DOC_EXT.indexOf('|' + last.slice(dot + 1).toLowerCase() + '|') === -1;
}

// The removed families: a champion's single game or best game, a match game's page, a tournament's round or game,
// a live game. Patterns, not a list.
var GONE = /^\/(champions\/[a-z-]+\/(games|best-games)\/\d+|world-championship-2026\/game-\d+|candidates-2026\/[^\/]+|world-cup-2025\/[^\/]+|live-game\/[^\/]+\/[^\/]+)$/;

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var host = request.headers.host ? request.headers.host.value : 'www.chessplaybook.com';
  // No protocol check (removed 2026-11-13): the distribution's viewer protocol policy is redirect-to-https, so
  // CloudFront answers http itself before this function runs (measured: "X-Cache: Redirect from cloudfront", the
  // path's case untouched), and the forwarded-proto header this read was never given to the function.

  // The visitor's country, for the Premium page's price before checkout is live (#261): CloudFront's own
  // geolocation of the request, answered here as a tiny JSON. Never cached, nothing stored, no cookie.
  if (uri === '/geo.json') {
    var cc = request.headers['cloudfront-viewer-country'];
    return {
      statusCode: 200,
      statusDescription: 'OK',
      headers: {
        'content-type': { value: 'application/json' },
        'cache-control': { value: 'no-store' },
        'x-robots-tag': { value: 'noindex' }
      },
      body: { encoding: 'text', data: JSON.stringify({ country: cc ? cc.value : null }) }
    };
  }

  /*
    A SHARED PUZZLE (#903, owner 2026-12-13): /puzzle/<id> is the link Share sends. A chat app reads the preview from
    this page, so it is written here with the puzzle's own picture (drawn by the API, the puzzle's board on the
    challenge card); a person is sent on to the puzzle at once by its one script (a crawler runs none). Kept to ids
    the API draws; anything else goes on to the app shell, the challenge card without the board.
  */
  var shared = host === 'www.chessplaybook.com' ? /^\/puzzle\/([A-Za-z0-9]{3,12})$/.exec(uri) : null;
  if (shared) {
    var pid = shared[1];
    var t = 'Can you solve this chess puzzle?';
    var d = 'A friend solved it. Find the best move on Chess Playbook.';
    var img = 'https://api.chessplaybook.com/api/share/puzzle/' + pid + '.png';
    return {
      statusCode: 200,
      statusDescription: 'OK',
      headers: {
        'content-type': { value: 'text/html; charset=utf-8' },
        'cache-control': { value: 'max-age=3600' },
        'x-robots-tag': { value: 'noindex' },
        // Its own CSP, as the 404 page's (the CSP function does not see a generated response): the one script by hash.
        'content-security-policy': {
          value:
            "default-src 'none'; script-src 'sha256-dfVnjiN21ren8tYb3vv0ByEnCtHTbZg236AjWjEGmw4='; " +
            "base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
        }
      },
      body: {
        encoding: 'text',
        data: '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + t + '</title>' +
          '<meta name="robots" content="noindex"><meta name="description" content="' + d + '">' +
          '<meta property="og:type" content="website">' +
          '<meta property="og:url" content="https://www.chessplaybook.com/puzzle/' + pid + '">' +
          '<meta property="og:title" content="' + t + '"><meta property="og:description" content="' + d + '">' +
          '<meta property="og:image" content="' + img + '">' +
          '<meta property="og:image:width" content="900"><meta property="og:image:height" content="473">' +
          '<meta property="og:image:alt" content="The puzzle on a board, with the words Can you solve it?">' +
          '<meta name="twitter:card" content="summary_large_image">' +
          "<script>location.replace('/puzzles#id='+location.pathname.split('/')[2])</script></head>" +
          '<body><a href="/puzzles#id=' + pid + '">Open the puzzle</a></body></html>'
      }
    };
  }

  var canonicalUri = uri;

  // Strip /index.html anywhere, not just at the root. The original only
  // matched the exact string '/index.html', so /explain/index.html,
  // /champions/index.html and /news/index.html each served the SPA shell at
  // 200 with the homepage's title and canonical — crawlable duplicates of the
  // homepage sitting under every route.
  if (canonicalUri === '/index.html') {
    canonicalUri = '/';
  } else if (canonicalUri.length > 11 && canonicalUri.slice(-11) === '/index.html') {
    canonicalUri = canonicalUri.slice(0, -11);
  }

  // Lowercase champion paths only — asset paths elsewhere are case-sensitive.
  if (canonicalUri.substring(0, 11).toLowerCase() === '/champions/') {
    canonicalUri = canonicalUri.toLowerCase();
  }

  if (canonicalUri.length > 1 && canonicalUri.charAt(canonicalUri.length - 1) === '/') {
    canonicalUri = canonicalUri.slice(0, -1);
  }

  /*
   * Judged BEFORE the redirect, so a junk URL costs one round trip rather
   * than a 301 into a 404. A path with a file extension is never judged —
   * S3 answers it and a missing asset keeps its existing fallback.
   */
  if (!looksLikeFile(canonicalUri)) {
    var routed = canonicalRoute(canonicalUri);
    if (routed === null) {
      // 410 Gone for the address families removed on purpose on 10 Dec 2026 (one page per collection; owner D5, SEO
      // plan D1, 2026-12-11): Google treats both as removed and may drop a 410 a little sooner. Anything else unknown
      // stays a 404. Same page, same headers.
      var gone = GONE.test(canonicalUri);
      return {
        statusCode: gone ? 410 : 404,
        statusDescription: gone ? 'Gone' : 'Not Found',
        headers: {
          'content-type': { value: 'text/html; charset=utf-8' },
          'cache-control': { value: 'max-age=60' },
          'x-robots-tag': { value: 'noindex' },
          // Its own CSP: CloudFront skips the viewer-RESPONSE function when a
          // request function generates the response, so ChessPlaybook-CSP never
          // sees this page (measured on production — it shipped with HSTS and
          // the frame/type headers, and no CSP). Deliberately stricter than the
          // site policy: this page has no scripts, forms or external resources.
          'content-security-policy': {
            value:
              "default-src 'none'; style-src 'unsafe-inline'; " +
              "base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
          }
        },
        body: { encoding: 'text', data: NOT_FOUND_HTML }
      };
    }
    canonicalUri = routed;
  }

  // One page for the champions (2026-12-09): the old gallery address answers 301 to the list, query kept.
  if (canonicalUri === '/champions') canonicalUri = '/champions/list';

  if (host === 'www.chessplaybook.com' && canonicalUri === uri) {
    // A page with no prerendered file: its own app shell, fetched as a 200 so
    // the CSP function runs (see the header). A redirect is judged first.
    if (uri !== '/' && !looksLikeFile(uri)) {
      var appShell = shellFile(uri);
      if (appShell !== null) request.uri = appShell;
    }
    // The homepage has its own prerendered object (P2).
    if (uri === '/') request.uri = '/home.html';
    // /premium is built twice, for the room its plan cards take before the prices load (SEO audit, 2026-12-01): a
    // country shown two cards gets premium-2cards.html, so nothing moves when they arrive. The same page otherwise
    // (a build check compares the two files); its own cache entry, since the path differs.
    if (uri === '/premium') {
      var vc = request.headers['cloudfront-viewer-country'];
      if (vc && (' ' + TWO_CARDS + ' ').indexOf(' ' + vc.value + ' ') !== -1) request.uri = '/premium-2cards.html';
    }
    return request;
  }

  var qs = '';
  var keys = Object.keys(request.querystring);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var entry = request.querystring[k];
    if (entry.multiValue) {
      for (var j = 0; j < entry.multiValue.length; j++) {
        qs += (qs ? '&' : '?') + k + '=' + entry.multiValue[j].value;
      }
    } else {
      qs += (qs ? '&' : '?') + k + (entry.value ? '=' + entry.value : '');
    }
  }

  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: {
      location: { value: 'https://www.chessplaybook.com' + canonicalUri + qs },
      'cache-control': { value: 'max-age=3600' }
    }
  };
}
