// GENERATED from production by scripts/generate-cloudfront-function.cjs. Do not edit.
var ROUTES = 'analysis auth/callback candidates-2026 candidates-2026/: champion-challenge champion-challenge/: champions champions/:/best-games champions/:/best-games/: champions/:/games champions/:/games/: champions/list contact courses-and-books credits explain forgot-password game-history game-review game-review/game game/: leaderboard live-events live-game/:/: login membership news news/candidates-2026 news/candidates-2026-conclusion news/candidates-2026-round-1 news/candidates-2026-round-3 news/candidates-2026-women news/sindarov-gukesh-head-to-head news/vaishali-ju-wenjun-title-match news/world-championship-2026-geneva news/world-championship-2026/: openings play play-online player/: premium privacy profile puzzles puzzles/from-games puzzles/plan puzzles/progress refund-policy reminders reset-password set-password signup terms verify-email world-championship-2026 world-championship-2026/: world-championship-cycle world-cup-2025 world-cup-2025/:'.split(' ');
var SHELL = 'auth/callback candidates-2026/: champion-challenge/: champions/:/best-games/: champions/:/games/: forgot-password game-history game/: live-game/:/: login player/: profile reset-password signup verify-email world-championship-2026/: world-cup-2025/:'.split(' ');
var TWO_CARDS = 'AG AI AL AM AO AR AS AW AZ BA BB BD BF BI BJ BO BQ BR BS BT BV BW BZ CC CG CI CK CL CM CN CO CR CV CW CX DJ DM DO DZ EC EG EH ER ET FJ FK FM GA GD GE GH GM GN GQ GS GT GW GY HM HN ID IN IO IQ JM JO KE KG KH KI KM KN KZ LA LB LC LK LR LS MA MD ME MG MH MK MN MP MR MS MU MV MW MX MY MZ NA NC NE NF NG NP NR NU PA PE PF PG PH PK PN PS PW PY RS RW SB SC SH SL SN SR ST SV SX SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TZ UA UG UM UY UZ VC VG VN VU WF WS XK ZA ZM';

var GAME_SHELL = ['game/:'];

var PLAYER_SHELL = ['player/:'];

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
  '<a href="https://staging.chessplaybook.com/">Go to the home page</a>' +
  '</main></body></html>';

function canonicalRoute(uri) {
  if (uri === '/') return '/';
  return matchTable(ROUTES, uri);
}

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

var DOC_EXT = '|html|htm|php|asp|aspx|jsp|cgi|shtml|';

function looksLikeFile(uri) {
  var last = uri.slice(uri.lastIndexOf('/') + 1);
  var dot = last.lastIndexOf('.');
  if (dot < 1) return false;
  return DOC_EXT.indexOf('|' + last.slice(dot + 1).toLowerCase() + '|') === -1;
}

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var host = request.headers.host ? request.headers.host.value : 'staging.chessplaybook.com';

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

  var canonicalUri = uri;

  if (canonicalUri === '/index.html') {
    canonicalUri = '/';
  } else if (canonicalUri.length > 11 && canonicalUri.slice(-11) === '/index.html') {
    canonicalUri = canonicalUri.slice(0, -11);
  }

  if (canonicalUri.substring(0, 11).toLowerCase() === '/champions/') {
    canonicalUri = canonicalUri.toLowerCase();
  }

  if (canonicalUri.length > 1 && canonicalUri.charAt(canonicalUri.length - 1) === '/') {
    canonicalUri = canonicalUri.slice(0, -1);
  }

  
  if (!looksLikeFile(canonicalUri)) {
    var routed = canonicalRoute(canonicalUri);
    if (routed === null) {
      return {
        statusCode: 404,
        statusDescription: 'Not Found',
        headers: {
          'content-type': { value: 'text/html; charset=utf-8' },
          'cache-control': { value: 'max-age=60' },
          'x-robots-tag': { value: 'noindex' },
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

  if (host === 'staging.chessplaybook.com' && canonicalUri === uri) {
    if (uri !== '/' && !looksLikeFile(uri) && matchTable(SHELL, uri) !== null) {
      request.uri = matchTable(GAME_SHELL, uri) !== null ? '/game-shell.html'
        : matchTable(PLAYER_SHELL, uri) !== null ? '/player-shell.html' : '/index.html';
    }
    if (uri === '/') request.uri = '/home.html';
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
      location: { value: 'https://staging.chessplaybook.com' + canonicalUri + qs },
      'cache-control': { value: 'max-age=3600' }
    }
  };
}
