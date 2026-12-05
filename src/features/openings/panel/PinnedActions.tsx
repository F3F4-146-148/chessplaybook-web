/**
 * The opening trainer's action row on a phone, pinned to the foot of the screen (one-panel plan A1, owner
 * 2026-12-04: the board keeps /play's size and the buttons are always in view).
 *
 * It cannot stay inside the panel: a Workspace card clips (`overflow: hidden`) and is a size container, so neither a
 * sticky nor a fixed row inside it can leave it. So it renders on the page's body, fixed, above the cookie banner when
 * that is open, and publishes its height (`--pinned-actions-h` on the root) so the stacked canvas adds that much room
 * at its foot and nothing stays under it: the cookie banner's way (`ConsentBanner.tsx`, #595).
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function PinnedActions({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    const root = document.documentElement;
    if (!el) return;
    const publish = () => root.style.setProperty('--pinned-actions-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    return () => { observer.disconnect(); root.style.removeProperty('--pinned-actions-h'); };
  }, []);
  return createPortal(
    <div ref={box} className="openings-pinned-actions" data-pinned>{children}</div>,
    document.body,
  );
}
