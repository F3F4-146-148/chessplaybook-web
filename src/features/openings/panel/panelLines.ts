/**
 * What the Master says in the one panel's own places (plan E2): the first visit's three steps, the words before Start
 * and How the trainer works (owner-approved copy, 2026-12-05). The panels show these texts and he reads them; each is
 * its own recording, named from the text (`reasonAudioKey`), voiced by Kokoro from this list
 * (`scripts/openings/one-panel-lines.ts` writes it for `synthesize-kokoro.ts --voice`).
 */
import { WRITTEN_STARTERS } from '../welcome';

export const FIRST_VISIT_INTRO = 'Welcome to the Opening Trainer. Here is how it works.';
/** The main page for a returning player (owner, 2026-12-05). */
export const WELCOME_BACK = 'Welcome back. Carry on where you left off, or choose another opening.';
export const STEPS: ReadonlyArray<[string, string]> = [
  ['Choose an opening.', 'Each is a set of moves for White or for Black.'],
  ['Learn it.', 'Step through its lines. I explain every move, and the board shows why.'],
  ['Train it.', 'Play the moves yourself. I remember which ones need another look.'],
];
/** His first visit lines, in order: the intro, then each step as one sentence pair. */
export const FIRST_VISIT_SAID: string[] = [FIRST_VISIT_INTRO, ...STEPS.map(([t, x]) => `${t} ${x}`)];

/** The opening's short name for his sentence: "the London's reply", "the French's reply". */
export const shortName = (name: string) => name.replace(/ (System|Defense|Defence|Gambit|Opening)$/, '').replace(/^Sicilian /, '');
export const beforeStart = (name: string) => `Press Start, and I will play the opponent's moves. Find the ${shortName(name)}'s reply each time.`;
export const BEFORE_START_NOTE = 'I pick what to train: positions due for review first, then your mistakes, then the main lines.';

export const HOW_INTRO = 'Here is how the trainer works, step by step.';
export const HOW_PARTS: ReadonlyArray<[string, string[]]> = [
  ['Choose an opening', [
    'Each opening is a set of moves for White or for Black. Change it at any time at the top of this panel.',
  ]],
  ['Learn it', [
    'Press Next to play the moves one at a time. I give the reasons for each move, and the board shows them.',
    'Where the opponent has more than one reply, the line branches. Those places are underlined in the list of moves, and Back to the junction takes you to the last one.',
  ]],
  ['Train it', [
    'Press Start. I play the opponent\'s moves and you play the opening\'s moves.',
    'Hint gives a clue. Reveal shows the move. After a minute without a move, the first hint comes by itself.',
    'Each of your moves scores 1 when it is right first time, 0.5 on the second try or with a hint, and 0 when it is shown. "Known" is how much of what you will meet you know: the moves played most often count most.',
    'Under Change you choose what to train and how deep: to move 6, to move 10, or whole lines.',
  ]],
  ['Come back to it', [
    'Positions you got wrong wait for you in My mistakes. Positions you knew come back for review after a day, then three days, then a week, and longer each time you know them.',
    'The free plan has one training session and one new variation to learn each day. Premium has no daily limits.',
  ]],
];
/** His lines in How the trainer works: the intro, then each paragraph (the part's title before its first). */
export const HOW_SAID: string[] = [HOW_INTRO, ...HOW_PARTS.flatMap(([t, ps]) => ps.map((p, i) => (i === 0 ? `${t}. ${p}` : p)))];

/** Every line to voice. */
export function allPanelLines(): string[] {
  return [...new Set([...FIRST_VISIT_SAID, WELCOME_BACK, ...WRITTEN_STARTERS.map((s) => beforeStart(s.name)), BEFORE_START_NOTE, ...HOW_SAID])];
}
