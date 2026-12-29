import type { ReactNode } from 'react';

/**
 * A button's words when they change with its state ("Show games", "Finding the games"). The button is always as wide as
 * its longest words, so a press never moves it or what stands beside it (owner, 2026-12-29). `all` holds every wording.
 */
export function SteadyLabel({ all, children }: { all: readonly string[]; children: ReactNode }) {
  return (
    <span className="grid justify-items-center">
      <span className="col-start-1 row-start-1">{children}</span>
      {all.map((words) => <span key={words} className="invisible col-start-1 row-start-1 h-0 overflow-hidden" aria-hidden>{words}</span>)}
    </span>
  );
}
