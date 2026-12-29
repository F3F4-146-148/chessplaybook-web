/**
 * Our Android app on Google Play (live 2026-12-23): one place for its address and pictures.
 *
 * The badge is Google's own file, its transparent edge cut off and nothing else changed (their rules). The `referrer`
 * tells Play Console which link brought the visitor.
 */
export type AndroidLinkPlace = 'footer' | 'home';

export const PLAY_STORE_PAGE = 'https://play.google.com/store/apps/details?id=com.chessplaybook.app';

export const androidAppUrl = (from: AndroidLinkPlace): string =>
  `https://play.google.com/store/apps/details?id=com.chessplaybook.app&referrer=${encodeURIComponent(`utm_source=website&utm_medium=${from}`)}`;

export const PLAY_BADGE = { src: '/assets/android-v1/google-play-badge.webp', width: 564, height: 168 } as const;
export const APP_ICON = '/assets/android-v1/app-icon-96.webp';
