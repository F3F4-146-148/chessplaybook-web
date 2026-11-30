/**
 * `fetchpriority="high"` for an <img>, spread onto it: `{...highFetchPriority(true)}`.
 *
 * React 18 does not know the camelCase `fetchPriority` prop: it still writes the attribute, but warns on every render
 * (the build printed it for every built page). The lowercase name is the HTML attribute itself and draws no warning.
 * React 19 knows `fetchPriority`; this can go then.
 */
export function highFetchPriority(high: boolean): Record<string, string> {
  return high ? { fetchpriority: 'high' } : {};
}
