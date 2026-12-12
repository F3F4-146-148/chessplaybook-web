/** See hydrateCheck.js (prerender plan A10): plain JavaScript, because its source is also inlined into built pages. */
export const PRERENDER_HYDRATE: boolean;
export function shouldHydrate(search: string, routeKey: string, storage: Pick<Storage, 'getItem'> | null, hash?: string): boolean;
