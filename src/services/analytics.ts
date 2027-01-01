import ReactGA from 'react-ga4';

import env from '@/config/env';
import type { InpReport } from '@/services/inpWatch';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/*
  ONE SOURCE FOR THIS VALUE (2026-08-09).

  This read the env var directly while `config/env.ts` read it again with its own
  default — two sources of truth for one id, and they disagreed the moment a
  default was added. It now comes from the shared config, which carries the
  fallback and the reasoning for it.
*/
const MEASUREMENT_ID = env.gaId;

export const initializeAnalytics = () => {
  if (MEASUREMENT_ID) {
    // send_page_view is left at its default (true) deliberately.
    //
    // It used to be false, paired with a manual logPageView() — and when that
    // manual call was removed to stop duplicate page_views, the `false` stayed.
    // The result, verified on production 2026-08-02 by capturing beacons: a
    // visitor who lands on /explain and does not navigate produces **zero**
    // hits. Enhanced Measurement's "page changes based on browser history
    // events" fires on SPA navigation only; it cannot see the initial load.
    //
    // So bounced paid traffic was invisible to GA4 entirely — no page_view, no
    // session — which removes exactly the non-converters from the denominator
    // and overstates conversion *rate*. Conversion counts were unaffected.
    //
    // Do NOT re-add a manual page_view call alongside this. One source only:
    // this config sends the entry page_view, Enhanced Measurement sends the
    // SPA ones.
    ReactGA.initialize(MEASUREMENT_ID);
    // Google Ads is deliberately NOT configured here: every gtag('config') sends
    // its own collect request regardless of send_page_view.
    //
    // Which means this site sends Google Ads NO client-side conversion events at
    // all. Ads conversions are imported from GA4 events, which is why
    // logGA4Event below pins send_to to the GA4 measurement ID.
    //
    // Do NOT "restore" a gtag('event','conversion', { send_to: 'AW-...' }) call.
    // This was decided deliberately on 2026-08-01: importing from GA4 is the
    // intended setup. Adding a client-side Ads conversion would count the same
    // user action twice. It also would not work as written: with no
    // gtag('config','AW-...'), the Ads destination is never loaded, so send_to
    // has nothing to route to.
    //
    // (An earlier version of this comment claimed VerifyEmailPage and
    // AuthCallbackPage fired such events. They do not, and did not — the only
    // occurrence in the tree was this comment. Corrected 2026-08-01.)
  }
};

// logPageView() used to live here and had no callers left. Removed 2026-08-02
// rather than kept as dead code: while it existed, the obvious "fix" for a
// missing page_view was to call it again, which is how the duplicate-page_view
// bug it originally caused would come back. page_view now has exactly one
// source — see initializeAnalytics above.

export const logEvent = (
  category: string,
  action: string,
  label?: string,
  value?: number
) => {
  if (MEASUREMENT_ID) {
    ReactGA.event({
      category,
      action,
      label,
      value,
    });
  }
};

// ─── GA4-style events (M1 Phase 1.2) ─────────────────────────────────────
// The 8 events specified in M1_SPRINT.md Step 4A. Sent via gtag('event', name,
// params) — flat params, GA4-idiomatic. Restricted to GA4 only via send_to so
// they don't double-fire to Google Ads (AW-) like page_view used to.

/** What a PGN was exported from (#416, then the viewers 2026-12-02): a game played here, a broadcast, a champion's,
 * an imported one, or the free analysis board. */
export type PgnExportMode = 'online' | 'master' | 'stockfish' | 'broadcast' | 'champion' | 'imported' | 'analysis_board';
export type PgnExportSurface =
  | 'play_computer' | 'play_online' | 'game_history' | 'shared_game'
  | 'live_game' | 'champion_game' | 'analysis';

