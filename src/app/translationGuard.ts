/**
 * CHROME'S TRANSLATION MUST NOT CRASH THE PAGE (#652, Spanish experiment plan A3).
 *
 * Chrome's built-in translation (and Google Translate's extension) replaces the text nodes it translates with its
 * own <font> elements. React still holds the original nodes, so when it later inserts before, or removes, one of
 * them it calls `insertBefore` / `removeChild` with a node that is no longer a child of that parent, and the DOM
 * throws NotFoundError. Our error boundary then replaces the whole page with "Something went wrong". Measured on
 * 2026-12-01 with `scripts/probe-translated-dom.mjs`: solving a puzzle and opening /play-online, at desktop and phone
 * size. At least 13 of the first 63 Argentine visitors read the site translated.
 *
 * The remedy is the one from React's own issue (#11538): when the node React names is not a child of the parent,
 * do not throw. `removeChild` returns the node (it is already gone from the page); `insertBefore` inserts at the end
 * instead of throwing, so the new content is shown rather than lost. On a page nobody translated these branches
 * never run, because the native call would have thrown: nothing changes for anyone else.
 *
 * Installed once, before React mounts (src/main.tsx).
 */
let installed = false;

export function installTranslationGuard(proto: Node = typeof Node === 'function' ? Node.prototype : (undefined as unknown as Node)): void {
  if (installed || !proto) return;
  installed = true;
  const originalRemoveChild = proto.removeChild;
  const originalInsertBefore = proto.insertBefore;

  proto.removeChild = function removeChild<T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return originalRemoveChild.call(this, child) as T;
  };

  proto.insertBefore = function insertBefore<T extends Node>(this: Node, node: T, reference: Node | null): T {
    if (reference && reference.parentNode !== this) return originalInsertBefore.call(this, node, null) as T;
    return originalInsertBefore.call(this, node, reference) as T;
  };
}

/** For tests: allows installing on a fresh prototype again. */
export function resetTranslationGuardForTests(): void {
  installed = false;
}
