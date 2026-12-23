/** The app's five places and which one each page belongs to (owner, 2026-12-23: Home, Puzzles, Play, Review, Train). */
export type AppTab = 'home' | 'puzzles' | 'play' | 'review' | 'train';
/** The app's own screens, on the site's "/" (a fragment, so no new address exists for a search engine). */
export type AppScreen = 'home' | 'play' | 'review' | 'train' | 'settings';

export const TAB_ROOT: Record<AppTab, string> = {
  home: '/',
  puzzles: '/puzzles',
  play: '/#tab=play',
  review: '/#tab=review',
  train: '/#tab=train',
};

export function screenOf(hash: string): AppScreen {
  const tab = new URLSearchParams(hash.replace(/^#/, '')).get('tab');
  return tab === 'play' || tab === 'review' || tab === 'train' || tab === 'settings' ? tab : 'home';
}

export function tabOf(pathname: string, hash: string): AppTab {
  if (pathname === '/') {
    const screen = screenOf(hash);
    return screen === 'settings' ? 'home' : screen;
  }
  if (/^\/(openings|champion-challenge|courses-and-books)(\/|$)/.test(pathname)) return 'train';
  if (/^\/puzzles\/(plan|from-games|progress)(\/|$)/.test(pathname)) return 'train';
  if (/^\/(puzzles|puzzle|leaderboard)(\/|$)/.test(pathname)) return 'puzzles';
  if (/^\/(play|play-online|player|game-history)(\/|$)/.test(pathname)) return 'play';
  if (/^\/(game-review|analysis|explain|game)(\/|$)/.test(pathname)) return 'review';
  return 'home';
}

/** A tab's first page has no back arrow. */
export function isTabRoot(pathname: string, hash: string): boolean {
  if (pathname === '/') return screenOf(hash) !== 'settings';
  return pathname === '/puzzles';
}

const TITLES: Array<[RegExp, string]> = [
  [/^\/puzzles\/plan/, 'Training plan'],
  [/^\/puzzles\/progress/, 'Training record'],
  [/^\/puzzles\/from-games/, 'From my games'],
  [/^\/puzzles?(\/|$)/, 'Puzzles'],
  [/^\/leaderboard/, 'Rankings'],
  [/^\/openings/, 'Openings'],
  [/^\/champion-challenge/, 'Champion Challenge'],
  [/^\/courses-and-books/, 'Courses & Books'],
  [/^\/play-online/, 'Play online'],
  [/^\/play(\/|$)/, 'Play the Master'],
  [/^\/game-history/, 'My games'],
  [/^\/player\//, 'Player'],
  [/^\/game-review/, 'Game review'],
  [/^\/analysis/, 'Analysis board'],
  [/^\/explain/, 'Explain a position'],
  [/^\/game\//, 'Game'],
  [/^\/champions/, 'Champions'],
  [/^\/news/, 'News'],
  [/^\/(live|world-|candidates-|tata-steel)/, 'Events'],
  [/^\/(login|signup|verify-email|forgot-password|reset-password|set-password)/, 'Sign in'],
  [/^\/profile/, 'Profile'],
  [/^\/membership/, 'Membership'],
  [/^\/premium/, 'Premium'],
  [/^\/reminders/, 'Reminder emails'],
  [/^\/contact/, 'Contact'],
  [/^\/privacy/, 'Privacy'],
  [/^\/terms/, 'Terms'],
];

const SCREEN_TITLES: Record<AppScreen, string> = {
  home: 'Chess Playbook', play: 'Play', review: 'Review', train: 'Train', settings: 'Settings',
};

export function titleOf(pathname: string, hash: string): string {
  if (pathname === '/') return SCREEN_TITLES[screenOf(hash)];
  return TITLES.find(([pattern]) => pattern.test(pathname))?.[1] ?? 'Chess Playbook';
}
