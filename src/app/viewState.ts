/**
 * What is open or filtered INSIDE a page lives after `#`, not in the query (SEO plan, 2026-12-11).
 *
 * WHY: every `?game=`, `?round=` or filter link was an address of its own to Google, a copy of the clean page with a
 * canonical pointing back. The Pages report listed them ("Alternate page with proper canonical tag"). Google treats a
 * fragment as part of the same address, so links to `/champions/fischer/games#game=24968` point at the clean page.
 * See docs/Features Development/SEO_PARAMETER_LINKS_ANALYSIS.md, section 5.
 *
 * THE GRAMMAR (F1). After `#`:
 *   - a STATE is `key=value` pairs joined by `&` (`#game=24968&ply=21`);
 *   - an ANCHOR is a bare id with no `=` (`#accuracy`, `#games`, a story chapter). Pages scroll to their anchors.
 * A fragment is one or the other, never both.
 *
 * OLD ADDRESSES KEEP WORKING (F3). A view key may still arrive in the query (old links, posts, bookmarks).
 *   - READ: per key, the fragment wins; a key absent from the fragment is read from the query.
 *   - WRITE: the whole view goes into the fragment, and every view key is removed from the query in the same
 *     navigation, so a closed game cannot come back from the query. Other query keys (utm_*, gclid, Cognito's and
 *     Stripe's return keys) are never touched.
 * Nothing is rewritten on load: only a user action writes, and it keeps the push or replace it always had.
 *
 * GA4: a fragment-only change sends no page_view (measured 2026-12-11, owner decision D6).
 */

/**
 * Every key our own links put in an address to describe a view. Only these move to the fragment. A key that
 * arrives from another service (Cognito `code`/`state`, Stripe `purchase`, `utm_*`) is NOT here and stays put.
 */
export const VIEW_KEYS: ReadonlySet<string> = new Set([
  // a game or round opened over its hub (one page per collection)
  'game', 'ply', 'round', 'review',
  // the games list's filters and sort
  'search', 'result', 'color', 'date-from', 'date-to', 'opponent', 'opening', 'event', 'length', 'eco', 'best',
  'quality', 'sort', 'order', 'ecoFrom', 'ecoTo', 'ecoLabel', 'classical',
  // menus and board pages
  'tc', 'setup', 'challenge', 'level', 'plan', 'repertoire', 'mode', 'welcome', 'guide', 'from', 'fen',
  'orientation', 'source', 'area', 'id', 'run', 'theme',
  // sign-in's return address, and the error screen's report link
  'returnTo', 'topic', 'via',
  // the daily puzzle a reminder email opens, and Premium's Buy pressed before sign-in (#863)
  'daily', 'buy',
  // the sign-in pages' prefilled email: after `#` it never reaches a server log or GA4's page_location (#863)
  'email', 'confirmed',
]);

export type Fragment =
  | { kind: 'none' }
  | { kind: 'anchor'; id: string }
  | { kind: 'state'; params: URLSearchParams };

/** `#game=5&ply=3` is a state, `#accuracy` an anchor, `` or `#` nothing. */
export function parseFragment(hash: string): Fragment {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw) return { kind: 'none' };
  if (!raw.includes('=')) {
    let id = raw;
    try { id = decodeURIComponent(raw); } catch { /* a malformed escape stays as written */ }
    return { kind: 'anchor', id };
  }
  return { kind: 'state', params: new URLSearchParams(raw) };
}

/** True when the fragment holds a view state (a reader or the hydration check must treat the page as changed). */
export function hasViewState(hash: string): boolean {
  const f = parseFragment(hash);
  if (f.kind !== 'state') return false;
  for (const key of f.params.keys()) if (VIEW_KEYS.has(key)) return true;
  return false;
}

/**
 * The view as one set of parameters: view keys from the query, then the fragment's state over them, key by key.
 * Non-view query keys are left out (a reader never sees `utm_source` as a filter).
 */
