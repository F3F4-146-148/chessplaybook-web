/**
 * The champions who have a page of their own (#654). Fischer's is the first (released 2026-12-09); each later one is
 * added here, and the gallery card links to it. The route is literal in routes.tsx, so a slug not listed stays 404.
 */
export const CHAMPION_PAGES: Readonly<Record<string, string>> = {
  fischer: '/champions/fischer',
  carlsen: '/champions/carlsen',
  sindarov: '/champions/sindarov',
};
