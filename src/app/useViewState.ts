/**
 * The router side of viewState.ts: the current view, and navigation that writes it (see viewState.ts for the rules).
 * Every write goes through React Router's navigate, so Back and Forward re-read it.
 */
import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate, type NavigateOptions } from 'react-router-dom';
import { addressHref, addressParams, readView, viewHref, withUpdates } from './viewState';

export type ViewUpdates = Record<string, string | null>;

export function useViewState() {
  const location = useLocation();
  const navigate = useNavigate();
  const view = useMemo(() => readView(location.search, location.hash), [location.search, location.hash]);

  /** The address of this page with some view keys changed (for a link, or to navigate to). */
  const hrefWith = useCallback(
    (updates: ViewUpdates) => viewHref(location.pathname, location.search, withUpdates(view, updates)),
    [location.pathname, location.search, view],
  );

  /** The address of this page with the whole view replaced. */
  const hrefFor = useCallback(
    (next: URLSearchParams) => viewHref(location.pathname, location.search, next),
    [location.pathname, location.search],
  );

  /** Write some view keys. The caller decides push or replace, as before the move. */
  const setView = useCallback(
    (updates: ViewUpdates, options?: NavigateOptions) => navigate(hrefWith(updates), options),
    [navigate, hrefWith],
  );

  return { view, hrefWith, hrefFor, setView, location };
}

type ParamsInit = URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams);

/**
 * Drop-in for React Router's `useSearchParams` (SEO plan B4): the same parameters, with view keys read from either
 * form and written after `#`; every other key (Stripe's `purchase`, Cognito's, utm) stays in the query.
 */
export function useAddressParams(): [URLSearchParams, (next: ParamsInit, options?: NavigateOptions) => void] {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => addressParams(location.search, location.hash), [location.search, location.hash]);
  const setParams = useCallback((next: ParamsInit, options?: NavigateOptions) => {
    const value = typeof next === 'function' ? next(new URLSearchParams(params))
      : next instanceof URLSearchParams ? next : new URLSearchParams(next);
    navigate(addressHref(location.pathname, value), options);
  }, [navigate, location.pathname, params]);
  return [params, setParams];
}
