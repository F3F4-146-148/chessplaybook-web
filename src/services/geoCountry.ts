/**
 * The visitor's country from `/geo.json` (the CloudFront viewer-request function answers it from CloudFront's own
 * geolocation: nothing stored, no cookie), asked ONCE per page load and shared: the cookie banner (consent.ts) and the
 * Premium prices (useVisitorCountry) both read it, and on the home page they each sent the same request (#662 speed
 * check, 2026-12-02). A failed request is not kept, so a later caller may ask again.
 *
 * ISO alpha-2, or null when the answer is missing or malformed.
 */
let pending: Promise<string | null> | null = null;

export function readGeoCountry(): Promise<string | null> {
  if (!pending) {
    pending = fetch('/geo.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`geo ${r.status}`))))
      .then((body: { country?: unknown } | null) =>
        (typeof body?.country === 'string' && /^[A-Z]{2}$/.test(body.country) ? body.country : null))
      .catch((err) => { pending = null; throw err; });
  }
  return pending;
}
