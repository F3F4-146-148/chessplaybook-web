/**
 * THE VISUAL REDESIGN'S TWO SWITCHES (VISUAL_REDESIGN_IMPLEMENTATION_PLAN B1).
 *
 * Committed constants, not environment variables: the deploy workflow passes a fixed list of
 * variables (`deploy.yml`, `deploy/resolve-deploy-target.sh`), and an env-only switch is invisible
 * in the repository (the 08-06 E10 lesson). Turning one on is a commit; rolling back is a revert.
 *
 * DESIGN_V2_LIVE  design v2: the colour roles of `designV2.tokens.ts`, the nav and the footer.
 *                 The build writes `data-design="v2"` on `<html>` (vite.config.ts), so the rules
 *                 apply before first paint and the critical-CSS step inlines them. Light-theme
 *                 visitors are unaffected: every v2 rule is scoped `:not([data-theme="light"])`.
 * HOME_V2_LIVE    the new homepage (phase C). `Index.tsx` renders today's homepage while it is off,
 *                 so the two roll back separately.
 *
 * With both off the site is exactly today's; every guard, `verify-theme-colors-unchanged` included,
 * passes unchanged. In DEV the preview switch at /dev/home-v2 can still turn v2 on for a session.
 *
 * Imported by `vite.config.ts`, so relative imports only and no DOM.
 */
export const DESIGN_V2_LIVE: boolean = true;
export const HOME_V2_LIVE: boolean = true;
/**
 * HOME_ALWAYS_DARK  the homepage drawn dark whatever the visitor chose (owner D3, 2026-11-13: its photo stage was built
 *                   for dark). Off since 2026-12-04 (owner): the homepage follows the theme, with the board pages' light
 *                   picture ("Morning") in light, and the sun/moon switch shows there too. On again restores the rule.
 */
export const HOME_ALWAYS_DARK: boolean = false;

/**
 * THE MASTER'S TWO SWITCHES (MASTER_CHARACTER_IMPLEMENTATION_PLAN A2, #186).
 *
 * MASTER_LIVE  the Master's pictures on the board pages and the "Show the Master" control. Off, every
 *              page is exactly today's: `MasterPortrait` renders nothing and the control is not drawn.
 * MAIA_LIVE    Maia-1 plays the Master's levels on /play (Phase C-D). Off, those levels fall back to
 *              the Stockfish definitions kept for this purpose.
 *
 * Both start OFF and are turned on by a commit when their phase ships.
 */
export const MASTER_LIVE: boolean = true;
export const MAIA_LIVE: boolean = true;

/**
 * GUIDED GAMES AGAINST THE MASTER (#428, GUIDED_GAME_IMPLEMENTATION_PLAN D1). On, /play's Game card shows the
 * "Guided game" switch and a guided game can be played (warnings, takebacks, Hint and Why?). Off, /play is exactly
 * today's; in DEV `?guidedMock=1` (or `=warn`) still shows it, as in Phase A. Turned on for production by the release
 * commit (E4, `GUIDED_RELEASED`); before it, a build made with `VITE_GUIDED_LIVE=on` has it (staging, for the owner's
 * E3 test), as the progress moment's switch does. Declared below BUILD_ENV, which it reads.
 */
const GUIDED_RELEASED = true;

/**
 * THE PUZZLE PROGRESS MOMENT (#418): after a few clean solves the card under the live card shows the sitting's graph
 * and the Master says what he saw. On in development, and in a build made with `VITE_PROGRESS_MOMENT_LIVE=on` (the
 * staging environment's variable, read by deploy.yml); off on production until the launch (plan D2). The server's
 * own switch (`PROGRESS_MOMENT_LIVE=on`) must be on too, or no moment is ever sent.
 */
// `?.`: this file is also read by vite.config.ts and the build scripts in Node, where `import.meta.env` is undefined
// (found starting the dev server: the config failed to load); there it reads as off.
const BUILD_ENV = (import.meta as { env?: { DEV?: boolean; VITE_PROGRESS_MOMENT_LIVE?: string; VITE_GUIDED_LIVE?: string; VITE_HOME_DAY_LIVE?: string } }).env;
/* #428: see GUIDED_RELEASED above. */
export const GUIDED_LIVE: boolean = GUIDED_RELEASED || BUILD_ENV?.VITE_GUIDED_LIVE === 'on';
export const PROGRESS_MOMENT_LIVE: boolean = BUILD_ENV?.DEV === true || BUILD_ENV?.VITE_PROGRESS_MOMENT_LIVE === 'on';
/* #654 plan D4: the champion bots on /play (Fischer, Carlsen). Released 2026-12-10 after the owner played them; false hides them again. */
export const CHAMPION_BOT_LIVE: boolean = true;

/**
 * THE NEW /PUZZLES ARRANGEMENT (#521, plan B2), for the whole traffic when on (owner, 2026-11-26: no half-and-half
 * test, today's page sells nothing). `features/puzzles/lib/layoutArm.ts`. Off until the arrangement is finished;
 * `?layout=b` shows it in any build meanwhile, `?layout=a` today's page.
 */
export const PUZZLES_NEW_LAYOUT_LIVE: boolean = true;

/**
 * THE ONE-PANEL /PUZZLES (board pages plan, the owner's mocks; released with the owner's go, 2026-12-04): the board
 * and one panel on the home page's picture. `layoutArm.ts`. `?layout=b` brings back the two-lane page for a tab.
 * Off: the two-lane page again for everyone (the built page follows the switch: rebuild and deploy).
 */
export const PUZZLES_ONE_PANEL_LIVE: boolean = true;

/**
 * THE ONE-PANEL /PLAY (board pages plan Phase C, the owner's mock frames 7-7f, 2026-12-04: "keep existing
 * functionality and combine with the new design"): the board with the players above and below it, and one panel on
 * the home page's picture. `features/play/lib/playLayoutArm.ts`. `?layout=b` brings back the two-lane page for a tab.
 * Off: the two-lane page again for everyone (the built page follows the switch: rebuild and deploy).
 */
export const PLAY_ONE_PANEL_LIVE: boolean = true;

/**
 * THE ONE-PANEL /OPENINGS (opening trainer one-panel plan, approved by the owner 2026-12-04): the board and one panel
 * (the opening as a dropdown, Learn | Train, Guides; the Master; Moves or the session; one action row).
 * `features/openings/lib/openingsLayoutArm.ts`. `?layout=c` shows it for a tab while this is off; `?layout=b` brings
 * back the two-lane page for a tab once it is on. The built page follows the switch: rebuild and deploy.
 */
export const OPENINGS_ONE_PANEL_LIVE: boolean = true;

/**
 * "YOUR DAY" ON THE HOME PAGE (#662, plan HOMEPAGE_PREMIUM Phase D): for a visitor who used the site in the last 14
 * days, today's free counts and the Master's greeting on the right of the hero (on a phone under the board card).
 * Read by the build (vite.config.ts writes the pre-paint script only when on) and by `HomeHero`. Off, no browser
 * storage can bring it back. On in a build made with `VITE_HOME_DAY_LIVE=on` (staging first, as the guided games);
 * released by making this `true`. In DEV `?day=1` (your own record) or `?day=demo` shows it for this visit.
 */
export const HOME_DAY_RELEASED = false;
export const HOME_DAY_LIVE: boolean = HOME_DAY_RELEASED || BUILD_ENV?.VITE_HOME_DAY_LIVE === 'on';
