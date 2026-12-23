/**
 * The panel a game or a round opens in, over its hub page (plans A3, B1): fixed under the nav, its own scroll, the
 * page under it held still, focus moved into it, Escape closes it. One frame is open at a time (a hub shows the
 * game, or else the round, never both), so Escape and the scroll lock need no stack.
 */
import { useEffect, useRef, type ReactNode } from 'react';

export function GameLayerFrame({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  /* The page under the frame is held still on <html>, the element that scrolls the window (#941). A lock on <body>
     did nothing: <html> has `overflow-x: clip` site-wide, so the browser no longer passes body's overflow to the
     window, and the list behind kept scrolling, its moving top showing above the board. The list's position is kept:
     the window goes to the top while the frame is open, so the nav is in place and the frame fits under it (opened
     from far down the list, the nav had scrolled away and the list showed in its place), and comes back on close. */
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    const listY = window.scrollY;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    root.style.overflow = 'hidden';
    ref.current?.focus();
    return () => {
      root.style.overflow = previous;
      window.scrollTo({ top: listY, behavior: 'instant' as ScrollBehavior });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="fixed inset-x-0 bottom-[var(--app-bottom,0px)] z-40 flex flex-col overflow-y-auto overscroll-contain bg-background outline-none"
      style={{ top: 'var(--nav-block)' }}
    >
      <h2 className="sr-only">{label}</h2>
      {children}
    </div>
  );
}

/** The frame's loading and failed states, with a way back. */
export function LayerStatus({ failed, failedText, backText, onBack }: { failed: boolean; failedText: string; backText: string; onBack: () => void }) {
  return (
    <div className="flex h-full items-center justify-center p-4 text-muted-foreground" role="status">
      {failed ? (
        <span>
          {failedText}{' '}
          <button type="button" className="text-link underline" onClick={onBack}>{backText}</button>
        </span>
      ) : 'Loading...'}
    </div>
  );
}
