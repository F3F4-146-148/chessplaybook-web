/**
 * MAY THE BROWSER TAKE OVER A BUILT PAGE IN PLACE? (prerender plan A10, 2026-11-19)
 *
 * A built page (`#root[data-prerendered]`) holds what the build rendered for a first visit with a plain address. React
 * may take it over (hydrate) only when this visitor's first render will be the same; otherwise the page is built from
 * scratch, as before, with the built body hidden before the first paint so it never shows and then disappears.
 *
 * ONE COPY OF THE RULES, RUN TWICE: main.tsx imports this file, and scripts/generate-route-html.cjs copies its source
 * into each built page's <head> (before the body is parsed, so the hiding happens before paint). So: no imports, plain
 * JavaScript a 2018 browser runs, and nothing but `PRERENDER_HYDRATE` and `shouldHydrate` at the top level.
 */

/** The committed switch (A11): off, every page is built from scratch and the built body is always hidden. */
export const PRERENDER_HYDRATE = true;

export function shouldHydrate(search, routeKey, storage, hash) {
  // A view state after `#` (`#game=5`, SEO plan B5) changes the first render as a query would; an anchor (`#games`,
  // no `=`) does not. `#invite=` is read and removed by main.tsx before this runs.
  var h = (hash || '').replace(/^#/, '');
  if (h.indexOf('=') !== -1) return false;
  // In the Android app (appMode.ts; the mark is set earlier in the <head>) "/" is the app's own screens and /premium says
  // it is not sold there: built from scratch. Every other page renders the same first and is taken over as usual.
  if ((routeKey === '' || routeKey === 'premium') && typeof document !== 'undefined'
    && document.documentElement.hasAttribute('data-app')) return false;
  // A query string the page could read changes its first render; the tracking ones are read by nothing on the page.
  var params = (search || '').replace(/^\?/, '').split('&');
  for (var i = 0; i < params.length; i++) {
    var name = decodeURIComponent(params[i].split('=')[0] || '');
    if (name && !/^(utm_.+|gad_.+|gclid|gbraid|wbraid|fbclid|msclkid|_gl)$/.test(name)) return false;
  }
  // A page's own rule: what only this visitor has saved that changes its first render (B0, 2026-11-19, each key read
  // in a state initialiser or at render). The board theme is an inline style computed at render, and React does not
  // patch an attribute that differs on hydration, so a chosen theme would keep the built page's default board.
  // (`boardTheme` is the legacy key, migrated into the current one at render.) No storage at all reads as a first visit,
  // which is what the page itself reads then.
  var remembered = {
    openings: ['cp_openings_repertoire', 'cp_master_voice', 'cp_master_voice_openings', 'cp_master_volume',
      'chessplaybook_board_theme', 'boardTheme'],
    puzzles: ['chessplaybook_puzzle_filters', 'chessplaybook_puzzle_progress', 'chessplaybook_board_theme', 'boardTheme'],
    // /play (2026-11-30): what its first render reads. Guided on/off and its move list (PlayComputer), sound
    // (SoundService), the Master's voice and volume (useMasterVoice), the day's guided-game limit (useGuidedLimit), the
    // lines he has said (lineChooser), the board theme. The guided game in progress (sessionStorage) is restored in an
    // effect, after the first render, so it changes nothing here.
    play: ['cp_guided_on', 'cp_guided_moves_open', 'chessplaybook_sounds_enabled', 'cp_master_voice', 'cp_master_volume',
      'cp_guided_limit', 'cp_master_lines', 'chessplaybook_board_theme', 'boardTheme'],
    // /analysis (2027-01-01): the engine's saved switch (AnalysisService), a guest who has an account (GuestBadge),
    // the board theme. A game left open is in
    // sessionStorage, below.
    analysis: ['analysis_config', 'cp_account_linked', 'chessplaybook_board_theme', 'boardTheme'],
    // /play-online (2027-01-01): sound, a guest who has an account (GuestBadge), the board theme. Its time control, rated
    // switch and last finished game are below.
    'play-online': ['chessplaybook_sounds_enabled', 'cp_account_linked', 'chessplaybook_board_theme', 'boardTheme'],
    // /game-review (2026-12-18): the site and username of the player whose games were last shown (PlayerGamesPicker).
    'game-review': ['cp_import_player'],
    // The two round recaps hold a game viewer: its board theme (E0). Its analysis card left on 2026-11-30 (owner: the
    // viewer is for stepping through; analysis opens the game on /analysis), and its saved settings with it.
    'news/candidates-2026-round-1': ['chessplaybook_board_theme', 'boardTheme'],
    'news/candidates-2026-round-3': ['chessplaybook_board_theme', 'boardTheme']
  };
  // The World Championship recaps hold the same game viewer (every game's recap, so by prefix). Missing until
  // 2026-11-30 (SEO audit): a visitor with a chosen board theme saw the default board on every recap.
  if (/^news\/world-championship-2026\/game-\d+$/.test(routeKey)) remembered[routeKey] = ['chessplaybook_board_theme', 'boardTheme'];
  // /puzzles: a tab that chose its arrangement (`?layout=`, kept in sessionStorage by layoutArm.ts) renders another
  // page than the built one (the one panel since 2026-12-04).
  if (routeKey === 'puzzles') {
    try { if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('cp_puzzles_layout') !== null) return false; } catch (e) { return false; }
  }
  // /play, the same (the one panel, playLayoutArm.ts).
  if (routeKey === 'play') {
    try { if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('cp_play_layout') !== null) return false; } catch (e) { return false; }
  }
  // /analysis: a game left open in this tab comes back on its review, not on the built page's free board.
  if (routeKey === 'analysis') {
    try { if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('analysis_pgn') !== null) return false; } catch (e) { return false; }
  }
  // /play-online: a game finished in this tab comes back on its result. The page saves its time control and rated switch on
  // every visit, chosen or not, so a saved default is the built page and only another value rebuilds it.
  if (routeKey === 'play-online') {
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('chessplaybook_last_game') !== null) return false;
      var tc = storage ? storage.getItem('lastTimeControl') : null;
      var rated = storage ? storage.getItem('lastRatedPreference') : null;
      if ((tc !== null && tc !== '10+0') || (rated !== null && rated !== 'true')) return false;
    } catch (e) { return false; }
  }
  // /champion-challenge: the chosen length is kept on the history entry (React Router's `usr`), which a reload keeps.
  if (routeKey === 'champion-challenge') {
    try { if (typeof history !== 'undefined' && history.state && history.state.usr && history.state.usr.length) return false; } catch (e) { return false; }
  }
  // /openings, the same (the one panel, openingsLayoutArm.ts).
  if (routeKey === 'openings') {
    try { if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('cp_openings_layout') !== null) return false; } catch (e) { return false; }
  }
  var keys = remembered[routeKey] || [];
  for (var k = 0; k < keys.length; k++) {
    try { if (storage && storage.getItem(keys[k]) !== null) return false; } catch (e) { return false; }
  }
  return true;
}
