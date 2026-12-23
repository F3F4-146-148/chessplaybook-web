/**
 * IS THIS PAGE OPEN INSIDE THE ANDROID APP? (docs/handover/mobile-app.md, 2026-12-23)
 *
 * The app shows this site full screen (a Trusted Web Activity). A script in index.html, before the first paint, sets
 * `data-app` on <html> when the page was opened by the app (its launch address carries `utm_source=android_app`, or
 * the referrer is the app itself) and remembers it for the tab, so Google's sign-in and a reload keep it.
 *
 * The same script writes the link to /assets/app-shell-v1/frame.css: it hides the site's header and footer and holds the
 * room of the app's bars, so nothing moves when they load. A file of its own, written during parsing so it blocks the
 * first paint: the critical CSS step drops rules a built page does not match, and only the app fetches it. Cached for a
 * year, so a changed file needs a new folder name (v2).
 *
 * In the app: its own bars and screens (features/app-shell), no site header or footer, and nothing is sold (Google
 * Play's payments policy); members sign in and use what they have. A normal visitor never has the mark.
 *
 * A BUILT PAGE IS TAKEN OVER IN PLACE, so a component on its first render must not differ in the app: read this in an
 * effect, an event, or on a page hydrateCheck.js builds from scratch in the app ('' and 'premium').
 */
export function isAppMode(): boolean {
  return typeof document !== 'undefined' && document.documentElement.hasAttribute('data-app');
}