type GA4Event =
  // ── /explain: click-time events (D3 legacy — DO NOT REMOVE YET) ─────────
  // These fire when the user *asks* for an explanation, before the network
  // round-trip, so they count intent rather than delivery. Both are imported
  // Google Ads conversion actions; renaming or removing a GA4 event an Ads
  // action depends on silently zeroes that action, so they keep firing
  // alongside the delivery events below for a parallel period. See
  // docs/Features Development/EXPLAIN_LANDING_PAGE_ANALYSIS.md §0/§D3 for the
  // cutover, which is an Ads-account change, not a code change.
  | { name: 'explain_position_demo'; params: { demo_id: string; demo_slug?: string } }
  | { name: 'explain_position_custom'; params: { source: 'fen' | 'lichess_url' } }
  // ── /explain: delivery events (D3) ─────────────────────────────────────
  // Fired when an explanation actually rendered. This is the value moment and
  // the intended replacement conversion.
  //
  // `position_index` counts DISTINCT positions delivered in this page session,
  // so re-explaining the same FEN does not inflate it and `position_index >= 2`
  // is the "explained a second position" signal without a second event.
  //
  // `cached` separates the instant baked-demo path from a real engine round
  // trip; they are wildly different experiences and averaging them hides which
  // one converts.
  | {
      name: 'explain_delivered';
      params: { source: 'demo' | 'custom'; demo_id?: string; cached: boolean; position_index: number };
    }
  // The denominator the click-time events never had. A visitor whose engine
  // never became ready currently registers as a conversion; this makes the
  // failure visible instead.
  | { name: 'explain_failed'; params: { source: 'demo' | 'custom'; reason: string } }
  // ── Homepage chooser ────────────────────────────────────────────────────
  // The homepage is a six-card chooser and nothing else, where visitors
  // self-select. This event IS the deliverable of that redesign: `to` answers
  // "what did visitors choose".
  //
  // `position` is the 0-based grid index. Slot 1 wins partly by being slot 1,
  // and this is what lets that be separated from genuine preference.
  //
  // No `slot` param: the grid is the only clickable surface on the page besides
  // nav and footer, so it would be a constant. Do not add one back unless the
  // homepage grows a second clickable section.
  | { name: 'home_choice_click'; params: { to: string; position: number } }
  // The redesigned homepage's sections BELOW the chooser (visual redesign plan C4; owner D1: every new link
  // measured). A separate event, so `home_choice_click` keeps measuring exactly the six cards and its series
  // stays comparable; `section` is a GA4 custom dimension (registered 2026-11-13). `position` is the link's
  // 0-based index within its section, or -1 for the section's "see all" link.
  | { name: 'home_section_click'; params: { section: 'journey' | 'featured' | 'strip' | 'news' | 'live' | 'daily' | 'champion_story' | 'review'; to: string; position: number } }
  /* #1319: a username sent from the home page's "Review your last game" (its button is home_section_click, `review`). */
  | { name: 'home_review_submitted'; params: { site: 'lichess' | 'chesscom' } }
  /* #654: a champion's page (Fischer's first). `champion` is the slug. `section_reached` once per section per visit;
     `door_clicked` a link off the page, `to` its path with a game number written :id and the query left out (the
     bot card counts here, to /play, until the bot exists); the puzzle strip's moves and solves. */
  | { name: 'champion_section_reached'; params: { champion: string; section: string } }
  | { name: 'champion_door_clicked'; params: { champion: string; to: string } }
  | { name: 'champion_puzzle_move'; params: { champion: string; result: 'right' | 'wrong' } }
  | { name: 'champion_puzzle_solved'; params: { champion: string } }
  /* #662: the home page's daily position (free, not counted). */
  | { name: 'home_daily'; params: { action: 'miss' | 'shown' | 'solved'; misses: number } }
  /* #662 Phase D: "Your day" for a returning visitor. `shown` once per visit (the denominator): `kind` free or member,
     `card` 'continue' when it offers Continue. `click`: `card` is what was pressed, `feature` the tile ('' when not a
     tile), `to` the path. All four are registered GA4 dimensions already. */
  | { name: 'home_day_shown'; params: { kind: 'free' | 'member'; card: 'continue' | 'none' } }
  | { name: 'home_day_click'; params: { card: 'continue' | 'tile' | 'tile_offer' | 'premium'; feature: string; to: string } }
  | { name: 'home_day_fold'; params: { state: 'folded' | 'open' } }
  // `explain_onward_click` and `feature_strip_click` were removed on 2026-08-02
  // together with `FeatureStrip`, their only emitter. They measured whether that
  // strip routed mismatched intent or cannibalised each page's own CTA — a
  // question the site now answers on the homepage instead, via
  // `home_choice_click`, because the homepage is the only chooser.
  //
  // Their historical series remain queryable in GA4; deleting the union members
  // stops new hits, it does not delete data. Do not re-add them without
  // re-adding a strip — a union member with no emitter reads as "we measure
  // this" to the next person who opens this file.
  // Matchmaking-pool health. `/play-online` is a paid ad destination while its
  // player pool is still being bootstrapped, so an unmatched seek is the
  // expected early case (audit 2026-07-31, G1). This event is the instrument
  // that answers whether the pool is filling: `online_seek_unmatched` per
  // `champion_game_opened`-style session is the emptiness rate, and its decline
  // over time is the bootstrap working.
  // The visitor pressed the page's primary CTA. This is the denominator every
  // other online-play event was missing: before 2026-08-02 nothing recorded the
  // click, so "nobody presses Play" and "everybody presses Play and finds an
  // empty pool" produced identical telemetry — both just a ~30s visit and no
  // game. `online_seek_unmatched` only fires for those who then wait 20s, so it
  // cannot separate the two on its own.
  | { name: 'online_seek_started'; params: { time_control: string; rated: boolean; connection_state: string } }
  | { name: 'online_seek_unmatched'; params: { seconds: number; time_control: string; rated: boolean } }
  // The escape hatch actually being used — how many paid visitors would
  // otherwise have left with nothing.
  | { name: 'online_seek_fallback_taken'; params: { time_control: string; from_phase: string } }
  | { name: 'champion_game_opened'; params: { champion: string; game_index: number; from_best_games: boolean; game_id?: number } }
  // A round or a game opened over a hub (SEO plan, owner D6, 2026-12-11): opening one now changes only the part after
  // `#`, which GA4 counts as no page_view, so this event is what measures it.
  | { name: 'hub_layer_opened'; params: { hub: string; layer: 'round' | 'game'; key: string } }
  | { name: 'move_played_5plus'; params: { champion: string; game_index: number } }
  | { name: 'champion_challenge_started'; params: { champion: string; challenge_id?: string } }
  // Joined to `champion_challenge_started` on challenge_id — the Champion
  // Challenge success gate is defined on the started→completed rate.
  | { name: 'champion_challenge_completed'; params: { champion: string; challenge_id: string; positions: number; score: number } }
  // The explanation moved behind a click into a dialog (layout redesign D4a);
  // this is how often it is still read, per verdict quality.
  | { name: 'champion_challenge_explanation_opened'; params: { champion: string; quality: string } }
  | { name: 'analysis_enabled'; params: { source: 'gameviewer' | 'puzzle' | 'other' } }
  | { name: 'puzzle_completed'; params: { puzzle_id: string; first_try: boolean } }
  // #417: the arrow for the reply that refutes a wrong move. reason: shown, timeout (no answer by the cap), no_reply
  // (no move in the position, or the engine unavailable); ms from the wrong move.
  | { name: 'puzzle_refutation'; params: { puzzle_id: string; shown: boolean; reason: 'shown' | 'timeout' | 'no_reply'; ms: number } }
  // ── /puzzles funnel (PUZZLES_PAGE_IMPLEMENTATION_PLAN A2 / PZ-023) ───────
  // `puzzle_completed` above fires ONLY on a solve, so before these three a
  // failed attempt emitted nothing at all and "did not load", "did not
  // understand" and "found it too hard" were indistinguishable. It keeps
  // firing unchanged — its historical series is worth more than the tidiness
  // of one event name.
  //
  // `puzzle_index` is per session: 1 for the first puzzle presented, 2 for the
  // next. It is what makes "continued to a second puzzle" answerable without
  // conflating it with "solved two puzzles", which a count of completions
  // would have measured instead.
  //
  // `ms_to_ready` is measured from the API response ONLY when
  // `ready_source === 'network'`. Manual mode fetches a batch of ten, so a
  // queued puzzle has no fresh response to measure from; for every other
  // source the clock starts at the load call. The field exists so that
  // exclusion is enforceable at read time rather than remembered.
  | { name: 'puzzle_board_ready'; params: { puzzle_id: string; is_daily: boolean; puzzle_index: number; ms_to_ready: number; ready_source: 'network' | 'queued' | 'daily' | 'restored' | 'link' } }
  | { name: 'puzzle_first_move'; params: { puzzle_id: string; puzzle_index: number; ms_from_ready: number; correct: boolean } }
  // Fires where the rating decision is actually taken — the same instant the
  // outcome becomes irreversible — so it cannot drift from what the UI claims.
  /* `frozen_reason` is declared because both trainers send it and the type did
     not say so — the old page's literal slipped through only because it matched
     every required field, so the excess-property check never fired. A field the
     product genuinely reports belongs in the contract rather than surviving on a
     technicality. */
  | { name: 'puzzle_result_recorded'; params: { puzzle_id: string; puzzle_index: number; solved: boolean; frozen: boolean; frozen_reason?: string } }
  /* #418 C6: the progress moment shown, and the next puzzle after it (how long the player stayed on it, whether he
     had finished). Not a test of whether praise works: the players who get one are the ones doing well. */
  | { name: 'puzzle_moment_shown'; params: { kind: string; why: string; returning: boolean; voice_on: boolean; lines: number } }
  | { name: 'puzzle_moment_next'; params: { kind: string; ms_shown: number; finished: boolean } }
  | { name: 'puzzle_moment_signup'; params: { kind: string; rating: number } }
  /* #418 v3 C1: today's graph drawn in the What to train card, once a day per tab (desktop only, where it fits). */
  | { name: 'today_graph_shown'; params: { points: number } }
  /* A new browser's fifth puzzle attempt on its first day (funnel stage 3b). */
  | { name: 'first_day_five_puzzles'; params: Record<string, never> }
  // ── Auth session loss (2026-08-12) ──────────────────────────────────────
  // THIS EVENT EXISTS BECAUSE THE BUG COULD NOT BE REPRODUCED. Signed-in
  // players intermittently had their solves filed under their guest identity —
  // measured on production, four accounts with a claimed guest id and zero
  // signed-in attempts — and every affected account is Google, but so is every
  // account whose attempts ARE attributed correctly. The provider does not
  // discriminate, so a one-shot reproduction can easily come up clean. This
  // catches the real occurrence instead.
  //
  // `reason` is the question: `definitive` means Cognito rejected the grant and
  // the sign-out is correct; `transient` means we chose to keep the session and
  // want to know how often that judgement is exercised.
  //
  // `source` separates the two call sites, which is what tells us WHICH trigger
  // fires — `token_refresh` implicates the hand-rolled token store written by
  // storeTokensForAmplify, `load_user` implicates a throw at page bootstrap.
  //
  // NO IDENTIFIERS. Not the sub, not the anonymous id, not the email. This
  // fires on an auth failure, which is exactly the moment not to put an account
  // identifier into a third-party analytics beacon.
  | {
      name: 'auth_session_lost';
      params: {
        reason: 'definitive' | 'transient';
        source: 'token_refresh' | 'load_user';
        tokens_cleared: boolean;
        error_name: string;
      };
    }
  // Fired when a request that BELIEVES it is signed in cannot produce a token.
  // The old behaviour sent `X-Anonymous-Id` anyway and the server dutifully
  // filed the result under the guest — silently, and permanently. This counts
  // how often that near-miss happens now that it is refused.
  | { name: 'auth_token_unavailable'; params: { recovered: boolean } }
  // The app's error screen was shown (2026-11-30: a friend's iPhone lost three code downloads to a dropped
  // connection and showed "Something went wrong"; nothing told us, the owner got a screenshot). `kind` chunk = a code
  // file failed to load (any browser's wording), render = anything else. `auto_recovery` = the one automatic reload
  // is being tried. The message is the browser's own text, cut short; no identifiers.
  | {
      name: 'app_error_shown';
      params: {
        kind: 'chunk' | 'render';
        auto_recovery: boolean;
        error_name: string;
        message: string;
        path: string;
      };
    }
  // A game review's move card could not get its explanation on the first try (2026-12-14): `kind` recovered (the
  // second try worked) or failed (the card says it could not be loaded); `error_name` the first try's reason
  // (http_<status>, network, bad_body). Reuses app_error_shown's registered parameters (the property's 50 are full).
  | { name: 'review_card_failed'; params: { kind: 'recovered' | 'failed'; error_name: string } }
  // The page is read through a translator (#652, Spanish experiment A4): Chrome marked <html> as translated.
  // `to_lang` the language it translated into ('unknown' when only the class says so), `from_lang` the page's own.
  // Register both as event-scoped custom dimensions in GA4.
  | { name: 'page_translated'; params: { to_lang: string; from_lang: string } }
  // ── The guest -> account offer (2026-08-13) ─────────────────────────────
  // THE OFFER HAD NO INSTRUMENTATION AT ALL, which made the only question that
  // matters unanswerable: many more guests clear the leaderboard's own
  // thresholds than accounts are on the board, and "they never see the offer"
  // and "they see it and decline" have opposite fixes. This project has already
  // paid for that ambiguity once -- `online_seek_started` exists because
  // "nobody presses Play" and "everybody presses Play into an empty pool"
  // produced identical telemetry.
  //
  // `surface` is the field that earns the set: the offer used to render in one
  // place only (the trainer), and the leaderboard -- where a guest is looking
  // at the very ranking they are absent from -- said nothing. Splitting by
  // surface is what will show whether intent beats exposure.
  //
  // `rank` is the guest's would-be place, which is the offer's whole content.
  // It is a position on a public board, not an identifier.
  | { name: 'puzzle_standing_shown'; params: { rank: number; total: number; surface: 'trainer' | 'leaderboard' } }
  | { name: 'puzzle_standing_opened'; params: { rank: number; surface: 'trainer' | 'leaderboard' } }
  | {
      name: 'puzzle_standing_cta';
      params: { action: 'signup' | 'login'; rank: number; surface: 'trainer' | 'leaderboard' };
    }
  // The softer line, for guests who do not clear the board's gate yet. Kept a
  // SEPARATE event rather than a flag on `puzzle_standing_shown`, because the
  // two describe different populations -- roughly 200 who qualify against 2158
  // who do not -- and merging them would bury the smaller, more valuable one in
  // a ratio dominated by the larger.
  | { name: 'puzzle_standing_prompt'; params: { surface: 'trainer' | 'leaderboard' } }
  /*
    The run boards' own sign-in prompt (2026-08-16).
    
    ITS OWN NAME, not another `surface` on `puzzle_standing_prompt`. That event
    measures an offer built on a RANK the server computed for this visitor; this
    one is shown to every signed-out reader of a run board and names no rank at
    all. Folding them together would inflate a number two other surfaces already
    report, which is the mistake `puzzle_full_analysis_opened` was created to
    avoid.
  */
  | { name: 'run_board_signin_prompt'; params: { length: number } }
  // Giving up and looking, counted properly for the first time (2026-08-13).
  //
  // The attempt log CANNOT answer this. `reportPuzzleResult` returns early once
  // a puzzle has been reported and the first wrong move reports it, so a reveal
  // that follows a failure -- the commonest kind -- never reaches the server
  // with `frozen_reason = 'solution'`. Any reveal rate read from the database
  // is therefore a floor, not a count, and the 8x fall measured after the
  // 2026-08-10 release is partly a measurement artefact of unknown size.
  //
  // `after_failure` is the field that matters: giving up mid-fight and never
  // engaging at all are different behaviours that the old number merged.
  | { name: 'puzzle_solution_revealed'; params: { after_failure: boolean; puzzle_rating: number } }
  // The explanation panel on /puzzles (2026-10-21). `outcome` separates a
  // solver checking why it worked from one who gave up.
  | { name: 'puzzle_explanation_opened'; params: { outcome: 'solved' | 'revealed'; puzzle_rating: number; in_run: boolean } }
  // The Explain button shown after a solve or a reveal, once per puzzle: the denominator of
  // puzzle_explanation_opened (#521).
  | { name: 'puzzle_explain_offered'; params: { outcome: 'solved' | 'revealed'; in_run: boolean } }
  // A solved puzzle shared from its card (#903): the share sheet or a copied link; `faster_than` the speed step shown
  // (60-95), 0 when none was.
  | { name: 'puzzle_shared'; params: { method: 'share_sheet' | 'copied'; faster_than: number; top: number } }
  // What a solver chooses to train (#521): the settings card's picker opened, and each choice made there or on
  // the run setup card. `value` is the choice ('auto' or a band label for strength, a theme key, an area, a length).
  // "Try other lines" pressed after a puzzle (#521, the new arrangement).
  | { name: 'puzzle_try_lines'; params: { outcome: 'solved' | 'revealed' } }
  | { name: 'puzzle_filter_opened'; params: { surface: 'settings' | 'train' | 'practice' } }
  | { name: 'puzzle_filter_changed'; params: { kind: 'theme' | 'strength' | 'area' | 'mode' | 'length'; value: string; surface: 'settings' | 'run_setup' | 'train' | 'practice' } }
  // A card of /puzzles at least half on screen, once per card per page load (#521): whether stacked (phone)
  // visitors ever reach the lower cards.
  | { name: 'puzzle_card_seen'; params: { card: string; layout: 'columns' | 'stacked' } }
  | { name: 'puzzle_explanation_result'; params: { status: 'ready' | 'pending' | 'limited' | 'unavailable' } }
  | { name: 'puzzle_explanation_closed'; params: { ms_open: number; via: 'close' | 'next_puzzle' | 'other_panel' } }
  /** B3: the "About this trainer" panel opened from the Go to card. */
  | { name: 'puzzle_about_opened'; params: { in_run: boolean } }
  // ── Board workspace controls (2026-08-13) ───────────────────────────────
  // THESE HAD NO EVENTS AT ALL, which is why focus mode "never triggered": it
  // was never instrumented, so no usage level could have produced a row. The
  // owner went looking for the number and found nothing, and nothing was the
  // literal truth. Reported as a tracking problem; it was a missing feature of
  // the tracking.
  //
  // `enabled` rather than a toggle count, because entering and leaving are
  // different acts: leaving immediately means the mode was not what they
  // wanted, and a single counter cannot tell that from a long session.
  //
  // Focus mode is DESKTOP ONLY by construction (`onToggleFocusMode` is
  // undefined below the lg breakpoint), so a zero here is a statement about
  // desktop visitors and must not be read as "nobody uses it" site-wide.
  | { name: 'focus_mode_toggled'; params: { enabled: boolean; surface: 'puzzles' | 'play_online' | 'play_computer' | 'analysis' | 'champion_challenge' | 'champion_game' | 'live_game' | 'opening_trainer' | 'shared_game' } }
  // The Master's voice on /play (#186 D8). `enabled` is the state being entered.
  | { name: 'master_voice_toggled'; params: { enabled: boolean; surface?: 'opening_trainer' } }
  // The voice's volume slider (#310 desktop; #401 A3 the touch pop-up, `surface: 'touch_popup'`). Sent once per
  // change, when the slider is let go. `volume` 0-100.
  | { name: 'master_voice_volume_set'; params: { volume: number; surface?: 'touch_popup' } }
  // /play games, every level (#186 D10): none existed, so the Master could not be compared with Stockfish.
  | { name: 'computer_game_first_move_start'; params: { level: number } }
  | { name: 'computer_game_started'; params: { opponent: 'stockfish' | 'master' | 'champion'; level: number; color: 'white' | 'black'; from_position: boolean } }
  | { name: 'computer_game_finished'; params: { opponent: 'stockfish' | 'master' | 'champion'; level: number; result: 'win' | 'loss' | 'draw'; moves: number; master_fell_back: boolean } }
  // #416: a game's PGN copied or downloaded, by who it was against and where (register both parameters in GA4).
  | { name: 'game_pgn_copied'; params: { mode: PgnExportMode; surface: PgnExportSurface } }
  | { name: 'game_pgn_downloaded'; params: { mode: PgnExportMode; surface: PgnExportSurface } }
  /* A game picked from the Game card's list of the event's games (2026-12-02). */
  | { name: 'viewer_game_picked'; params: { surface: 'live_game' | 'match_game' } }
  | { name: 'game_shared'; params: { mode: PgnExportMode; surface: PgnExportSurface; method: 'share_sheet' | 'link_copied' } }
  // The theme picker moved onto /puzzles on 2026-08-10 and has never reported
  // anything either. Worth knowing which themes are actually chosen before any
  // more are drawn, and whether the default is ever changed at all.
  | { name: 'site_theme_changed'; params: { theme: 'light' | 'dark'; surface: 'nav' | 'menu' } }
  | { name: 'board_theme_changed'; params: { theme_id: string; surface: 'puzzles' | 'play_online' | 'play_computer' | 'analysis' | 'champion_challenge' | 'champion_game' | 'live_game' | 'opening_trainer' | 'shared_game' | 'game_review' } }
  | { name: 'online_full_analysis_opened'; params: { source: 'compact' } }
  | { name: 'computer_full_analysis_opened'; params: { source: 'compact' } }
  | { name: 'champion_full_analysis_opened'; params: { source: 'compact' } }
  | { name: 'opening_full_analysis_opened'; params: { source: 'compact' } }
  // Opening trainer (plan F1, F13): a training session started (a Resume too), and a line
  // played to its end, `trained` when every move was right first time. The return measure
  // itself is server-side (feature_uses + opening_sessions); these segment it in GA4.
  // Prerender plan A14 (2026-11-19): once per load of a page built at deploy time: taken over in place (hydrate) or
  // built from scratch (create), and how many hydration mismatches React recovered from. The production signal that a
  // built page and the browser's first render agree.
  // #564: the cookie banner's answer (consent rate for UK/EEA visitors). Sent after the Consent Mode update.
  | { name: 'consent_choice'; params: { choice: 'accept_all' | 'reject_all' | 'choose'; measurement: boolean; advertising: boolean } }
  | { name: 'prerender_load'; params: { route: string; mode: 'hydrate' | 'create'; recoverable_errors: number } }
  | { name: 'opening_session_started'; params: { repertoire: string; scope: 'main' | 'secondary' | 'both'; resumed: boolean; from_position: boolean; focus?: 'mistakes' | 'review' } }
  | { name: 'opening_line_finished'; params: { repertoire: string; trained: boolean } }
  // #337: an opening chosen in the Repertoire card; `from_welcome` when it ended the welcome (a first visit, or asked for again).
  | { name: 'opening_repertoire_chosen'; params: { repertoire: string; from_welcome: boolean } }
  // the Opening principles item at the top of the list (2026-11-26)
  | { name: 'opening_principles_opened'; params: { from_repertoire: string } }
  // One-panel plan F4: a move between Learn and Train by the player (the tab, Train from here, Train this line), and a
  // guide opened (from the head's list, the list while a training session runs, his suggestion, the main page).
  | { name: 'opening_mode_switched'; params: { to: 'learn' | 'train'; from: 'tab' | 'train_from_here' | 'train_this_line' } }
  | { name: 'opening_guide_opened'; params: { guide: string; from: 'head' | 'master' | 'first_visit' | 'during_line' } }
  /*
    #428 D7, GUIDED GAMES (analysis 3.8). Parameter names reuse the registered ones (`kind`, `outcome`, `to`); new
    ones to register: `level` (also computer_game_finished's), and the end's counts as custom metrics (hints,
    takebacks, warnings, mistakes).
  */
  // the server started the guided game (the day's free one taken), at his level's rating
  | { name: 'guided_game_started'; params: { level: number } }
  /* The ask in the panel when today's free guided game is used (owner, 2026-12-04): after the first move of a refused
     game (`during`), or at New game once the browser knows (`start`); and Play without his help pressed. */
  | { name: 'guided_ask_shown'; params: { moment: 'during' | 'start' } }
  | { name: 'guided_ask_unguided'; params: { moment: 'during' | 'start' } }
  | { name: 'guided_warning_shown'; params: { kind: 'mate_allowed' | 'loss' | 'draw_thrown' } }
  // free: after a warning; counted: one of the game's three
  | { name: 'guided_takeback'; params: { kind: 'free' | 'counted' } }
  // what a Hint press showed: the trainer's hints, the piece, SF's move (an endgame)
  | { name: 'guided_hint'; params: { kind: 'hints' | 'piece' | 'move' } }
  // what Why? answered: the trainer's reasons, his weak move, what the position asks (an endgame), nothing
  | { name: 'guided_why'; params: { kind: 'reasons' | 'weak' | 'position' | 'none' } }
  | { name: 'guided_principles_opened'; params: Record<string, never> }
  | { name: 'guided_game_ended'; params: { outcome: 'win' | 'loss' | 'draw'; hints: number; takebacks: number; warnings: number; mistakes: number } }
  // the summary's "Work on next" link
  | { name: 'guided_work_on_clicked'; params: { to: string } }
  | { name: 'live_full_analysis_opened'; params: { source: 'compact' } }
  | { name: 'review_full_analysis_opened'; params: { source: 'compact' } }
  // PZ-043. Its OWN name, deliberately: `analysis_enabled` means the visitor
  // turned the analysis product on, and reusing it here would inflate a number
  // that `/analysis` and the Champions viewers already report. `source` exists
  // because a second entry point to the same board is planned.
  | { name: 'puzzle_full_analysis_opened'; params: { source: 'compact' | 'resolved_action' } }
  // ── /puzzles: bounded runs (TRAINING_SYSTEM E8a) ────────────────────────
  // Phase D built sessions and emitted NOTHING, so "do runs get finished" —
  // the plan's headline count (§9) — had no data behind it at all. These are
  // the three events that answer it.
  //
  // `started` fires only for a run this page actually created. Adopting an
  // active run after a 409, or finding one on mount after a reload, is not a
  // start, and counting it as one would inflate the denominator with reloads.
  //
  // `completed` is NOT fired where the client decides a run looks done. It
  // fires when the SERVER's status flips to `completed`, which happens by
  // counting attempt rows — the same reason `endSession` now refuses the word
  // from a caller (E0/F10). Otherwise this measures the page's opinion of
  // itself.
  //
  // `area` is 'all' rather than absent for a whole-corpus run, so the
  // dimension is never empty in GA4 — an unset parameter and a run with no
  // scope are different things and read identically in a report.
  | { name: 'puzzle_session_started'; params: { selection: string; area: string; total: number; rated: boolean } }
  | { name: 'puzzle_session_completed'; params: { selection: string; area: string; total: number; solved: number; rated: boolean; ms_duration: number } }
  | { name: 'puzzle_session_abandoned'; params: { selection: string; area: string; total: number; completed: number; solved: number; rated: boolean } }
  // ── /puzzles: plans and baselines (TRAINING_SYSTEM E8b) ─────────────────
  // §9's counts: does anyone take the baseline, does anyone accept the one
  // offer, and does a plan that gets built get followed. `plan_shown` fires on
  // the PREVIEW — the plan a player read and did not take is the interesting
  // half of that ratio, and without it "plans created" has no denominator.
  | { name: 'plan_offer_shown'; params: { form: string; area: string } }
  | { name: 'plan_offer_answered'; params: { form: string; area: string; accepted: boolean } }
  /*
    Email reminders (EMAIL_REMINDERS_IMPLEMENTATION_PLAN C5). `source` is where it happened:
    the live card's offer (`first_session`), plan setup, the training record, or the
    /reminders page an email links to.
  */
  | { name: 'reminder_offer_shown'; params: { signed_in: boolean } }
  | { name: 'reminder_offer_accepted'; params: { signed_in: boolean } }
  | { name: 'reminder_offer_dismissed'; params: { signed_in: boolean } }
  | { name: 'reminder_sign_in_started'; params: { source: string } }
  | { name: 'reminder_turned_on'; params: { source: string } }
  | { name: 'reminder_turned_off'; params: { source: string } }
  /* #521 Phase F: a buyer without an account chose their password from the email's link. */
  | { name: 'guest_password_set'; params: Record<string, never> }
  /* #521 Phase F (F7b): a password account changed its email on /membership. */
  | { name: 'account_email_changed'; params: Record<string, never> }
  /*
    `surface` SAYS WHERE IT HAPPENED, and it exists because the plan moved onto
    a page of its own on 2026-08-06 (A7).

    Setup, the preview and the schedule left the trainer's card for
    `/puzzles/plan`. Without this parameter the split would read as a conversion
    collapse when the behaviour merely moved — the same trap as the 08-02
    `send_page_view` fix, where denominators changed under a metric nobody
    re-based. With it, "did moving it off the card cost us plans" is one
    breakdown rather than an argument.
  */
  | { name: 'plan_shown'; params: { sessions: number; positions: number; weeks: number; mixed: boolean; emphasis: string; surface: PlanSurface } }
  | { name: 'plan_created'; params: { sessions: number; positions: number; weeks: number; mixed: boolean; emphasis: string; surface: PlanSurface } }
  | { name: 'plan_session_started'; params: { area: string; total: number; kind: string; surface: PlanSurface } }
  | { name: 'plan_calendar_exported'; params: { format: 'ics'; plan_items: number; has_times: boolean } }
  /* The World Championship match in a visitor's calendar: one game to Google, or every game as .ics. */
  | { name: 'match_calendar_added'; params: { method: 'google' | 'ics'; game: number | 'all'; surface: 'hub' | 'game' | 'article' } }
  | { name: 'match_video_played'; params: { surface: 'hub' | 'game' | 'recap' | 'event_day'; video: 'trailer' | 'upcoming' | 'live' | 'replay' | 'short'; game?: number } }
  /* /game-review (#761): a game sent on to its report, and how it came in. */
  | { name: 'game_review_submitted'; params: { source: 'pgn' | 'lichess' | 'chesscom' | 'file' | 'fen' | 'lichess_user' | 'chesscom_user' | 'saved' | 'extension' } }
  /* #901: a game handed in by a link (the browser extension) that was refused, and why. `state` is registered. */
  | { name: 'game_review_handed_refused'; params: { state: 'unreadable' | 'no_result' | 'empty' } }
  /* #901: a store's button for the extension on /game-review. `to` is registered (nav_link_clicked); no new dimension. */
  | { name: 'extension_store_clicked'; params: { to: 'chrome' | 'edge' | 'firefox' | 'safari'; source: 'top' | 'how_to' } }
  /* #1307: from a guide to the review. `source` is registered (extension_store_clicked). */
  | { name: 'guide_review_clicked'; params: { source: 'middle' | 'example' } }
  /* #901: the extension's video pressed on /game-review. `surface` is registered. */
  | { name: 'extension_video_played'; params: { surface: 'game_review' } }
  /* #897: a player's last games asked for by username, and what came back. `state`, not `step`: the property's 50
     event-scoped dimensions are all used, and `state` is already registered (2026-12-13). */
  | { name: 'game_import_list'; params: { site: 'lichess' | 'chesscom'; state: 'shown' | 'example' | 'empty' | 'failed' } }
  /* #897: one of those games picked, on /game-review or /analysis. */
  | { name: 'game_import_picked'; params: { site: 'lichess' | 'chesscom'; surface: 'game_review' | 'analysis' } }
  /* #898: a game saved (a new one), a save refused at the free plan's 20, a saved game reopened. `surface` only: the
     property's 50 event dimensions are full. */
  | { name: 'game_saved'; params: { surface: 'game_review' | 'analysis' } }
  | { name: 'game_save_limit'; params: { surface: 'game_review' | 'analysis' } }
  | { name: 'saved_game_opened'; params: { surface: 'game_review' | 'analysis' } }
  /* /game-review/game (#761 D): the report shown on the review board, with how the game came in; and Review another game opened. */
  /* `play_computer`: the review of a game just played on /play (#761 E2e). */
  | { name: 'game_review_report_shown'; params: { source: 'pgn' | 'lichess' | 'chesscom' | 'file' | 'fen' | 'lichess_user' | 'chesscom_user' | 'saved' | 'extension' | 'play_computer' | 'play_online' | 'champion_game' | 'live_game' | 'analysis' | 'shared_game' } }
  | { name: 'game_review_another'; params: { step: 'opened' } }
  /* The first step into a reviewed game, and how it was taken: the Start review button, the board's own controls
     (arrows, keys, wheel), the report's graph or table, or the move list. */
  | { name: 'game_review_started'; params: { how: 'button' | 'board' | 'report' | 'list' } }
  /* The reader's first press on a move card's reason in this browser (it draws on the board): the hand cue answered. */
  | { name: 'game_review_reason_shown'; params: { list: 'played' | 'better' } }
  /* A free-plan daily limit met (#46 funnel stage 7; FUNNEL_EVENT_CONTRACT names it `limit_reached`). */
  | { name: 'limit_reached'; params: { feature: 'game_report' | 'explain_position' | 'challenge_session' | 'opening_session' | 'opening_variation' | 'game_puzzles' | 'puzzle_explanation' | 'puzzle' | 'guided_game' } }
  /* The way to Premium from the daily-limit dialog, and which feature ran out. */
  | { name: 'premium_link_clicked'; params: { from: 'limit_dialog'; feature: 'game_report' | 'explain_position' | 'challenge_session' | 'opening_session' | 'opening_variation' | 'game_puzzles' | 'puzzle_explanation' | 'puzzle' | 'guided_game' } }
  /* The other ways to Premium and the Membership page (#467 plan B6): where the visitor came from. */
  | { name: 'premium_link_clicked'; params: { from: 'account_menu' | 'membership' | 'profile' | 'footer' | 'pending_line' | 'explanation_panel' | 'puzzle_ask' | 'puzzle_run_button' | 'header' | 'mobile_menu' | 'home_band' | 'puzzle_count' | 'guided_ask' } }
  /** #559: the ask's offers to stay on the site, pressed: where it led. */
  | { name: 'puzzle_ask_offer'; params: { to: 'guided_game' | 'opening_session' | 'champions' } }
  /** A link to one of our own accounts elsewhere (2026-11-25: the YouTube channel, from the footer). */
  | { name: 'social_link_clicked'; params: { network: 'youtube'; from: 'footer' } }
  /** Our Android app's page on Google Play opened (2026-12-23): the footer's badge or the phone home page's line. */
  | { name: 'android_app_clicked'; params: { from: 'footer' | 'home' } }
  /** A footer link pressed (2026-12-12, FOOTER_UPDATE_ANALYSIS): which of the sitewide links are used. */
  | { name: 'footer_link_clicked'; params: { to: string } }
  /* /membership seen (#467 plan B6): the first block the visitor got (status, plans, signIn, couldNotCheck...). */
  | { name: 'membership_viewed'; params: { state: string } }
  /* A Premium invitation on /premium (grants plan D6): what the server answered. Never the token or an email. */
  | { name: 'premium_invite'; params: { state: 'invited' | 'invalid' | 'granted' | 'already_yours' | 'already_granted' | 'wrong_email' | 'used_by_other' | 'sign_in_again' | 'unconfirmed' } }
  /*
    Puzzles from the player's own games (#245 own games C5), on /puzzles/from-games: the games read
    (from a PGN or from the games played here), a run started, and how it ended. Counts only: no
    game, name or move is sent.
  */
  | { name: 'game_puzzles_games_read'; params: { source: 'pgn' | 'site'; games: number; analysable: number } }
  | { name: 'game_puzzles_run_started'; params: { games: number } }
  | { name: 'game_puzzles_run_ended'; params: { outcome: 'done' | 'stopped' | 'limit'; games_saved: number; puzzles: number } }
  /* A plan's buy button on the Premium page; `signed_in` false means it led to sign-in first. */
  | { name: 'premium_buy_clicked'; params: { plan: 'yearly' | 'monthly' | 'one_year'; signed_in: boolean; control?: 'plans' | 'sticky_bar' | 'extend' | 'ask' | 'membership' | 'limit_dialog' | 'opening_button' | 'guided_ask';
    /* #521 B3: the visit came from the puzzle ask (its link carries `from=puzzle_ask`, kept through sign-in). */
    from?: 'puzzle_ask' } }
  /* #521 B: a checkout opened by itself after "Sign in to buy" (the page redirects to Stripe). `control` says how,
     `from` where the visit began (B3: both already registered in GA4, 2026-11-24). */
  | { name: 'premium_checkout_started'; params: { plan: 'yearly' | 'monthly' | 'one_year'; control: 'sign_in'; from?: 'puzzle_ask' } }
  /* A plan card chosen on the Premium page (#261); the buy button buys the chosen one. */
  | { name: 'premium_plan_selected'; params: { plan: 'yearly' | 'monthly' | 'one_year' } }
  /* #559: a Premium purchase the server confirmed, after the return from checkout (purchaseEvent.ts). GA4's own
     `purchase` event, so Google Ads can import it; `value` is the amount paid, tax included, in `currency`;
     `transaction_id` lets GA4 drop a repeat. Never an identity or an email. */
  | { name: 'purchase'; params: { transaction_id: string; value?: number; currency?: string; kind: 'pass' | 'subscription'; provider: 'stripe' | 'paddle' } }
  /*
    The DENOMINATOR for the move. `plan_setup_opened` counts intent to build one
    and `from` says what prompted it — the standing card, the one offer, or a
    link. `plan_details_opened` counts how often the page is wanted at all,
    which is the question "was a whole page the right call" in its most direct
    form.
  */
  | { name: 'plan_setup_opened'; params: { from: 'card' | 'offer' | 'page' } }
  | { name: 'plan_details_opened'; params: { from: 'card' } }
  /*
    #549: after three weeks away the plan page offers a new plan. `shown` once
    per visit that shows it; `new_plan` / `pick_up` for the choice. Register
    `action` as a GA4 event parameter when this ships.
  */
  | { name: 'plan_renew_offer'; params: { action: 'shown' | 'new_plan' | 'pick_up' } }
  /*
    The training record's success test (#107): of the players who open it, how
    many act on its next step. `viewed` is the denominator and carries the step
    that was shown, so a low click rate can be read per kind of advice rather
    than as one number. `primary` separates the recommendation from the smaller
    links under it. Whether a session follows is read from the puzzle events
    that come after the click in the same GA4 session.
  */
  | { name: 'training_record_viewed'; params: { next_step: TrainingRecordStep; other_steps: number; signed_in: boolean } }
  | { name: 'training_record_next_step'; params: { step: TrainingRecordStep; primary: boolean } }
  /* #109: a pattern row's Replay link. Its run's own events say whether it was played. */
  | { name: 'training_record_pattern_replay'; params: { motif: string; missed: number } }
  /* #42: someone pressed the contact email link. GA4's automatic outbound clicks do not
     count `mailto:` links, so nothing else measures it. Views of /contact are its
     page_view, which is why there is no separate view event. `surface` says which link,
     so entry points added elsewhere can be compared with the contact page. A click is
     intent, not a sent message: a device with no mail app opens nothing. */
  | { name: 'contact_email_clicked'; params: { surface: 'contact_page' } }
  /* #43: the contact form. `submitted` fires only once the server has stored the message,
     so it counts messages we actually have. No message text, and no address, ever.
     `surface` is the door the visitor came through (#44): 'contact_page' when none. */
  | { name: 'contact_form_submitted'; params: { category: string; has_email: boolean; surface: SupportSurface } }
  /* #44: a way to the contact form was pressed, and from where. */
  | { name: 'support_entry_clicked'; params: { surface: SupportSurface } }
  /* #308: an item of the Play list in the nav was pressed. `item` is which one, `surface` the desktop row or the
     phone menu. A click on Play itself is not here: it is the /play page_view, as it was before the list. */
  | { name: 'nav_play_menu_clicked'; params: { item: 'master' | 'online' | 'friend'; surface: 'desktop' | 'mobile' } }
  /* The Puzzles list in the nav, the same shape as Play's: `puzzles` is the trainer, `my_games` the own-game puzzles. */
  | { name: 'nav_puzzles_menu_clicked'; params: { item: 'puzzles' | 'my_games'; surface: 'desktop' | 'mobile' } }
  /** #662: the five-menu header's Train, Champions and Analysis lists (Play keeps nav_play_menu_clicked). */
  | { name: 'nav_menu_clicked'; params: { menu: 'train' | 'champions' | 'analysis' | 'live' | 'news'; item: string; surface: 'desktop' | 'mobile' } }
  /* Any link pressed in the nav (owner, 2026-11-29): `to` the path it goes to, `from` the page it was pressed on.
     For the improver campaign: a visitor who lands on `/` and chooses from the nav, not a chooser card, is counted. */
  | { name: 'nav_link_clicked'; params: { to: string; from: string } }
  /* #1308: a tool opened from an event's page. `to` and `from` are registered (nav_link_clicked); no new dimension. */
  | { name: 'event_tool_clicked'; params: { to: string; from: string } }
  /* #762: the slowest tap, click or key press of a page load (inpWatch.ts): which page, which item, how slow. */
  | { name: 'inp'; params: InpReport }
  /* #510: puzzles made from a Game report, and how many; side_known false means both colours (R3). */
  | { name: 'report_puzzles_made'; params: { puzzles: number; side_known: boolean } }
  | { name: 'report_puzzles_solve_clicked'; params: { puzzles: number } }
  | { name: 'contact_form_failed'; params: { reason: 'invalid' | 'rate_limited' | 'network' | 'server' } }
  | { name: 'signed_in'; params: { provider: 'google' | 'cognito' } }
  /**
   * An account was created (#46, funnel stage 4; GA4's recommended event name, for Ads).
   * Email: when the code is confirmed. Google: when the sign-in started from the sign-up
   * page. A first Google sign-in from the login page is a sign-up GA4 cannot see; the
   * funnel's own record is `users.created_at` on the server, which sees every one.
   */
  | { name: 'sign_up'; params: { method: 'email' | 'google' } };

