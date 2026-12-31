/**
 * GUIDE 3, /guides/blunder-mistake-inaccuracy (#1307). The text was read and approved by the owner on 31 December 2026
 * (docs/Features Development/guides/guide-3-blunder-mistake-inaccuracy.md): a change goes into both.
 *
 * Facts with a date: Chess.com's limits, support.chess.com article 8572705; Lichess's, `Advice.scala` in its public code
 * (both read 31 December 2026). Ours: EXPECTED_POINTS_BANDS and EXPECTED_POINTS_K (GameAnalysisService.ts); if they
 * change, the two first tables and the counts change too (guides.test.ts holds the pawns and the four grades).
 */
import type { ReactNode } from 'react';
import SeoHead from '@/components/SeoHead';
import { QuestionList } from '@/features/world-rapid-blitz/EventQuestions';
import { GuideBoard, GuideH2, MoreGuides, P, ReviewButton } from './GuideParts';

/** The position before each graded move, and the board shown: after the move and its answer. */
export const EXAMPLES = {
  inaccuracy: { before: 'r1r3k1/ppQ2ppp/5p2/1b1q4/8/5N2/PPP2PPP/R3R1K1 w - - 1 17', moves: ['Qa5', 'Rxc2'], shown: 'r5k1/pp3ppp/5p2/Qb1q4/8/5N2/PPr2PPP/R3R1K1 w - - 0 18' },
  mistake: { before: '2r4k/pR3pp1/7p/8/8/4P2P/qP3PP1/4Q1K1 b - - 0 34', moves: ['Qd5', 'Rxa7'], shown: '2r4k/R4pp1/7p/3q4/8/4P2P/1P3PP1/4Q1K1 b - - 0 35' },
  blunder: { before: '4r1k1/p1p2p1p/6p1/2B5/4b3/8/P1r2PPP/1R2R1K1 w - - 0 21', moves: ['Rb4', 'Rxc5'], shown: '4r1k1/p1p2p1p/6p1/2r5/1R2b3/8/P4PPP/4R1K1 w - - 0 22' },
  good: { before: '5rk1/5pp1/1nq4p/pp2P3/8/7P/3Q2P1/3R3K b - - 1 40', moves: ['Qe6', 'Qxa5'], shown: '5rk1/5pp1/1n2q2p/Qp2P3/8/7P/6P1/3R3K b - - 0 41' },
} as const;

/** Our rule in an equal position: the loss in pawns from which each grade starts. */
export const PAWNS: ReadonlyArray<readonly [number, number, number, number]> = [
  [1000, 0.9, 1.8, 3.8],
  [1500, 0.8, 1.5, 3.0],
  [2200, 0.6, 1.1, 2.2],
];

const LIMITS = [
  ['Inaccuracy', '?!', '5 to 10', '5 to 10', '5 to 10'],
  ['Mistake', '?', '10 to 20', '10 to 20', '10 to 15'],
  ['Blunder', '??', '20 or more', '20 or more', '15 or more'],
];
const COUNTS = [
  ['600 to 799', '3.3', '2.2', '2.3', '23 in 100'],
  ['1000 to 1199', '3.0', '1.8', '1.5', '33 in 100'],
  ['1400 to 1599', '3.2', '1.7', '1.4', '36 in 100'],
  ['1800 to 1999', '3.1', '1.6', '1.1', '43 in 100'],
  ['2200 to 2399', '2.8', '1.4', '0.9', '49 in 100'],
];
const GRADES: Array<[string, string]> = [
  ['Brilliant', 'a very good move that gives up material and is hard to find.'],
  ['Best', 'the engine\u2019s first choice.'],
  ['Excellent', 'almost as good as the best move. It costs less than 2 points.'],
  ['Good', 'a small loss, from 2 to 5 points.'],
];

