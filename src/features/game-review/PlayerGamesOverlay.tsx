/**
 * The player's last 20 Lichess or Chess.com games over the lane of the card that opened it (#897 on /analysis,
 * owner 2026-12-13). The Import card has a fixed size and no room for a list of ten, so the list takes the lane's
 * overlay, as an explanation does on the game viewers: the board stays in sight, and the overlay may scroll.
 */
import { useEffect, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useLaneOverlay } from '@/components/workspace/Workspace';
import { PlayerGamesPicker, type PlayerGame } from './PlayerGamesPicker';

const TITLE = 'Your Lichess or Chess.com games';

export function PlayerGamesOverlay({ open, onClose, onPick, returnFocusTo }: {
  open: boolean;
  onClose: () => void;
  onPick: (game: PlayerGame) => void;
  returnFocusTo?: RefObject<HTMLElement>;
}) {
  return (
    <LaneOverlayPanel open={open} title={TITLE} onClose={onClose} returnFocusTo={returnFocusTo}>
      <PlayerGamesPicker idPrefix="analysis-games" autoShow autoFocus surface="analysis" onPick={onPick} />
    </LaneOverlayPanel>
  );
}

/** A titled panel over the lane of the card that opened it, with a close (#897, #898 on /analysis). */
export function LaneOverlayPanel({ open, title, onClose, returnFocusTo, children }: {
  open: boolean;
  title: string;
  onClose: () => void;
  returnFocusTo?: RefObject<HTMLElement>;
  children: ReactNode;
}) {
  const target = useLaneOverlay(open ? title : null);

  /* Stacked (a phone), the card is below the board: bring the board back to the top with the list under it, as
     the explanation does. */
  useEffect(() => {
    if (!target) return;
    const centre = target.closest('.workspace-canvas')?.querySelector('.workspace-centre');
    if (centre && centre.getBoundingClientRect().top < 0) centre.scrollIntoView({ block: 'start' });
  }, [target]);

  if (!open || !target) return null;

  const close = () => {
    onClose();
    returnFocusTo?.current?.focus({ preventScroll: true });
  };

  return createPortal(
    <div
      className="flex min-h-full flex-col gap-3 p-3"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="card-label">{title}</h3>
        <button
          type="button" onClick={close} aria-label={`Close ${title}`}
          className="-mr-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {children}
    </div>,
    target,
  );
}
