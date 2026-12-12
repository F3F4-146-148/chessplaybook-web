import { Link } from 'react-router-dom';
import { LayoutList, Route, Trophy } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { ResponsivePhoto } from '@/components/ResponsivePhoto';
import { MarkedBoard } from '@/components/chess/MarkedBoard';

/**
 * THE WORLD CHAMPIONSHIP 2026 CONCLUSION (growth W2, 2026-12-12). Written from the owner's notes, one at a time
 * (C:\Projects\recap-notes\wch-2026-conclusion.md, notes 1-19, each checked: clocks from the broadcast PGNs, chess
 * from the recaps' SF checks, ratings from the PGN Elo tags, quotes from the ChessBase India transcripts and the
 * World Chess and Chess.com reports listed under Sources). Reviewed by Fable and Codex (both revise, taken).
 *
 * Opinions are the owner's and are said as ours. Six expressions, none used in an earlier article or recap: "the
 * weight of a nation on his shoulders", "the dawn of a new era", "does not wear his heart on his sleeve", "nerves of
 * steel", "a blessing in disguise", "throw his hat back into the ring". House style: no em dashes, semicolons or
 * colon breaks. Photos are FIDE's (editorial use, credited), from the game recaps' folders.
 */

const NAV_BUTTON =
  'inline-flex items-center gap-1.5 rounded-md border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-semibold text-foreground hover:bg-primary/20 transition-colors';

function TopNav({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="More on the World Championship" className={`flex flex-wrap justify-center gap-3 ${className}`}>
      <Link to="/world-championship-2026#games" className={NAV_BUTTON}><Trophy className="h-4 w-4" aria-hidden />All games and recaps</Link>
      <Link to="/world-championship-cycle" className={NAV_BUTTON}><Route className="h-4 w-4" aria-hidden />The road to 2028</Link>
      <Link to="/news" className={NAV_BUTTON}><LayoutList className="h-4 w-4" aria-hidden />All news</Link>
    </nav>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 flow-root">
      <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      <div className="space-y-4 text-base leading-7 text-muted-foreground">{children}</div>
    </section>
  );
}

function Photo({ src, alt, caption, credit = 'Michal Walusza', priority = false }: {
  src: string; alt: string; caption: string; credit?: string; priority?: boolean;
}) {
  return (
    <figure className="my-6">
      <ResponsivePhoto
        src={src}
        width={1400}
        height={933}
        alt={alt}
        className="w-full rounded-lg"
        priority={priority}
      />
      <figcaption className="mt-2 text-xs text-muted-foreground">{caption} Photo: FIDE / {credit}.</figcaption>
    </figure>
  );
}

const link = 'text-link underline';
const srcLink = 'underline hover:text-link';

