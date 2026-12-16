import { Link } from 'react-router-dom';

/**
 * One line inviting a reader to review their own games, on the pages where people look at games: the champion
 * games and best games pages, and the World Championship recaps (growth W7, analysis 3 item 5). The link's words
 * carry "game review", the searches /game-review answers; the nav and footer links are on every page, so they say
 * little to search engines on their own.
 */
export function GameReviewInvite({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm text-muted-foreground ${className}`} data-game-review-invite>
      Played a game yourself? Our{' '}
      <Link to="/game-review" className="underline hover:text-link">free game review</Link>{' '}
      checks every move and explains your mistakes.
    </p>
  );
}
