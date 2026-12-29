/**
 * #901: the browser extension's store pages, linked from /game-review.
 *
 * A store shows on the page only when `live` is true: flip it the day that store approves the extension (owner,
 * 2026-12-15). With none live, the page shows nothing about the extension. In development `?stores=all` shows every
 * store, to see the row before any approval.
 */
export type ExtensionStoreId = 'chrome' | 'edge' | 'firefox' | 'safari';

export interface ExtensionStore {
  id: ExtensionStoreId;
  label: string;
  /** The store page. Edge's and Safari's addresses are known only once they are approved. */
  url: string;
  live: boolean;
}

export const EXTENSION_STORES: readonly ExtensionStore[] = [
  { id: 'chrome', label: 'Chrome', url: 'https://chromewebstore.google.com/detail/chess-playbook-free-game/mkddhdaojfloddopkcmdlmjgfbjencla', live: true }, // approved 16 Dec
  { id: 'edge', label: 'Edge', url: 'https://microsoftedge.microsoft.com/addons/detail/ejcicbnhcoaocdbkjjlmkjcbkdjgmpgn', live: true }, // approved 16 Dec
  { id: 'firefox', label: 'Firefox', url: 'https://addons.mozilla.org/firefox/addon/chessplaybook-game-review/', live: true }, // approved 21 Dec (0.1.1)
  { id: 'safari', label: 'Safari', url: 'https://apps.apple.com/', live: false },
];

/** The approved store pages, for the homepage's Organization data (2026-12-29). */
export const LIVE_STORE_URLS = EXTENSION_STORES.filter((s) => s.live).map((s) => s.url);

export function liveExtensionStores(search = ''): ExtensionStore[] {
  const all = import.meta.env.DEV && new URLSearchParams(search).get('stores') === 'all';
  return EXTENSION_STORES.filter((s) => s.live || all);
}
