import type { SVGProps } from 'react';

/*
  The home page's Puzzles icon (#662, owner 2026-12-02, design-lab/home-card-edges.html "C"): a jigsaw piece in the
  same thin outline as the other cards' lucide icons, upright with off-centre knobs, the sides bowing slightly and
  tilted a little, so it does not look like a symmetric stock icon. Replaces the filled head, from another icon set.
*/
export function PuzzlePieceIcon({ strokeWidth = 1.5, ...props }: SVGProps<SVGSVGElement> & { strokeWidth?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="1.5 1.5 20.5 20.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ overflow: 'visible' }}
      {...props}
    >
      <g transform="rotate(-6 12 13)">
        <path d="M3.6 7.7 Q5.4 7.3 7.4 7.5 A2.3 2.3 0 1 1 10.6 7.4 Q14 7.1 17.4 7.6 Q17.7 10.2 17.5 12.7 A1.9 1.9 0 1 1 17.6 15.5 Q17.3 18 17.6 20.4 Q10.6 20.8 3.5 20.4 Q3.8 17.8 3.5 15 A1.7 1.7 0 1 0 3.4 12.2 Q3.3 10 3.6 7.7 Z" />
      </g>
    </svg>
  );
}
