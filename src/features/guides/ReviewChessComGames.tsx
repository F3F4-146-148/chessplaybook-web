/**
 * GUIDE 1, /guides/review-chess-com-games-free (#1307). The text was read and approved by the owner on 31 December 2026
 * (docs/Features Development/guides/guide-1-review-chess-com-games-free.md): a change goes into both.
 *
 * Facts with a date: Chess.com's plans, support.chess.com articles 8562418 (24 November 2026) and 8584089; read again when
 * this page changes. The example is game 803795 of our Lichess sample (1477 against 1450), checked with Stockfish 15.1:
 * +0.9 before, -5.6 after 24.f6, +0.7 after 24.Rg3. The two reasons are the review's own words for 24.Rg3.
 */
import { Link } from 'react-router-dom';
import SeoHead from '@/components/SeoHead';
import { ReasonList } from '@/features/openings/components/ReasonList';
import { QuestionList } from '@/features/world-rapid-blitz/EventQuestions';
import { GuideBoard, GuideH2, MoreGuides, P, ReviewButton, Steps } from './GuideParts';

export const BEFORE = 'rn3rk1/p4pp1/1p5p/2pP1P2/2B3R1/P1N4n/1P5P/R6K w - - 0 24';
export const FORK = 'rn3rk1/p4pp1/1p3P1p/2pP4/2B3R1/P1N5/1P3n1P/R6K w - - 1 25';
export const BETTER = 'rn3rk1/p4pp1/1p5p/2pP1P2/2B5/P1N3Rn/1P5P/R6K b - - 1 24';
const REASONS = [
  { key: 'attacks', text: 'attacks the undefended knight on h3' },
  { key: 'preempt', text: 'moves the rook away before ...Nf2+ can fork the king and the rook' },
];

const PLANS = [
  ['Free', '1 full review a day'],
  ['Platinum', 'Unlimited'],
  ['Diamond', 'Unlimited, and the Coach explains every move'],
];

const QUESTIONS = [
  { question: 'Can I review old Chess.com games?', answer: 'Yes. Copy the game\u2019s link or PGN from Chess.com and paste it in Game review.' },
  { question: 'Does it work on a phone?', answer: 'Yes. Open Game review in your phone\u2019s browser and type your Chess.com username. The extension is only for computers.' },
  { question: 'Will the review be the same as on Chess.com?', answer: 'Not exactly. We calculate accuracy in another way, so the number will be different, and some moves can get another grade. Both will show you the big mistakes.' },
  { question: 'Can I review my opponent\u2019s games?', answer: 'Yes. Type their Chess.com username instead of yours.' },
  { question: 'Can I get puzzles from my own games?', answer: 'Yes. After a review on Chess Playbook you can solve the chances you missed as puzzles.' },
];

const LINK = 'text-link underline underline-offset-2';