export function readView(search: string, hash: string): URLSearchParams {
  const out = new URLSearchParams();
  const query = new URLSearchParams(search);
  const fragment = parseFragment(hash);
  const fromFragment = fragment.kind === 'state' ? fragment.params : null;
  for (const [key, value] of query) {
    if (!VIEW_KEYS.has(key)) continue;
    if (fromFragment && fromFragment.has(key)) continue;
    out.append(key, value);
  }
  if (fromFragment) for (const [key, value] of fromFragment) if (VIEW_KEYS.has(key)) out.append(key, value);
  return out;
}

/**
 * The address for a view: the path, the query with every view key removed (other keys kept), and the view in the
 * fragment. An empty view writes no `#`.
 */
export function viewHref(pathname: string, search: string, view: URLSearchParams): string {
  const query = new URLSearchParams(search);
  for (const key of [...query.keys()]) if (VIEW_KEYS.has(key)) query.delete(key);
  const q = query.toString();
  const kept = new URLSearchParams();
  for (const [key, value] of view) if (VIEW_KEYS.has(key)) kept.append(key, value);
  const f = kept.toString();
  return `${pathname}${q ? `?${q}` : ''}${f ? `#${f}` : ''}`;
}

/** The view with some keys set (a string) or removed (null). */
export function withUpdates(view: URLSearchParams, updates: Record<string, string | null>): URLSearchParams {
  const next = new URLSearchParams(view);
  for (const [key, value] of Object.entries(updates)) {
    if (value === null) next.delete(key); else next.set(key, value);
  }
  return next;
}

/** A link into a page's view from anywhere: `viewLink('/champions/fischer/games', { game: '24968' })`. */
export function viewLink(pathname: string, view: Record<string, string | number | null | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(view)) {
    if (value === null || value === undefined || value === '') continue;
    if (!VIEW_KEYS.has(key)) throw new Error(`viewLink: "${key}" is not a view key (add it to VIEW_KEYS)`);
    params.set(key, String(value));
  }
  return viewHref(pathname, '', params);
}

/**
 * All of an address's parameters as one set, the drop-in for `location.search` readers: non-view keys from the
 * query as they are, view keys read by the rules above (fragment first).
 */
export function addressParams(search: string, hash: string): URLSearchParams {
  const out = new URLSearchParams();
  for (const [key, value] of new URLSearchParams(search)) if (!VIEW_KEYS.has(key)) out.append(key, value);
  for (const [key, value] of readView(search, hash)) out.append(key, value);
  return out;
}

/** The address for a full set of parameters: non-view keys to the query, view keys after `#`. */
export function addressHref(pathname: string, params: URLSearchParams): string {
  const query = new URLSearchParams();
  const view = new URLSearchParams();
  for (const [key, value] of params) (VIEW_KEYS.has(key) ? view : query).append(key, value);
  const q = query.toString();
  const f = view.toString();
  return `${pathname}${q ? `?${q}` : ''}${f ? `#${f}` : ''}`;
}

/** `?...` for code that parses a query string: the address's parameters by the rules above, or ''. */
export function addressSearch(search: string, hash: string): string {
  const s = addressParams(search, hash).toString();
  return s ? `?${s}` : '';
}

/**
 * An internal address that may carry view keys in its query (one built before 2026-12-11, or by the backend, whose
 * game reports are stored with it), rewritten to the clean form: view keys after `#`, other keys kept in the query.
 * Anything not starting with `/` is returned unchanged.
 */
export function cleanInternalHref(href: string): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const hashAt = href.indexOf('#');
  const beforeHash = hashAt === -1 ? href : href.slice(0, hashAt);
  const hash = hashAt === -1 ? '' : href.slice(hashAt);
  const q = beforeHash.indexOf('?');
  if (q === -1) return href;
  const pathname = beforeHash.slice(0, q);
  const search = beforeHash.slice(q);
  if (hash && !hash.includes('=')) return href; // an anchor stays as written
  return addressHref(pathname, addressParams(search, hash));
}
