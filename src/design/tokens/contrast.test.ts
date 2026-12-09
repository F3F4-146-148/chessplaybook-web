import { describe, expect, it } from 'vitest';
import { COLOR_ROLES, darkTheme, lightTheme, type ColorRole, type ColorTheme } from './color.tokens';
import { contrast, hslToRgb, over } from './contrast';
import { darkV2Extras, darkV2Roles } from './designV2.tokens';

/*
  THE CONTRAST GUARD (layout redesign B6). WCAG 2.2 AA for every pair of
  roles the site draws together, in both themes: 4.5:1 for text, 3:1 for
  boundaries and icons. Computed from the token values;
  `verify-theme-tokens.mjs` proves in a browser that the CSS serves exactly
  these values, so the numbers here are the numbers on screen.

  A pair is declared here because the site uses it, not because the roles
  happen to exist. A new combination in a component belongs in this list.
*/

const TEXT = 4.5;
const NON_TEXT = 3;

type Check = { label: string; fg: (t: ColorTheme) => [number, number, number]; bg: (t: ColorTheme) => [number, number, number]; min: number };
const role = (r: ColorRole) => (t: ColorTheme) => hslToRgb(t.roles[r]);
const alphaOver = (r: ColorRole, a: number, under: ColorRole) => (t: ColorTheme) => over(hslToRgb(t.roles[r]), a, hslToRgb(t.roles[under]));

const checks: Check[] = [];
const add = (label: string, fg: Check['fg'], bg: Check['bg'], min: number) => checks.push({ label, fg, bg, min });

// Every fill with its own text colour.
for (const r of COLOR_ROLES) {
  if (!r.endsWith('-foreground')) continue;
  const fill = r.replace(/-foreground$/, '') as ColorRole;
  add(`${r} on ${fill}`, role(r), role(fill), TEXT);
}
add('foreground on background', role('foreground'), role('background'), TEXT);
add('inverse-accent on inverse-surface', role('inverse-accent'), role('inverse-surface'), TEXT);

// Text roles on every surface they are drawn on.
const SURFACES: ColorRole[] = ['background', 'card', 'muted', 'popover', 'surface'];
const TEXT_ROLES: ColorRole[] = [
  'foreground', 'muted-foreground', 'link', 'success', 'warning', 'destructive',
  'live', 'event-day', 'win', 'loss', 'editorial',
  'move-brilliant', 'move-best', 'move-great', 'move-excellent', 'move-good',
  'move-inaccuracy', 'move-mistake', 'move-blunder', 'move-severe-blunder',
];
for (const s of SURFACES) for (const x of TEXT_ROLES) add(`${x} text on ${s}`, role(x), role(s), TEXT);
// The cookie banner (2026-12-08): its text, its link, its quieter lines, its focus ring and its buttons.
for (const x of ['banner-foreground', 'muted-foreground'] as ColorRole[]) add(`${x} text on banner`, role(x), role('banner'), TEXT);
add('focus ring on banner', role('ring'), role('banner'), NON_TEXT);

// Hover fills keep their label readable.
add('primary-foreground on primary/90 (hover)', role('primary-foreground'), alphaOver('primary', 0.9, 'background'), TEXT);
add('secondary-foreground on secondary/80 (hover)', role('secondary-foreground'), alphaOver('secondary', 0.8, 'background'), TEXT);
add('destructive-foreground on destructive/90 (hover)', role('destructive-foreground'), alphaOver('destructive', 0.9, 'background'), TEXT);
add('control-foreground on control-hover', role('control-foreground'), role('control-hover'), TEXT);
// #673: the secondary button's label on its tonal face and on its hover.
add('tonal-foreground on tonal', role('tonal-foreground'), role('tonal'), TEXT);
add('tonal-foreground on tonal-hover', role('tonal-foreground'), role('tonal-hover'), TEXT);
// The live badge lightens on hover, as its green-600 to green-500 did.
add('live-fill-foreground on live (hover)', role('live-fill-foreground'), role('live'), TEXT);

// Move badges write the page background colour on their fill.
for (const m of ['brilliant', 'best', 'great', 'excellent', 'good', 'inaccuracy', 'mistake', 'blunder', 'severe-blunder'] as const) {
  add(`background text on move-${m} badge`, role('background'), role(`move-${m}`), TEXT);
}

// Boundaries and icons, 3:1.
for (const s of ['background', 'card'] as ColorRole[]) {
  add(`focus ring on ${s}`, role('ring'), role(s), NON_TEXT);
  add(`border-strong on ${s}`, role('border-strong'), role(s), NON_TEXT);
  add(`primary as a boundary on ${s}`, role('primary'), role(s), NON_TEXT);
  for (const x of ['feature-explain', 'feature-puzzles', 'feature-play', 'feature-challenge', 'feature-openings',
    'medal-gold', 'medal-silver', 'medal-bronze', 'cycle-swiss', 'cycle-circuit', 'cycle-rating',
    'reason-threat', 'reason-centre', 'reason-development', 'reason-king', 'reason-structure'] as ColorRole[]) {
    add(`${x} icon on ${s}`, role(x), role(s), NON_TEXT);
  }
}
// The News card's quiet border separates the card from the PAGE, which is the
// side it was tuned against (3.22:1, owner 2026-08-02).
add('border-quiet against the page', role('border-quiet'), role('background'), NON_TEXT);

