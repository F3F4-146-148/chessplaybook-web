/**
 * Sitemap Generator for Chess Playbook
 *
 * Generates a focused sitemap.xml with only high-value pages.
 * Individual game pages are excluded as they have no search value
 * (nobody searches "Fischer game 42"). This concentrates Google's
 * crawl budget on ~20 important pages instead of 9,000+ similar pages.
 *
 * Run this script after building the site before deployment.
 *
 * Usage: node scripts/generate-sitemap.cjs
 */

const fs = require('fs');
const path = require('path');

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
const OUTPUT_PATH = path.join(__dirname, '../dist/sitemap.xml');
const PLAYERS_JSON_PATH = path.join(__dirname, '../public/assets/players/players_list.json');

// Priority values for different page types
const PRIORITIES = {
  homepage: '1.0',
  explain: '0.95',
  liveEvents: '0.95',
  champions: '0.9',
  playerGames: '0.8',
  educational: '0.7',
  legal: '0.3'
};

// Change frequency values
const CHANGEFREQ = {
  homepage: 'weekly',
  explain: 'weekly',
  liveEvents: 'daily',
  champions: 'monthly',
  playerGames: 'monthly',
  educational: 'monthly',
  legal: 'yearly'
};

/**
 * Honest lastmod dates (2026-07-27 audit P1).
 *
 * Previously every URL was stamped with the BUILD date, so each deploy told
 * Google all 58 pages changed today — which trains crawlers to ignore the
 * field entirely. Dates now come from these constants: articles carry their
 * publish date, event hubs their event end date, and the evergreen sections a
 * manually-bumped content date. BUMP THE RELEVANT CONSTANT when the underlying
 * content actually changes; do not reintroduce new Date().
 */