const WorldChampionship2026Conclusion = () => (
  <div className="flex flex-col bg-background">
    <SeoHead routeKey="news/world-championship-2026-conclusion" />

    <div className="border-b border-border">
      <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 sm:py-14 lg:px-8">
        <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-editorial">World Championship 2026 &middot; Geneva</p>
        <h1 className="mb-4 font-playfair text-4xl font-bold leading-tight text-foreground sm:text-5xl">
          Sindarov&rsquo;s Match: Pressure, Youth and a Champion Who Wants More
        </h1>
        <p className="mb-6 font-playfair text-xl text-link sm:text-2xl">
          The youngest title match in history, played without a war, and won by the player who handled the pressure best
        </p>
        <TopNav className="mt-8" />
      </div>
    </div>

    <article className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
      <Photo
        src="/assets/news/wch-2026-conclusion/sindarov-trophy.webp"
        alt="Javokhir Sindarov smiling beside the World Championship trophy"
        caption="Sindarov with the trophy in Geneva on 11 December, the day after the match."
        priority
      />

      <p className="mt-8 text-lg leading-8 text-muted-foreground">
        On 10 December in Geneva, Javokhir Sindarov drew game 13 against Gukesh, won the match 7&frac12;-5&frac12; and
        became the 19th world champion. He had turned 21 two days earlier.
      </p>
      <p className="mt-4 text-lg leading-8 text-muted-foreground">
        We followed every game for three weeks, and what stayed with us most was the pressure.
      </p>

      <Section title="Months under pressure">
        <p>
          The pressure began long before the first move. Sindarov earned his place in April, when he won the Candidates
          in Paphos with 10/14 and no losses. Gukesh had held the title since December 2024. For months both knew that
          the whole chess world would be watching, and that one bad evening could undo years of work.
        </p>
        <p>
          Each of them also carried the weight of a nation on his shoulders. When Gukesh came home with the title in
          2024, he was given a red-carpet welcome at Chennai airport and a reward of Rs 5 crore from the Tamil Nadu
          government. Sindarov received a state order after the Candidates, and the day after the match President
          Mirziyoyev called him and announced another. Both are national heroes, and every result made the news at
          once.
        </p>
        <p>
          Then there is the game itself. It can last for hours, and when it ends, the work does not. There is the press
          conference, the fans and the photos, and all the while one move from the game keeps coming back. Then the team
          prepares the next game, and the next morning it starts again. That was their life for three weeks.
        </p>
        <Photo
          src="/assets/news/wch-2026-game-10/gukesh-head-in-hand.webp"
          alt="Gukesh with his head in his hand while Sindarov thinks"
          caption="Gukesh in game 10, after Sindarov's exchange sacrifice."
        />
      </Section>

      <Section title="The youngest title match ever">
        <p>
          Gukesh was 20, and Sindarov turned 21 during the match. With an average age of about 20&frac12;, this was the
          youngest title match in history by more than four years. The previous youngest was Gukesh against Ding in
          2024, at about 25.
        </p>
        <p>
          It was also the first title match between two players born this century, and it felt like the dawn of a new
          era. Deep Blue had beaten Kasparov before either of them was born. They were 11 when AlphaZero&rsquo;s games
          were published and 14 when Stockfish got its neural network, so they grew up with the engine as a training
          partner. It showed in the openings. The match had nine different openings in 13 games, from the Berlin and
          the Petrov to the Hyperaccelerated Dragon and the Modern, and even when an opening came back, the players left
          the earlier game within a few moves. Both moved between very different positions with the ease of an online
          blitz event.
        </p>
        <Photo
          src="/assets/news/wch-2026-game-1/players-at-the-board.webp"
          alt="Sindarov and Gukesh at the board in game 1"
          caption="Game 1, the start of the youngest title match in history."
        />
        <p>
          They also came from two of the strongest chess countries of the moment. Uzbekistan won the Olympiad in 2022
          and again at home in Samarkand this year. India won both Olympiads in 2024 and took silver in 2026. Both
          countries have a group of young players who will, we think, fill much of the top 10 in the coming years.
        </p>
      </Section>

      <Section title="A match without a war">
        <p>
          The match was played in a good spirit, and that has not always been the case. Fischer and Spassky played in
          the middle of the Cold War. Kasparov and Karpov fought for years, and FIDE stopped their first match after 48
          games. Kramnik and Topalov had a scandal and a forfeited game in 2006, and even some recent matches had
          moments of tension.
        </p>
        <p>
          Geneva had none of that. Both players are well mannered, and neither is known for controversy. They are also
          too young to have built up quarrels away from the board. They are not friends, and Sindarov said so openly in
          May: &ldquo;We only talk about games and nothing else.&rdquo; That is exactly what we saw. After almost every
          game, even the decisive ones, they stayed at the board for a few minutes and talked it through. After game 4 a
          fan asked why they whispered to each other. &ldquo;Actually, now that I think of it, it&rsquo;s just a
          habit,&rdquo; Gukesh said.
        </p>
        <Photo
          src="/assets/news/wch-2026-game-10/handshake.webp"
          alt="Gukesh and Sindarov shake hands over the final position of game 10"
          caption="The handshake over the final position of game 10."
        />
      </Section>

      <Section title="The match in short">
        <p>
          The first four games were drawn. Sindarov won games 5 and 6 and led 4-2, and four more draws took him to 6-4
          with four games left. Gukesh won game 11 and came back to 6-5. Sindarov answered the next day with a win in
          game 12, on his 21st birthday, and a draw in game 13 was enough.
        </p>
        <p>
          By rating, the result was close to what was expected. Sindarov was rated 2782 and Gukesh 2710, so the
          challenger was the favourite. At a 72-point gap he was expected to score about 7.8 points from 13 games, and
          he scored 7&frac12;.
        </p>
      </Section>

      <Section title="Sindarov: nerves of steel">
        <p>
          As pure chess, we found Sindarov less impressive than in the Candidates. In Geneva he played close to his
          rating. But a title match is a different test, and three of his moments were outstanding.
        </p>
        <figure className="mx-auto mb-5 w-full max-w-[320px] sm:float-right sm:mb-3 sm:ml-6 sm:w-[260px]">
          <MarkedBoard
            fen="1k2r3/1p1brpR1/p2p4/2p4p/2P2b1P/1PPB1P2/P1K1qBQ1/7R w - - 2 34"
            lastMove={['e6', 'e2']}
            badge={{ square: 'e2', text: '!!' }}
          />
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">
            Game 12, the final position after 33...Qe2+!!, where Gukesh resigned
          </figcaption>
        </figure>
        <p>
          In game 6 he gave up the exchange with 13...Rxf3. It won nothing by force, and he played it for the structure
          and the long term. In game 12 he played 33 moves without a mistake and finished with the queen sacrifice
          33...Qe2+!!, after which Gukesh resigned.
        </p>
        <p>
          In game 13 he defended as he had in game 7. In both games he saw early that he could give up a piece for
          pawns, because Gukesh had pushed his pawns forward and left his own king without cover. In game 7
          the bishop went for two pawns, and lines opened towards Black&rsquo;s king. In game 13 the knight took the pawns
          around the king on f7 and e6, then gave itself up with 55.Nxg5+ to get rid of the new queen on d1. Both
          times, the pressure on the king kept the balance.
        </p>
        <p>
          He was rarely short of time. The extreme case was game 3, where he made his 40th move with seven seconds on
          his clock. He was short of time twice more, in games 9 and 11, and those were his two worst moments of the
          match. Otherwise his fast calculation kept the clock on his side. In positions with one narrow path he finds
          the hidden moves, in attack and in defence, and in dynamic positions he may be the best player in the world
          right now.
        </p>
        <p>
          His weak point was risk. In game 9, two points ahead, he chose a complex opening instead of a quiet one, and it
          turned into an open fight with chances for both sides. On move 19 Gukesh missed 19...Nxe3. It would have given
          Black a real grip on the position, a game with two possible results, a draw or a win for Black. Later the chances turned to Sindarov, and he missed them
          in the time scramble. It was the kind of game a player who is leading does not need.
        </p>
        <p>
          In game 11, again two points ahead, he went for a new and complex position with 1.Nf3 instead of keeping the
          game simple, and lost. The next day he played the best game of the match.
        </p>
        <Photo
          src="/assets/news/wch-2026-game-13/sindarov-ne4.webp"
          alt="Sindarov thinking at the board in game 13"
          caption="Sindarov in game 13."
        />
        <p>
          That reply says a lot about him. He does not wear his heart on his sleeve. All match he looked at ease, as if
          he had played title matches all his life, and even his emotional moments looked calm. Inside, he was not
          calm. &ldquo;The last three games were super stressful for me,&rdquo; he said after the last game. &ldquo;I
          always get some kind of problem with sleeping and everything.&rdquo; He felt the pressure as much as anyone,
          and it rarely showed in his decisions. In the end, that made the difference.
        </p>
        <p>
          He also said what comes next: &ldquo;My next goal is to be the best chess player, and I will try my
          best.&rdquo;
        </p>
      </Section>

      <Section title="Gukesh: better than his year">
        <p>
          Gukesh played better than most people expected. He came to Geneva after a hard year, with last places at
          Norway Chess and the Chennai Grand Masters, and in the match he performed above his 2710 rating. We thought it
          was his best chess of the past year.
        </p>
        <p>
          What held him back was the clock. He was short of time in all three games he lost. In game 6 he spent 72
          minutes on five moves, and in game 12 he was 30 minutes behind by move 21. But time management is not a habit
          that can be fixed on its own. The clock reflects everything else, the nerves, the energy and the chess, so
          thinking faster is not the whole answer.
        </p>
        <Photo
          src="/assets/news/wch-2026-game-10/gukesh-clock.webp"
          alt="Gukesh reaching for the clock with 2 minutes and 19 seconds left"
          caption="Gukesh in game 10, reaching for the clock with 2 minutes and 19 seconds left."
        />
        <p>
          The clock also cost him chances. He let several small edges go early in the match, and a bigger one in game
          10. After move 23 of that game he was about a pawn up, the best position he had in the match. Then he spent 15
          minutes on one move, and the advantage slowly drained away. A miss like that hurts beyond one game. It changes
          the plan for the games that follow and forces more risk.
        </p>
        <p>
          His openings tell a similar story. With White, the London of game 2 and the English of game 8 gave him
          nothing. Later he chose sharper openings, the match came alive, and games 9 to 11 were his best stretch. He is
          the only player to have played two title matches by the age of 20, and with that experience we expected a
          faster start.
        </p>
        <p>
          He still has problems to solve. But at 20, most players have not started their rise, and he already has two
          title matches, an Olympiad gold and several years at the top. He has the calculation, the energy and the
          mental strength. Losing the title may even prove a blessing in disguise. Free of its weight, he may fly again,
          and we would not be surprised to see him back in a title match.
        </p>
      </Section>

      <Section title="And now?">
        <Photo
          src="/assets/news/wch-2026-game-6/sindarov-thinking.webp"
          alt="Sindarov at the board in game 6, his hand at his mouth"
          caption="Sindarov in game 6."
          credit="Y.E. Nisenbaum"
        />
        <p>
          Sindarov is world champion, and he says he wants to be the best. We think he has the chess to go beyond the
          records of the greatest player of our time.
        </p>
        <p>
          That brings us to Magnus Carlsen. In 2021 Carlsen said he was unlikely to play another title match unless the
          challenger was Alireza Firouzja. That match never happened, and Carlsen gave up the title in 2023. In November
          he said he was &ldquo;more and more certain&rdquo; he would never come back, and that &ldquo;it has nothing to
          do with the players&rdquo;. Now there is a champion who says he wants to be the best. Could he be the one who
          makes Carlsen throw his hat back into the ring?
        </p>
        <p>
          The road to the next title match has already started. Read{' '}
          <Link to="/world-championship-cycle" className={link}>how the 2026-2028 cycle works, and who we think will make
          the Candidates</Link>, or go back through{' '}
          <Link to="/world-championship-2026#games" className={link}>every game and its recap</Link>.
        </p>
      </Section>

      <TopNav className="mt-10" />

      <section className="mt-12 border-t border-border pt-6 text-xs leading-6 text-muted-foreground">
        <h2 className="mb-2 text-sm font-semibold text-foreground">Sources</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Moves, clocks and ratings: the Lichess broadcast of the match, and our game recaps</li>
          <li>Quotes: ChessBase India press conference transcripts after <a href="https://chessbase.in/news/gukesh-and-sindarovs-press-conference-after-game-4" className={srcLink} target="_blank" rel="noopener noreferrer">game 4</a> and <a href="https://chessbase.in/news/gukesh-and-sindarov-press-conference-after-game-13" className={srcLink} target="_blank" rel="noopener noreferrer">game 13</a>; <a href="https://worldchess.com/news/we-are-not-friends-gukesh-and-sindarov-say-very-different-things-about-each-other" className={srcLink} target="_blank" rel="noopener noreferrer">World Chess</a> (May 2026); <a href="https://www.chess.com/news/view/carlsen-calls-sindarov-significant-favorite-against-gukesh-rules-out-comeback" className={srcLink} target="_blank" rel="noopener noreferrer">Chess.com</a> (Carlsen, November 2026)</li>
          <li>Carlsen and Firouzja, 2021: <a href="https://www.chess.com/news/view/magnus-carlsen-defend-world-chess-title-alireza-firouzja" className={srcLink} target="_blank" rel="noopener noreferrer">Chess.com</a></li>
          <li>Awards and welcomes: <a href="https://tafs.uz/en/2026/12/11/president-congratulated-javokhir-sindarov-on-the-world-championship-title-and-announced-an-award" className={srcLink} target="_blank" rel="noopener noreferrer">TAFS</a>, <a href="https://daryo.uz/en/2026/04/17/uzbekistan-honors-sindarov-with-state-award-after-historic-chess-triumph/" className={srcLink} target="_blank" rel="noopener noreferrer">Daryo</a>, <a href="https://www.deccanherald.com/india/tamil-nadu/tamil-nadu-cm-felicitates-gukesh-announces-to-set-up-home-of-chess-academy-3321713" className={srcLink} target="_blank" rel="noopener noreferrer">Deccan Herald</a></li>
          <li>Olympiads: <a href="https://en.wikipedia.org/wiki/Open_event_at_the_46th_Chess_Olympiad" className={srcLink} target="_blank" rel="noopener noreferrer">Wikipedia</a> and <a href="https://www.chess.com/news/view/uzbekistan-china-win-2026-samarkand-chess-olympiad" className={srcLink} target="_blank" rel="noopener noreferrer">Chess.com</a></li>
          <li>Photos: FIDE (Michal Walusza, Y.E. Nisenbaum), editorial use</li>
        </ul>
      </section>
    </article>
  </div>
);

export default WorldChampionship2026Conclusion;
