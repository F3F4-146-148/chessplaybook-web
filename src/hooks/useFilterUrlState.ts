/**
 * useFilterUrlState Hook
 *
 * The games list's filters and sort live in the address, after `#` (SEO plan, 2026-12-11; read and written through
 * src/app/viewState.ts). The address is the ONLY source: the page derives its filters from it on every render and
 * writes it on a user action. No effect copies local state into the address (that two-way sync wrote the address on
 * mount and could loop once the reader followed the address).
 *
 * Address example: /champions/kasparov/games#search=sicilian&result=white-win&date-from=1985&sort=date&order=desc
 * Old `?search=...` addresses still read; the first change moves them after `#`.
 */

import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FilterState, SortState, DEFAULT_FILTER_STATE, DEFAULT_SORT_STATE } from '@/types/filter';
import { useViewState } from '@/app/useViewState';

/** The keys the filter bar owns. Other view keys (an open game, the opening range) survive a filter change. */
export const FILTER_KEYS = [
  'search', 'result', 'color', 'date-from', 'date-to', 'opponent', 'opening', 'event', 'length', 'eco', 'best',
  'quality', 'sort', 'order',
] as const;

const int = (raw: string | null): number | null => {
  if (raw === null || raw === '') return null;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
};

/** Filters and sort from a view's parameters. */
export function parseFilterView(params: URLSearchParams): { filters: FilterState; sort: SortState } {
  const filters: FilterState = {
    searchText: params.get('search') || DEFAULT_FILTER_STATE.searchText,
    result: (params.get('result') as FilterState['result']) || DEFAULT_FILTER_STATE.result,
    color: (params.get('color') as FilterState['color']) || DEFAULT_FILTER_STATE.color,
    dateFrom: int(params.get('date-from')) ?? DEFAULT_FILTER_STATE.dateFrom,
    dateTo: int(params.get('date-to')) ?? DEFAULT_FILTER_STATE.dateTo,
    opponent: params.get('opponent') || DEFAULT_FILTER_STATE.opponent,
    openingFamily: params.get('opening') || DEFAULT_FILTER_STATE.openingFamily,
    eventType: params.get('event') || DEFAULT_FILTER_STATE.eventType,
    gameLength: (params.get('length') as FilterState['gameLength']) || DEFAULT_FILTER_STATE.gameLength,
    hasEcoCode: (params.get('eco') as FilterState['hasEcoCode']) || DEFAULT_FILTER_STATE.hasEcoCode,
    bestGamesOnly: params.get('best') === 'true',
    minQuality: int(params.get('quality')) ?? DEFAULT_FILTER_STATE.minQuality,
  };
  const sort: SortState = {
    field: (params.get('sort') as SortState['field']) || DEFAULT_SORT_STATE.field,
    order: (params.get('order') as SortState['order']) || DEFAULT_SORT_STATE.order,
  };
  return { filters, sort };
}

/** The view with the filter keys replaced by these filters (defaults are left out); other view keys kept. */
export function withFilters(view: URLSearchParams, filters: FilterState, sort: SortState): URLSearchParams {
  const next = new URLSearchParams(view);
  for (const key of FILTER_KEYS) next.delete(key);
  if (filters.searchText) next.set('search', filters.searchText);
  if (filters.result !== 'any') next.set('result', filters.result);
  if (filters.color !== 'any') next.set('color', filters.color);
  if (filters.dateFrom !== null) next.set('date-from', filters.dateFrom.toString());
  if (filters.dateTo !== null) next.set('date-to', filters.dateTo.toString());
  if (filters.opponent) next.set('opponent', filters.opponent);
  if (filters.openingFamily) next.set('opening', filters.openingFamily);
  if (filters.eventType) next.set('event', filters.eventType);
  if (filters.gameLength !== 'any') next.set('length', filters.gameLength);
  if (filters.hasEcoCode !== 'any') next.set('eco', filters.hasEcoCode);
  if (filters.bestGamesOnly) next.set('best', 'true');
  if (filters.minQuality !== null) next.set('quality', filters.minQuality.toString());
  if (sort.field !== DEFAULT_SORT_STATE.field) next.set('sort', sort.field);
  if (sort.order !== DEFAULT_SORT_STATE.order) next.set('order', sort.order);
  return next;
}

export function useFilterUrlState() {
  const { view, hrefFor, location } = useViewState();
  const navigateTo = useNavigate();
  const { filters, sort } = useMemo(() => parseFilterView(view), [view]);

  /**
   * Write filters and sort. `replace` as the page always did it: a filter change replaces the entry (Back does not
   * walk through every keystroke); clearing pushes. Writes nothing when the address would not change.
   */
  const updateUrl = useCallback((nextFilters: FilterState, nextSort: SortState, replace = true) => {
    const href = hrefFor(withFilters(view, nextFilters, nextSort));
    if (href === `${location.pathname}${location.search}${location.hash}`) return;
    navigateTo(href, { replace });
  }, [hrefFor, view, location.pathname, location.search, location.hash, navigateTo]);

  const clearUrl = useCallback(() => updateUrl(DEFAULT_FILTER_STATE, DEFAULT_SORT_STATE, false), [updateUrl]);

  const hasActiveFilters = useCallback(
    () => FILTER_KEYS.some((key) => view.has(key)),
    [view],
  );

  /** Kept for callers that read once; the page derives `filters` and `sort` on every render instead. */
  const parseUrlToState = useCallback(() => ({ filters, sort }), [filters, sort]);

  return { filters, sort, view, parseUrlToState, updateUrl, clearUrl, hasActiveFilters };
}

/**
 * Helper function to validate filter values from URL
 * (Can be extended to sanitize/validate URL parameters)
 */
export function validateFilterValue<T>(
  value: string | null,
  allowedValues: readonly T[],
  defaultValue: T
): T {
  if (!value) return defaultValue;
  if (allowedValues.includes(value as T)) return value as T;
  return defaultValue;
}