/*
  DESIGN V2 (visual redesign plan A4). Checked as a third theme: today's dark roles with
  `darkV2Roles` over them, exactly what the CSS emits under `data-design="v2"`. Its own
  properties (`darkV2Extras`) are checked where v2 draws them: the gold button's label on
  both stops of its gradient, the hairlines against the page and the card.
*/
const darkV2Theme: ColorTheme = { ...darkTheme, roles: { ...darkTheme.roles, ...darkV2Roles } };
const extra = (k: string) => () => hslToRgb(darkV2Extras[k]);
const v2Checks: Check[] = [
  { label: 'primary-foreground on gold-top (button gradient)', fg: role('primary-foreground'), bg: extra('gold-top'), min: TEXT },
  { label: 'primary-foreground on gold-bottom (button gradient)', fg: role('primary-foreground'), bg: extra('gold-bottom'), min: TEXT },
  { label: 'hairline against the page', fg: extra('hairline'), bg: role('background'), min: NON_TEXT },
  { label: 'hairline-warm against the page', fg: extra('hairline-warm'), bg: role('background'), min: NON_TEXT },
  { label: 'hairline-warm against a card', fg: extra('hairline-warm'), bg: role('card'), min: NON_TEXT },
];

/*
  ACCEPTED EXCEPTIONS, each with its reason. A failing pair not listed here
  fails the test; a listed pair that starts passing also fails it, so this
  list cannot go stale.
*/
const EXCEPTIONS: Record<string, string> = {
  'dark v2: hairline against the page':
    'Owner D2 (2026-11-13): the flat cards are accepted at the measured separation after looking at the phone chooser and /puzzles. The card is identified by its content, not by its edge.',
  /* The light theme's gold button edge (2.11:1 on a card) was excepted here until #673 made the light
     action colour blue, which passes as a boundary on both (2026-12-03). */
};

describe('WCAG contrast for every role pair, in every theme (dark, light, dark v2)', () => {
  const failures: string[] = [];
  const excepted: string[] = [];
  for (const [name, theme, list] of [['dark', darkTheme, checks], ['light', lightTheme, checks], ['dark v2', darkV2Theme, [...checks, ...v2Checks]]] as const) {
    for (const c of list) {
      const ratio = contrast(c.fg(theme), c.bg(theme));
      const key = `${name}: ${c.label}`;
      if (ratio >= c.min) continue;
      (key in EXCEPTIONS ? excepted : failures).push(`${key} = ${ratio.toFixed(2)} (needs ${c.min})`);
    }
  }

  it('checks a meaningful number of pairs', () => {
    expect(checks.length).toBeGreaterThan(150);
  });

  it('has no failing pair outside the accepted exceptions', () => {
    expect(failures).toEqual([]);
  });

  it('every accepted exception still fails, so the list cannot go stale', () => {
    expect(excepted.map((e) => e.split(' = ')[0]).sort()).toEqual(Object.keys(EXCEPTIONS).sort());
  });
});

/*
  THE GAME REPORT'S GRAPH (#374). White's area against Black's area; and every mark
  drawn on it (the move dots, the current-move line) stands out from both areas, by
  its own colour or by its `popover` ring, whichever is stronger (WCAG 1.4.11: the
  mark must be distinguishable from what is next to it). Checked in dark, light and
  dark v2.
*/
describe('the report graph: areas and marks, in every theme', () => {
  const themes = [['dark', darkTheme], ['light', lightTheme], ['dark v2', darkV2Theme]] as const;
  const MARKS: ColorRole[] = ['move-brilliant', 'move-inaccuracy', 'move-mistake', 'move-blunder', 'move-severe-blunder', 'link'];
  for (const [name, t] of themes) {
    it(`${name}: the two areas differ at 3:1`, () => {
      expect(contrast(hslToRgb(t.roles['graph-white']), hslToRgb(t.roles['graph-black']))).toBeGreaterThanOrEqual(NON_TEXT);
    });
    it(`${name}: every mark stands out from both areas`, () => {
      const fails: string[] = [];
      for (const m of MARKS) for (const area of ['graph-white', 'graph-black'] as ColorRole[]) {
        const a = hslToRgb(t.roles[area]);
        const best = Math.max(contrast(hslToRgb(t.roles[m]), a), contrast(hslToRgb(t.roles.popover), a));
        if (best < NON_TEXT) fails.push(`${m} on ${area} = ${best.toFixed(2)}`);
      }
      expect(fails).toEqual([]);
    });
  }
});