const LASTMOD = {
  /*
    Core pages: bump when the content of a page still sharing this key changes.

    What is left on `core` after 2026-08-20: /explain,
    /champion-challenge (/world-championship-cycle has its own key since 2026-12-12; /champions redirects and
    /champions/list has its own key since 2026-12-09). Everything that moved on its own cadence has been
    split out below, because a shared key can only ever be right for one of its
    members.

    DELIBERATELY NOT BUMPED on 2026-08-20: /champions and /champions/list were
    re-styled on 08-14/08-15 to the puzzles visual system, and
    /champion-challenge with them. That is a change to how the page LOOKS; the
    champion data, the game corpus and the position corpus are all untouched
    since the 07-27 refresh. A crawler re-fetching those pages would find the
    same content, which is what makes a bump an overstatement rather than a
    correction.

    2026-08-06: this had gone STALE in the direction nobody checks for. It still
    said 2026-07-27 while the homepage had been rebuilt as a six-card chooser on
    08-02 — so the sitemap was telling Google that the site's front door had not
    changed in a fortnight, when it had been replaced. Under-claiming is the
    quieter failure: an over-eager lastmod gets the file distrusted, a stale one
    just means the crawl never gets prompted.
  */
  core: '2026-07-27',
  explain: '2026-12-29', // its first line (#1306)
  // /live-events has its own date since 2026-12-21: it leads with the Rapid and Blitz, the 2026 match under Completed (#1102).
  liveEvents: '2027-01-01',
  /*
    THE HOMEPAGE HAS ITS OWN DATE, and it has to (Codex review, 2026-08-06).

    `core` was then shared by /explain, /champions, /analysis, /play,
    /play-online and /leaderboard. Bumping it to 08-02 for the homepage rebuild
    claimed freshness for six pages that did not change that day — trading a
    stale date for an
    overstated one, which is the worse of the two: a sitemap that overstates gets
    its lastmod distrusted wholesale, and then the honest entries stop working.
  */
  home: '2026-12-29', // rebuilt 2 Dec (#662), light theme 4 Dec, champions strip order 6 Dec; Puzzles card free (#766, 8 Dec)
  /*
    The puzzles feature pages, on their own key because they change on their own
    cadence — and did so on a different date from the homepage. `/puzzles` stopped
    being a puzzle page and became the training system between 08-03 and 08-06:
    adaptive selection, bounded runs, a training plan and a progress record.
    Sharing `core` would have meant one of the two dates was always wrong.
  */
  puzzles: '2026-12-29', // first line (29 Dec); one panel in the home look (#717, 4 Dec); free and unlimited (#766, 8 Dec)
  openings: '2026-12-30', // the one-panel trainer for everyone (#739, 5 Dec); audit 2026-12-06
  /*
    THE SAME KEY WENT STALE THE SAME WAY, and this is the second time.

    On 2026-08-06 `core` was found still reading 07-27 while the homepage had
    been replaced on 08-02. Fifteen days later the identical audit found four
    more pages under-claiming — /puzzles at 08-06 after the v3 page was swapped
    in on 08-16, and /play, /play-online, /analysis and /leaderboard all still on
    07-27 after being rebuilt or materially changed. Under-claiming is the
    quieter half: nothing fails, Google simply never gets a reason to re-crawl
    the pages that changed most.

    The constants below exist so that a page which changes on its own cadence
    carries its own date. Adding a key is cheap; sharing one and remembering to
    split it later is what keeps failing.
  */
  /*
    /play and /play-online, rebuilt on the shared workspace grammar and deployed
    2026-08-14 (b1dae464): aligned three-column shell, persistent side cards,
    player cards, always-visible history controls. Both pages now render the
    Workspace (layout redesign D1/D2), so one key is still right for the pair -
    and it moves when the redesign merges, since both pages change then.
  */
  play: '2026-12-30', // /play in one panel with the guided ask (#719, 4 Dec); audit 2026-12-06
  playOnline: '2026-12-30', // split from play (audit 2026-12-06): /play-online did not change on 4 Dec
  premium: '2026-12-29', // the redesigned /premium (#663, 2 Dec); puzzles and game reports free (#766, #767, 8 Dec); reports out of "What Premium unlocks" (#1104, 21 Dec)
  /*
    /analysis, 2026-08-09 (42584789): the board is sized to the window instead of
    a constant 600px, the move list below the board was removed, and the wheel
    steps through the moves.
  */
  analysis: '2026-12-30', // the game report free and unlimited (#767)
  championChallenge: '2026-12-30', // its questions (#1306)
  gameReview: '2026-12-30', // the explanation example (30 Dec); /game-review, the free game review landing page (#761)
  /*
    /leaderboard, 2026-08-20: guests appear on every board under allocated
    handles, and the puzzle ratings board merged the guest and account sources —
    33 rows became 411. This is the one whose indexed copy is furthest from what
    the page now serves.
  */
  leaderboard: '2026-12-29',
  // Champion pages: bump when the game corpus or champion data changes.
  // 2026-11-11: each list page got its own sourced content, facts and questions, ~650 other players'
  // games left the lists and every date was repaired (CHAMPION_PAGES_CONTENT_ANALYSIS).
  champions: '2026-12-10',
  // /champions/list since the merge (#805, 9 Dec): the table, the 18 gallery cards from /champions and six questions.
  championsList: '2026-12-29', // the split title of 1993-2006 explained (#1105)
  // Bobby Fischer's page (#654): its own date, so a change to it says nothing about the 36 list pages.
  championFischer: '2026-12-09',
  // The World Rapid and World Blitz champions (growth W3): bump after each December edition.
  speedChampions: '2026-12-30', // the 2026 blitz champions
  championCarlsen: '2026-12-10',
  championSindarov: '2026-12-31',
  championStories: '2026-12-29',
  tataSteelHistory: '2026-12-22',
  tataSteelHub: '2027-01-01',
  // Event hubs: the events are over; these are archival end dates.
  worldCup2025: '2026-12-29', // the winner first (29 Dec); rounds open over the hub (plan B); round cards no longer headings
  candidates2026: '2026-12-28', // who won, at the top
  worldChampionship2026: '2026-12-28', // the final score in the built page
  // /world-championship-cycle, split from `core` 2026-12-12: reworked for the 2026-2028 cycle (W2).
  wcCycle: '2026-12-12',
  // Articles: publish dates.
  news: '2026-12-29', // the hub lists the Geneva schedule article (articleWch2026Geneva)
  articleCandidatesPreview: '2026-12-28',
  articleCandidatesWomen: '2026-12-29',
  articleRound1: '2026-03-29',
  articleRound3: '2026-03-31',
  articleConclusion: '2026-12-29',
  articleWch2026Geneva: '2026-12-29',
  articleSindarovGukesh: '2026-12-21', // the 2026 match added: update, 13 games, record (#1106)
  articleVaishaliJu: '2026-12-29',
  legal: '2026-12-23', // Privacy: the Android app
};

