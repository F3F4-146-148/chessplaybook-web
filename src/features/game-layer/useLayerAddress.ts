/**
 * The address side of a game (or round) opened over its hub page (one page per collection, plans A3 and B1).
 *
 * The hub is the one page; what is open over it lives in its query string (`?game=12`, `?round=round-3&game=x`).
 * `open` adds a history entry, so Back closes what it opened; `select` replaces the entry (Previous, Next, a
 * picker), so Back does not walk through every game looked at; `close` goes back when the entry before is the page
 * without it (it was opened here), else replaces the address (it was entered directly, from a link or a search).
 * Nested layers count: a round opened, then a game from it, closes back to the round, then to the hub.
 */
import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/** How many layers were opened in this page since the hub, carried in the history entry's state. */
const OPENED = 'layersOpenedHere';

type Updates = Record<string, string | null>;

export function useLayerAddress() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const state = (location.state ?? {}) as Record<string, unknown>;
  const opened = typeof state[OPENED] === 'number' ? (state[OPENED] as number) : 0;

  const hrefWith = useCallback((updates: Updates) => {
    const next = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) next.delete(key); else next.set(key, value);
    }
    const query = next.toString();
    return `${location.pathname}${query ? `?${query}` : ''}`;
  }, [location.pathname, location.search]);

  const open = useCallback((updates: Updates) => {
    navigate(hrefWith(updates), { state: { ...state, [OPENED]: opened + 1 } });
    // `state` is read fresh from the location each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, hrefWith, opened, location.state]);

  const select = useCallback((updates: Updates) => {
    navigate(hrefWith(updates), { replace: true, state: location.state });
  }, [navigate, hrefWith, location.state]);

  /** Close: `removes` are the keys the layer owns (a game also drops its ply). */
  const close = useCallback((removes: string[]) => {
    if (opened > 0) {
      navigate(-1);
      return;
    }
    navigate(hrefWith(Object.fromEntries(removes.map((k) => [k, null]))), { replace: true });
  }, [navigate, hrefWith, opened]);

  /** State for a plain link that OPENS a layer (it counts as opened here, so closing goes back). */
  const openState = useMemo(() => ({ ...state, [OPENED]: opened + 1 }), [state, opened]);

  return { params, hrefWith, open, select, close, openState, state: location.state };
}

/** A whole-number key (a game id, a rank, a game number), or null. */
export function intParam(raw: string | null): number | null {
  return raw !== null && /^\d+$/.test(raw) ? Number(raw) : null;
}
