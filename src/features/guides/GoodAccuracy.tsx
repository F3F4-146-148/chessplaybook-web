/**
 * GUIDE 2, /guides/what-is-a-good-accuracy-in-chess (#1307). The text was read and approved by the owner on 31 December
 * 2026 (docs/Features Development/guides/guide-2-what-is-a-good-accuracy.md): a change goes into both.
 *
 * The figures: 10,072 Lichess games through the site's own review pass and accuracy code (the notes of that file). The
 * two games are from the same sample; the positions were checked with Stockfish 15.1.
 */
import { Link } from 'react-router-dom';
import SeoHead from '@/components/SeoHead';
import { QuestionList } from '@/features/world-rapid-blitz/EventQuestions';
import { GuideBoard, GuideH2, MoreGuides, P, ReviewButton } from './GuideParts';

export const EASY = 'rn2kbnr/ppp1pppp/2q5/1B6/6b1/2N5/PPPP1PPP/R1BQK1NR w KQkq - 4 5';
export const HARD = 'r2qk2r/1ppbnpp1/3p3p/2BP4/p1Q4P/P1b2N2/1PP2PP1/2KR1B1R b kq - 0 18';

const HEAD = ['Normal', 'Good', 'When they won', 'When they lost', 'Mistakes and blunders by one player, on average'];
export const ROWS: Array<[string, number, number, number, number, string]> = [
  ['600 to 799', 72, 81, 76, 68, '4.5'],
  ['800 to 999', 75, 84, 81, 71, '3.7'],
  ['1000 to 1199', 78, 85, 84, 74, '3.2'],
  ['1200 to 1399', 81, 87, 85, 76, '3.0'],
  ['1400 to 1599', 82, 88, 87, 78, '3.0'],
  ['1600 to 1799', 84, 89, 88, 80, '2.8'],
  ['1800 to 1999', 85, 91, 90, 81, '2.6'],
  ['2000 to 2199', 87, 92, 91, 83, '2.5'],
  ['2200 to 2399', 89, 94, 93, 85, '2.3'],
];

const QUESTIONS = [
  { question: 'Is 80 a good accuracy?', answer: 'At 1000 to 1199 it is a little better than normal. At 1200 to 1399 it is about normal. At 2000 it is clearly below normal.' },
  { question: 'Is 90 a good accuracy?', answer: 'Yes, for most players. Players rated 1200 to 1399 reach it in about 15 games out of 100. At 2200 it is close to normal.' },
  { question: 'Does an accuracy of 95 mean that somebody cheated?', answer: 'No. Players rated 1200 to 1399 reached 95 in about 5 games out of 100. One game like that happens to many honest players.' },
  { question: 'Can accuracy tell me my rating?', answer: 'Not from one game. Take a result of 82. Players rated 1000 to 1199 do that well in more than a third of their games, and players rated 1800 to 1999 do worse than that in more than a third of theirs.' },
];

const LINK = 'text-link underline underline-offset-2';
const CELL = 'px-1 py-2.5 first:pl-2.5 sm:px-4 sm:first:pl-4';