/*
  DERIVED DATES (SEO audit 2026-11-30). The hand-kept keys went stale three times (08-06, 08-20, 11-30): /news read
  11-11 with five recaps added since, the match hub 11-20 with a game played every other day. A page whose content IS
  its newest article takes that article's date, so it can never fall behind again:
    /news                    = the newest article (the LASTMOD article keys and every route-meta article)
    /world-championship-2026 = the newest game recap during the match (each finished game brings one), never older
                               than its own key
*/
const ROUTE_META = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'config', 'route-meta.json'), 'utf-8'));
const newest = (dates) => dates.filter(Boolean).sort().pop();
const RECAP_DATES = Object.entries(ROUTE_META)
  .filter(([key]) => key.startsWith('news/world-championship-2026/'))
  .map(([, meta]) => meta.datePublished);
const ARTICLE_DATES = [
  ...Object.entries(LASTMOD).filter(([key]) => key.startsWith('article')).map(([, date]) => date),
  ...Object.entries(ROUTE_META).filter(([key, meta]) => key.startsWith('news/') && meta.datePublished).map(([, meta]) => meta.datePublished),
];
const NEWS_LASTMOD = newest([LASTMOD.news, ...ARTICLE_DATES]);
const MATCH_HUB_LASTMOD = newest([LASTMOD.worldChampionship2026, ...RECAP_DATES]);

/*
  NOT the build date, despite what the old name said.

  It was called `getCurrentDate` and returns a fixed constant — which read as
  "stamp today on everything", the exact dishonesty the 2026-07-27 audit removed.
  It was already doing the right thing; the name was the only thing lying.
*/
function coreLastmod() {
  return LASTMOD.core;
}

/**
 * Create a URL entry for the sitemap
 */