/** The kinds of advice the training record gives. Mirrors `NextStep['kind']`. */
export type TrainingRecordStep = 'replay' | 'plan' | 'untried' | 'stale' | 'weakness' | 'none';

/** The doors to the contact form (#44). Reported on the click and on the message. */
export const SUPPORT_SURFACES = [
  'contact_page', 'error_boundary', 'not_found', 'load_error', 'account_menu', 'mobile_menu', 'profile',
] as const;
export type SupportSurface = (typeof SUPPORT_SURFACES)[number];

/** Where a plan event happened. See the `surface` note on the plan events. */
export type PlanSurface = 'card' | 'plan_page';

/**
 * Event parameters GA4 reads as the visit's traffic source, renamed before sending.
 * WHY (2026-12-12): our events sent `source` ('compact', 'token_refresh', 'gameviewer', 'pgn'...), and GA4 took it as
 * the session's source: from 20 Nov, sessions were filed under those words instead of Google, ChatGPT or
 * direct, so no page's real referrer could be read. The event types keep their names; only the wire name changes.
 */
const TRAFFIC_SOURCE_PARAMS: Record<string, string> = { source: 'origin', medium: 'origin_medium', campaign: 'origin_campaign' };

export function toGtagParams(params: Record<string, unknown> | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params ?? {})) out[TRAFFIC_SOURCE_PARAMS[k] ?? k] = v;
  return out;
}

export function logGA4Event<E extends GA4Event>(event: E): void {
  if (!MEASUREMENT_ID) return;
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', event.name, {
    ...toGtagParams((event as { params?: Record<string, unknown> }).params),
    send_to: MEASUREMENT_ID,
  });
}