export default function ReviewChessComGames() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12" data-guide>
      <SeoHead routeKey="guides/review-chess-com-games-free" />
      <h1 className="mb-5 font-playfair text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">How to review more than one Chess.com game a day for free</h1>
      <P>
        Chess.com gives a free account one full Game Review a day. For the rest of your games, type your Chess.com username
        in <Link to="/game-review" className={LINK}>Chess Playbook</Link>, or paste the game into Lichess. Both are free.
      </P>
      <p className="text-sm text-muted-foreground">By Chess Playbook, which makes one of the two tools. Updated 31 December 2026.</p>

      <GuideH2>What is free on Chess.com?</GuideH2>
      <div className="mb-4 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-base">
          <thead><tr className="border-b border-border text-left text-sm text-muted-foreground"><th scope="col" className="px-4 py-2.5 font-semibold">Chess.com account</th><th scope="col" className="px-4 py-2.5 font-semibold">Game Review</th></tr></thead>
          <tbody>
            {PLANS.map(([plan, what]) => (
              <tr key={plan} className="border-b border-border/40 last:border-0"><th scope="row" className="px-4 py-2.5 text-left font-semibold text-foreground">{plan}</th><td className="px-4 py-2.5 text-foreground">{what}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <P>You can open an old review again without using today&rsquo;s free one. These are Chess.com&rsquo;s own rules in December 2026.</P>

      <GuideH2>Review your games free on Chess Playbook</GuideH2>
      <P>There is no daily limit and you do not need an account.</P>
      <Steps>
        <li>Open <Link to="/game-review" className={LINK}>Game review</Link>.</li>
        <li>Under Recent games, choose Chess.com and type your username.</li>
        <li>Pick a game. The review starts.</li>
      </Steps>
      <ReviewButton source="middle">Review a game</ReviewButton>
      <P>On a computer there is a shorter way. Our browser extension for Chrome, Edge and Firefox puts a button on your finished Chess.com game. One press opens the review.</P>
      <P>For an older game, copy its link from Chess.com and paste it under Paste a game.</P>

      <GuideH2>Review your games free on Lichess</GuideH2>
      <Steps>
        <li>On Chess.com, open the game, press Share, choose the PGN tab and download it. The PGN is the list of the moves.</li>
        <li>On Lichess, open Tools, then Import game, and add the PGN.</li>
        <li>Ask for a computer analysis. You need a free Lichess account for this.</li>
      </Steps>
      <P>Lichess marks your mistakes and shows the better moves. Chess Playbook also tells you in words why a move is better.</P>

      <GuideH2 id="ten-minutes">How to learn from a review in ten minutes</GuideH2>
      <P>A review helps most if you do some of the thinking yourself.</P>
      <Steps>
        <li><strong>Find the turning point yourself.</strong> Before you look at the review, go through the game and stop where you think it was won or lost.</li>
        <li><strong>Open your two or three biggest mistakes.</strong> Leave the small ones for now.</li>
        <li><strong>For each one, ask what your opponent could do next.</strong> Most big mistakes are a threat you did not see.</li>
        <li><strong>Try to find a better move yourself.</strong> Then look at the review&rsquo;s move.</li>
        <li><strong>Say in one sentence what you missed.</strong> &ldquo;I did not look at my opponent&rsquo;s checks.&rdquo; After ten games you will see the same sentence again. That is what to train.</li>
      </Steps>

      <GuideH2>An example from a real game</GuideH2>
      <P>This is from a game between two players rated about 1450 on Lichess.</P>
      <GuideBoard marks={{ fen: BEFORE }} label="White to move">
        <p>Black&rsquo;s knight has just taken a pawn on h3, so Black is a pawn up. White&rsquo;s pieces are more active, and White is still a little better.</p>
        <p className="mt-3">Now White pushed a pawn to open the king: <strong>24.f6</strong>. What did White miss?</p>
      </GuideBoard>
      <GuideBoard marks={{ fen: FORK, lastMove: ['h3', 'f2'], arrows: [['f2', 'h1'], ['f2', 'g4']] }} label="After 24...Nf2+">
        <p><strong>24...Nf2+</strong></p>
        <p>The knight gives check and attacks the rook on g4 at the same time. White has to move the king, and then Black takes the rook. White was lost after that, and Black won the game.</p>
      </GuideBoard>
      <GuideBoard marks={{ fen: BETTER, lastMove: ['g4', 'g3'], arrows: [['g3', 'h3']] }} label="After the better move, 24.Rg3">
        <p>The better move was <strong>24.Rg3</strong>. This is what our review says about it:</p>
        <div className="mt-2 text-base"><ReasonList reasons={REASONS} empty="" /></div>
      </GuideBoard>
      <P>One quiet move stops the fork and attacks the knight too. If Black still plays ...Nf2+, the king goes to g2 and the knight has no safe square.</P>
      <P>The sentence to remember from this game: &ldquo;Before I attack, I look at my opponent&rsquo;s checks.&rdquo;</P>
      <ReviewButton source="example">Review one of your games</ReviewButton>

      <GuideH2>Questions</GuideH2>
      <QuestionList items={QUESTIONS} />

      <MoreGuides current="/guides/review-chess-com-games-free" />

      <p className="mt-10 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
        Sources: Chess.com&rsquo;s help pages on{' '}
        <a className="underline" href="https://support.chess.com/en/articles/8562418-what-does-each-level-of-premium-membership-get-me" target="_blank" rel="noopener noreferrer">memberships</a> (24 November 2026) and{' '}
        <a className="underline" href="https://support.chess.com/en/articles/8584089-how-does-game-review-work" target="_blank" rel="noopener noreferrer">Game Review</a>.
        The example is from the public Lichess game database.
      </p>
    </article>
  );
}
