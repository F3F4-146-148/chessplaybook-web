/**
 * THE HOME PAGE'S PICTURE BEHIND A BOARD PAGE (board pages plan, the owner's mocks, 2026-12-03/04: "the new design
 * to look as close to the mockups as possible"; shown exactly as on the home page, 2026-12-04).
 *
 * The castle in dark (the home page's own picture, the same files), "Morning" in light (owner's choice, 2026-12-03).
 * Both are CSS backgrounds (`.board-backdrop-*` in index.css), not <img>: only the theme's picture is fetched, and early
 * (measured: a lazy <img> was the slow phone's LCP at 2.77s). Decorative: hidden from assistive technology. The page
 * marks itself with it (`:has(.board-backdrop)` in index.css), which gives the bar and the page their colours.
 *
 * `quiet`: focus mode (owner, 2026-12-04: "as it is now it really doesn't help focusing"): the picture goes and the
 * page is plain navy. The element stays, so the page keeps its colours and its glass cards.
 */
export function BoardBackdrop({ quiet = false }: { quiet?: boolean }) {
  return (
    <div className="board-backdrop" data-quiet={quiet || undefined} aria-hidden>
      <div className="board-backdrop-pic board-backdrop-dark" />
      <div className="board-backdrop-pic board-backdrop-light" />
      <div className="board-backdrop-shade" />
    </div>
  );
}

export default BoardBackdrop;