function createUrlEntry(loc, lastmod, changefreq, priority) {
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

/**
 * Generate the focused sitemap with only high-value pages
 */
function generateSitemap() {
  const currentDate = coreLastmod();
  const urls = [];

  // Homepage
  urls.push(createUrlEntry(
    DOMAIN + '/',
    LASTMOD.home,
    CHANGEFREQ.homepage,
    PRIORITIES.homepage
  ));

  // Position Explainer — marketing hero / primary conversion page
  urls.push(createUrlEntry(
    DOMAIN + '/explain',
    LASTMOD.explain,
    CHANGEFREQ.explain,
    PRIORITIES.explain
  ));

  // Champions list page (reference list with all champions)
  urls.push(createUrlEntry(
    DOMAIN + '/champions/list',
    LASTMOD.championsList,
    CHANGEFREQ.champions,
    PRIORITIES.champions
  ));

  // Bobby Fischer's page (#654), the first champion page: his story, famous games, puzzles and numbers.
  urls.push(createUrlEntry(
    DOMAIN + '/champions/fischer',
    LASTMOD.championFischer,
    CHANGEFREQ.champions,
    PRIORITIES.champions
  ));

  // The World Rapid and World Blitz champions (growth W3, 2026-12-12).
  for (const speed of ['rapid', 'blitz']) {
    urls.push(createUrlEntry(DOMAIN + '/champions/' + speed, LASTMOD.speedChampions, CHANGEFREQ.champions, PRIORITIES.champions));
  }

  // Champion stories (#654 D6): the list of the champion pages, the menu's "Champion stories".
  urls.push(createUrlEntry(
    DOMAIN + '/champions/stories',
    LASTMOD.championStories,
    CHANGEFREQ.champions,
    PRIORITIES.champions
  ));

  // The Tata Steel Chess Tournament's hub (#991, plan A3): one address for every year, daily during the event.
  urls.push(createUrlEntry(DOMAIN + '/tata-steel-chess-tournament', LASTMOD.tataSteelHub, 'daily', '0.9'));

  // The Tata Steel Chess Tournament's history as a story (#991, plan A5).
  urls.push(createUrlEntry(
    DOMAIN + '/tata-steel-chess-tournament/history',
    LASTMOD.tataSteelHistory,
    CHANGEFREQ.champions,
    PRIORITIES.champions
  ));

  // Magnus Carlsen's page (#654), the second champion page.
  urls.push(createUrlEntry(
    DOMAIN + '/champions/carlsen',
    LASTMOD.championCarlsen,
    CHANGEFREQ.champions,
    PRIORITIES.champions
  ));

  // Javokhir Sindarov's page (W4), the third champion page, kept current after each event he plays.
  urls.push(createUrlEntry(
    DOMAIN + '/champions/sindarov',
    LASTMOD.championSindarov,
    CHANGEFREQ.champions,
    PRIORITIES.champions
  ));

  // Live Events hub page
  urls.push(createUrlEntry(
    DOMAIN + '/live-events',
    LASTMOD.liveEvents,
    CHANGEFREQ.liveEvents,
    PRIORITIES.liveEvents
  ));

  // FIDE World Cup 2025 hub page — event over 2025-11-27, archival now. It was
  // still advertised daily/0.95 eight months after it ended (audit P1 #6).
  urls.push(createUrlEntry(
    DOMAIN + '/world-cup-2025',
    LASTMOD.worldCup2025,
    'monthly',
    0.6
  ));

  // The 2026 World Championship match hub: live from 24 Nov, the score and the
  // games. Its game pages (/world-championship-2026/game-N) are noindex.
  urls.push(createUrlEntry(
    DOMAIN + '/world-championship-2026',
    MATCH_HUB_LASTMOD,
    'daily',
    0.9
  ));

  // FIDE Candidates Tournament 2026 — event over 2026-04-16, archival now.
  urls.push(createUrlEntry(
    DOMAIN + '/candidates-2026',
    LASTMOD.candidates2026,
    'monthly',
    0.6
  ));

  // News pages
  urls.push(createUrlEntry(
    DOMAIN + '/news',
    NEWS_LASTMOD,
    'weekly',
    0.8
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/news/candidates-2026',
    LASTMOD.articleCandidatesPreview,
    'monthly',
    0.8
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/news/candidates-2026-women',
    LASTMOD.articleCandidatesWomen,
    'monthly',
    0.8
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/news/candidates-2026-round-1',
    LASTMOD.articleRound1,
    'monthly',
    0.8
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/news/candidates-2026-round-3',
    LASTMOD.articleRound3,
    'monthly',
    0.8
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/news/candidates-2026-conclusion',
    LASTMOD.articleConclusion,
    'monthly',
    0.8
  ));

  // World Championship 2026 conclusion (growth W2): its lastmod is its route-meta dateModified.
  {
    const rm = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'config', 'route-meta.json'), 'utf-8'))['news/world-championship-2026-conclusion'];
    urls.push(createUrlEntry(DOMAIN + '/news/world-championship-2026-conclusion', rm.dateModified || rm.datePublished, 'weekly', '0.9'));
  }

  // World Rapid and Blitz 2026 preview (growth W3 A3): its lastmod is its route-meta dateModified.
  {
    const rm = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'config', 'route-meta.json'), 'utf-8'))['news/world-rapid-blitz-2026-preview'];
    urls.push(createUrlEntry(DOMAIN + '/news/world-rapid-blitz-2026-preview', rm.dateModified || rm.datePublished, 'weekly', '0.9'));
  }

  // The World Rapid and Blitz hub and its five day pages (growth W3, owner 2026-12-14): read from route-meta.json, so
  // each lastmod is its own dateModified (a day page's moves on the evening it becomes that day's report).
  {
    const routeMeta = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'config', 'route-meta.json'), 'utf-8'));
    urls.push(createUrlEntry(DOMAIN + '/world-rapid-blitz-championship', routeMeta['world-rapid-blitz-championship'].dateModified, 'daily', '0.9'));
    for (const [key, meta] of Object.entries(routeMeta)) {
      if (!key.startsWith('news/world-rapid-blitz-2026/')) continue;
      urls.push(createUrlEntry(DOMAIN + '/' + key, meta.dateModified || meta.datePublished, 'daily', '0.8'));
    }
  }

  // The event pages (growth W12, 2026-12-31): one per events/ key of route-meta.json, with its own dateModified.
  {
    const routeMeta = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'config', 'route-meta.json'), 'utf-8'));
    for (const [key, meta] of Object.entries(routeMeta)) {
      if (key.startsWith('events/')) urls.push(createUrlEntry(DOMAIN + '/' + key, meta.dateModified, 'daily', '0.9'));
      // The guides around Game review (#1307).
      if (key === 'guides' || key.startsWith('guides/')) urls.push(createUrlEntry(DOMAIN + '/' + key, meta.dateModified, 'monthly', '0.8'));
    }
  }

  // Title-match build-up series. Priority above the other news pages: the
  // Sindarov-Gukesh window is the highest-intent chess search period there is,
  // and a new page needs days to weeks to be indexed.
  // The announcement page. Highest priority of any news URL: it is the one that
  // answers "when is the match" and "where is the match", and that lookup demand
  // spikes now and decays. Indexing takes days to weeks, so it cannot wait.
  // The match's game recaps (2026-11-23): one per published game, read from route-meta.json, so a recap
  // needs no line here. Its lastmod is its own dateModified; the same priority as the hub's news.
  {
    const routeMeta = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'config', 'route-meta.json'), 'utf-8'));
    for (const [key, meta] of Object.entries(routeMeta)) {
      if (!key.startsWith('news/world-championship-2026/')) continue;
      urls.push(createUrlEntry(DOMAIN + '/' + key, meta.dateModified || meta.datePublished, 'weekly', '0.9'));
    }
  }

  urls.push(createUrlEntry(
    DOMAIN + '/news/world-championship-2026-geneva',
    LASTMOD.articleWch2026Geneva,
    'weekly',
    '0.9'
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/news/sindarov-gukesh-head-to-head',
    LASTMOD.articleSindarovGukesh,
    'weekly',
    '0.9'
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/news/vaishali-ju-wenjun-title-match',
    LASTMOD.articleVaishaliJu,
    'weekly',
    '0.9'
  ));

  // Legal and informational pages
  urls.push(createUrlEntry(
    DOMAIN + '/privacy',
    LASTMOD.legal,
    CHANGEFREQ.legal,
    PRIORITIES.legal
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/terms',
    LASTMOD.legal,
    CHANGEFREQ.legal,
    PRIORITIES.legal
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/premium',
    LASTMOD.premium,
    CHANGEFREQ.legal,
    PRIORITIES.legal
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/refund-policy',
    LASTMOD.legal,
    CHANGEFREQ.legal,
    PRIORITIES.legal
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/contact',
    LASTMOD.legal,
    CHANGEFREQ.legal,
    PRIORITIES.legal
  ));

  urls.push(createUrlEntry(
    DOMAIN + '/credits',
    LASTMOD.legal,
    CHANGEFREQ.legal,
    PRIORITIES.legal
  ));

  // Free chess game review (#761): the landing page for game review searches; the report opens on /analysis.
  urls.push(createUrlEntry(
    DOMAIN + '/game-review',
    LASTMOD.gameReview,
    'weekly',
    '0.9'
  ));

  // Analysis page — free game analysis tool
  urls.push(createUrlEntry(
    DOMAIN + '/analysis',
    LASTMOD.analysis,
    'weekly',
    '0.9'
  ));

  // Champion Challenge — training loop on real World Champion positions.
  // Live since 2026-07-26.
  urls.push(createUrlEntry(
    DOMAIN + '/champion-challenge',
    LASTMOD.championChallenge,
    'weekly',
    '0.9'
  ));

  // World Championship Cycle educational page
  urls.push(createUrlEntry(
    DOMAIN + '/world-championship-cycle',
    LASTMOD.wcCycle,
    CHANGEFREQ.educational,
    PRIORITIES.educational
  ));

  // Load players list
  if (!fs.existsSync(PLAYERS_JSON_PATH)) {
    console.error('Error: players_list.json not found');
    process.exit(1);
  }

  const playersData = JSON.parse(fs.readFileSync(PLAYERS_JSON_PATH, 'utf-8'));
  const players = Object.keys(playersData);

  console.log(`Found ${players.length} champions`);

  // Play & Puzzles — public feature pages, absent from the sitemap until the
  // 2026-07-27 audit (P2 #15); static HTML added the same day.
  urls.push(createUrlEntry(DOMAIN + '/play', LASTMOD.play, 'monthly', PRIORITIES.educational));
  urls.push(createUrlEntry(DOMAIN + '/play-online', LASTMOD.playOnline, 'monthly', PRIORITIES.educational));
  urls.push(createUrlEntry(DOMAIN + '/puzzles', LASTMOD.puzzles, 'weekly', PRIORITIES.educational));
  urls.push(createUrlEntry(DOMAIN + '/openings', LASTMOD.openings, 'weekly', PRIORITIES.educational));

  // Leaderboard
  urls.push(createUrlEntry(
    DOMAIN + '/leaderboard',
    LASTMOD.leaderboard,
    'weekly',
    PRIORITIES.educational
  ));

  // For each champion, add their games list and best games pages
  // Individual game pages are NOT included (no search value)
  //
  // These must be the SLUG, not the players_list.json key. The key is
  // capitalised ("Gukesh"); the API looks players up by slug ("gukesh") and
  // 404s on anything else, so a capitalised URL renders "Failed to load games".
  // The site's own links already use the slug — only the sitemap did not, which
  // pointed Google at 36 error pages. Verified for all 18 champions that the
  // slug is exactly the lowercased key.
  players.forEach(playerName => {
    const slug = playerName.toLowerCase();
    urls.push(createUrlEntry(
      `${DOMAIN}/champions/${slug}/games`,
      LASTMOD.champions,
      CHANGEFREQ.playerGames,
      PRIORITIES.playerGames
    ));
    urls.push(createUrlEntry(
      `${DOMAIN}/champions/${slug}/best-games`,
      LASTMOD.champions,
      CHANGEFREQ.playerGames,
      PRIORITIES.playerGames
    ));
    console.log(`  Added: ${playerName} games list page`);
  });

  // Construct the XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  // Ensure dist directory exists
  const distDir = path.dirname(OUTPUT_PATH);
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  // Write the sitemap
  fs.writeFileSync(OUTPUT_PATH, xml, 'utf-8');

  console.log(`\nSitemap generated successfully!`);
  console.log(`  Total URLs: ${urls.length}`);
  console.log(`  Output: ${OUTPUT_PATH}`);
}

// Run the generator
try {
  generateSitemap();
} catch (error) {
  console.error('Error generating sitemap:', error);
  process.exit(1);
}