export default function GoodAccuracy() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12" data-guide>
      <SeoHead routeKey="guides/what-is-a-good-accuracy-in-chess" />
      <h1 className="mb-5 font-playfair text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">What is a good accuracy in chess?</h1>
      <P>
        For a player rated 1200 to 1399 on Lichess, an accuracy of about 81 is normal and 87 or more is good. We measured
        this in 10,072 real games. The result matters too. When these players won, 85 was normal. When they lost, 76 was normal.
      </P>
      <P>Is your number from Chess.com? It is calculated in another way, so <a href="#chess-com" className={LINK}>read this first</a>.</P>
      <p className="text-sm text-muted-foreground">By Chess Playbook. Updated 31 December 2026.</p>

      <GuideH2>Accuracy by rating</GuideH2>
      <div className="mb-4 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-[13px] tracking-tight sm:text-base sm:tracking-normal" data-accuracy-table>
          <thead>
            <tr className="border-b border-border text-left align-bottom text-[11px] leading-tight text-muted-foreground sm:text-sm">
              <th scope="col" className={`${CELL} font-semibold`}>Rating</th>
              {HEAD.map((h) => <th key={h} scope="col" className={`${CELL} font-semibold`}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([rating, ...values]) => (
              <tr key={rating} className="border-b border-border/40 last:border-0">
                <th scope="row" className={`${CELL} whitespace-nowrap text-left font-semibold text-foreground`}>{rating}</th>
                {values.map((v, i) => <td key={HEAD[i]} className={`${CELL} tabular-nums text-foreground ${i === 0 ? 'font-semibold' : ''}`}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <P><strong>Normal</strong> is the middle result: half of the games were above it and half below. <strong>Good</strong> means better than three games out of four at that rating.</P>
      <P>These are Lichess ratings, and nearly all the games are rapid. Your Chess.com rating can be a different number.</P>

      <GuideH2 id="chess-com">Is your number from Chess.com?</GuideH2>
      <P>
        Then it is not the same number. Chess.com calculates accuracy in its own way. It says that{' '}
        <a className={LINK} href="https://support.chess.com/en/articles/8708970" target="_blank" rel="noopener noreferrer">most of its scores fall between 50 and 95</a>, and it does not publish the formula.
      </P>
      <P>We compared 20 games of one strong player, rated about 2400. Our number was 3 points higher on average. In a single game the two numbers were 6 or 7 points apart on average. Sometimes ours was higher and sometimes theirs. It is a small test, so the difference can be another at your rating.</P>
      <P>To compare your game with the table, put it through our review. It is free and you do not need an account.</P>
      <ReviewButton source="middle">Get my accuracy</ReviewButton>

      <GuideH2>A win or a loss can matter more than 600 rating points</GuideH2>
      <P>Look at two rows of the table. When players rated 1200 to 1399 win, 85 is normal. When players rated 2000 to 2199 lose, 83 is normal.</P>
      <P>In the games with a winner, the winner had the higher accuracy 94 times out of 100. The player who makes fewer mistakes usually wins. And when you are far ahead, most moves keep the win, so they cost you nothing.</P>
      <P>So compare a win with your other wins, and a loss with your other losses.</P>

      <GuideH2>Why one game says little</GuideH2>
      <P>Here are two games. Both were won by players rated between 1350 and 1400.</P>
      <GuideBoard marks={{ fen: EASY, lastMove: ['c8', 'g4'], arrows: [['b5', 'c6'], ['d1', 'g4']] }} label="White to move, after 4...Bg4">
        <p><strong>Accuracy 99.</strong> Black has just played 4...Bg4 and attacks White&rsquo;s queen. But Black&rsquo;s own queen is pinned to the king by the bishop on b5.</p>
        <p className="mt-3">White took the queen and then the bishop: <strong>5.Bxc6+ bxc6 6.Qxg4</strong>. After that White was so far ahead that good moves were easy to find. It was checkmate on move 21.</p>
      </GuideBoard>
      <GuideBoard marks={{ fen: HARD, arrows: [['c3', 'b2']] }} label="Black to move, after 18.Bxc5">
        <p><strong>Accuracy 83.</strong> Each side has just taken a knight. Now White&rsquo;s bishop on c5 and Black&rsquo;s bishop on c3 are both attacked. If Black takes back on c5 at once, White takes that bishop and is clearly better.</p>
        <p className="mt-3">Black found <strong>18...Bxb2+</strong>. The bishop takes a pawn with check first, and only then Black takes back on c5. The game was level again. After that the lead changed hands several times, and Black won with checkmate on move 37.</p>
      </GuideBoard>
      <P>The second player had the lower number and the harder game. A high accuracy can mean that you played well. It can also mean that the game was easy.</P>

      <GuideH2>How to raise your accuracy</GuideH2>
      <P>Make fewer big mistakes. Players rated 600 to 799 make 4.5 mistakes and blunders in a game on average. Players rated 2000 to 2199 make 2.5. Before each move, look at your opponent&rsquo;s checks and captures. After the game, look at your two biggest mistakes and find out what you did not see.</P>
      <P>Do not worry about the number of one game. Write down the numbers of your last ten games and take the average. If the average goes up over a few months, you are probably playing better.</P>

      <GuideH2>What about world champions?</GuideH2>
      <P>In slow games in their best years, the world champions are between 89 and 95 on <Link to="/champions/list" className={LINK}>our list</Link>. Do not compare that with the table. Those games were measured with another engine, and their opponents were much stronger.</P>

      <GuideH2>Questions</GuideH2>
      <QuestionList items={QUESTIONS} />

      <MoreGuides current="/guides/what-is-a-good-accuracy-in-chess" />

      <p className="mt-10 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
        How we measured: we took 10,072 games from August to October 2026 from the public Lichess database and measured the accuracy of both players.
        We left out players who made fewer than 15 moves. We used the same review as on our site, with Stockfish 18, in December 2026.
      </p>
    </article>
  );
}