const QUESTIONS = [
  { question: 'What do ?!, ? and ?? mean in chess?', answer: '?! is an inaccuracy, ? is a mistake and ?? is a blunder. The opposite signs are ! for a good move and !! for a brilliant one.' },
  { question: 'Is a blunder worse than a mistake?', answer: 'Yes. A blunder costs more of your chances than a mistake, and a mistake costs more than an inaccuracy.' },
  { question: 'Why is my move a blunder on Lichess and a mistake on Chess.com?', answer: 'On Lichess a blunder starts at 15 points, on Chess.com at 20. They also count your chances in another way.' },
  { question: 'Is a \u201cmiss\u201d the same as a mistake?', answer: 'No. Chess.com calls it a miss when your opponent made a mistake and you did not use it.' },
  { question: 'Can a move that loses a piece be good?', answer: 'Yes. If you get enough for the piece, for example a checkmate, the move costs you nothing.' },
];

const CELL = 'px-1 py-2.5 first:pl-2.5 sm:px-4 sm:first:pl-4';

function GuideTable({ head, rows }: { head: ReactNode[]; rows: ReadonlyArray<ReadonlyArray<ReactNode>> }) {
  return (
    <div className="mb-4 overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-[13px] tracking-tight [@media(max-width:379px)]:text-[12px] sm:text-base sm:tracking-normal" data-guide-table>
        <thead>
          <tr className="border-b border-border text-left align-bottom text-[11px] leading-tight text-muted-foreground [@media(max-width:379px)]:text-[10px] sm:text-sm">
            {head.map((h, i) => <th key={i} scope="col" className={`${CELL} font-semibold`}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest], r) => (
            <tr key={r} className="border-b border-border/40 last:border-0">
              <th scope="row" className={`${CELL} whitespace-nowrap text-left font-semibold text-foreground`}>{first}</th>
              {rest.map((v, i) => <td key={i} className={`${CELL} tabular-nums text-foreground`}>{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BlunderMistakeInaccuracy() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12" data-guide>
      <SeoHead routeKey="guides/blunder-mistake-inaccuracy" />
      <h1 className="mb-5 font-playfair text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">Blunder, mistake, inaccuracy: what is the difference?</h1>
      <P>All three are moves that make your chances worse. An inaccuracy (?!) costs a little, a mistake (?) costs more, and a blunder (??) costs a lot. In an equal game, an inaccuracy often costs about a pawn and a blunder about a piece.</P>
      <p className="text-sm text-muted-foreground">By Chess Playbook. Updated 31 December 2026.</p>

      <GuideH2>The exact limits</GuideH2>
      <P>Think of your chances as a number from 0 to 100. In an equal position you have 50. A review looks at how many of these points your move lost. The table shows the points lost for each grade.</P>
      <GuideTable head={['Grade', 'Sign', 'Chess.com', 'Chess Playbook', 'Lichess']} rows={LIMITS} />
      <P>So if our review says &ldquo;mistake&rdquo;, your move lost between 10 and 20 points.</P>
      <P>We use the same limits as Chess.com. But each site works out your chances in its own way. Chess.com and Chess Playbook use your rating for this. Lichess uses one rule for all players. So the same move can be a mistake on one site and a blunder on another.</P>
      <P>Our review has one more rule. If you could avoid a forced checkmate and your move allows it, the move is a blunder.</P>

      <GuideH2>What does it mean in pawns?</GuideH2>
      <P>This is our own rule, in an equal position:</P>
      <GuideTable head={['Your rating', 'Inaccuracy from', 'Mistake from', 'Blunder from']} rows={PAWNS.map(([rating, ...from]) => [rating, ...from.map((p) => `${p.toFixed(1)} pawns`)])} />
      <P>The rule is stricter for strong players, because they win more often with a small advantage.</P>
      <P>When you are already far ahead or far behind, the same loss costs fewer points. The fourth example shows this.</P>

      <GuideH2>Four real examples</GuideH2>
      <P>These moves are from games between players rated about 1500. Each time, a player left something unprotected.</P>
      <GuideBoard marks={{ fen: EXAMPLES.inaccuracy.shown, lastMove: ['c8', 'c2'], arrows: [['c7', 'a5']], badge: { square: 'a5', text: '?!' } }} label="After 17.Qa5 Rxc2">
        <p><strong>An inaccuracy: 17.Qa5.</strong> Black&rsquo;s rook attacked the queen on c7, so White moved it away. But the queen was also standing in front of the c2 pawn. Now the rook takes it: 17...Rxc2.</p>
        <p className="mt-3">White is a pawn down, but nothing is decided yet. 17.Qe7 was better. The move cost 6 points.</p>
      </GuideBoard>
      <GuideBoard marks={{ fen: EXAMPLES.mistake.shown, lastMove: ['b7', 'a7'], arrows: [['a2', 'd5']], badge: { square: 'd5', text: '?' } }} label="After 34...Qd5 35.Rxa7">
        <p><strong>A mistake: 34...Qd5.</strong> This is also only one pawn. The queen on a2 was protecting the pawn on a7. When it left, White played 35.Rxa7. Now White is two pawns ahead, and no black pawn can stop White&rsquo;s b-pawn.</p>
        <p className="mt-3">The move cost 14 points. By Lichess&rsquo;s limits it would be a blunder.</p>
      </GuideBoard>
      <GuideBoard marks={{ fen: EXAMPLES.blunder.shown, lastMove: ['c2', 'c5'], arrows: [['b1', 'b4']], badge: { square: 'b4', text: '??' } }} label="After 21.Rb4 Rxc5">
        <p><strong>A blunder: 21.Rb4.</strong> Black&rsquo;s rook was attacking the bishop on c5. White did not save it and attacked Black&rsquo;s bishop instead. Black took: 21...Rxc5.</p>
        <p className="mt-3">White cannot win the bishop on e4 in return. After 22.Rbxe4 Rxe4 23.Rxe4 Rc1+ White can only block with 24.Re1, and 24...Rxe1 is checkmate. The move cost 30 points.</p>
      </GuideBoard>
      <GuideBoard marks={{ fen: EXAMPLES.good.shown, lastMove: ['d2', 'a5'], arrows: [['c6', 'e6']] }} label="After 40...Qe6 41.Qxa5">
        <p><strong>A move that loses a pawn and is still &ldquo;good&rdquo;: 40...Qe6.</strong> White takes the pawn on a5 for nothing. But Black is still a knight and a pawn ahead and is still winning.</p>
        <p className="mt-3">The move cost less than 4 points, so our review calls it &ldquo;good&rdquo;.</p>
      </GuideBoard>
      <P>So the grade does not tell you how much material you lost. It tells you how much your chances changed.</P>

      <GuideH2>How many do players make?</GuideH2>
      <P>We counted them in 10,072 games on Lichess, with our own review. Each number is the average for one player in one game.</P>
      <GuideTable head={['Rating', 'Inaccuracies', 'Mistakes', 'Blunders', 'Games without a blunder']} rows={COUNTS} />
      <P>Players in every row make about 3 inaccuracies in a game. The rule is stricter for strong players, so their inaccuracies are smaller errors. What changes most is the blunders. So look at your blunders first, then at your mistakes. You can leave the inaccuracies for later.</P>

      <GuideH2>Does one blunder lose the game?</GuideH2>
      <P>No. Players rated 1200 to 1399 who made one blunder still won 40 games out of 100. Without a blunder they won 74 out of 100, and with two blunders 28.</P>
      <P>Your opponent makes blunders too. So after a blunder, play on and look for your chance.</P>

      <GuideH2>The other grades in our review</GuideH2>
      <ul className="mb-5 list-disc space-y-2 pl-6 text-base leading-7 text-foreground marker:text-link sm:text-lg sm:leading-8">
        {GRADES.map(([grade, what]) => <li key={grade}><strong>{grade}:</strong> {what}</li>)}
      </ul>
      <ReviewButton source="example">Review one of your games</ReviewButton>

      <GuideH2>Questions</GuideH2>
      <QuestionList items={QUESTIONS} />

      <MoreGuides current="/guides/blunder-mistake-inaccuracy" />

      <p className="mt-10 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
        Sources: Chess.com&rsquo;s help page on{' '}
        <a className="underline" href="https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc" target="_blank" rel="noopener noreferrer">how moves are classified</a>, and{' '}
        <a className="underline" href="https://github.com/lichess-org/lila/blob/master/modules/tree/src/main/Advice.scala" target="_blank" rel="noopener noreferrer">Lichess&rsquo;s public code</a>, both read on 31 December 2026.
        We counted 10,072 games from August to October 2026 from the public Lichess database. We left out players who made fewer than 15 moves.
      </p>
    </article>
  );
}
