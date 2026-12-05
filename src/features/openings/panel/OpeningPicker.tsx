/**
 * The openings' shared pieces (one-panel plan B1). The dropdown that was here was replaced on 2026-12-05 by the main
 * page (owner: "a main page, there you can choose what to do"): the head's button now leads there (TrainerHead).
 */

export interface OpeningOption {
  id: string;
  name: string;
  side: 'white' | 'black';
  line?: string;
}

export function SideDot({ side }: { side: 'white' | 'black' }) {
  return <span className={`openings-side-dot openings-side-dot--${side}`} title={side === 'white' ? 'Plays White' : 'Plays Black'} aria-hidden />;
}
