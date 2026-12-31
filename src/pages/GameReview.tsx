/**
 * /game-review, "Free Unlimited Chess Game Review" (#761, owner 2026-12-08).
 *
 * The landing page for game review searches ("chess game review free", "free chess game review"). The import box is
 * on this page, because a page that only sends people on is a doorway page to Google; the game then opens on
 * /game-review/game, the review board, with its report running (#761 D, owner 2026-12-08). Every word on the page was approved by the owner
 * on 2026-12-08, the first line, the example and the questions on 2026-12-29 and 30 (TOOL_PAGES_TEXT_DRAFT.md; docs/Features Development/GAME_REVIEW_PAGE_TEXT_DRAFT.md) (issue #761); the plan `docs/Master Plan - Active/M2/GAME_REVIEW_PAGE_IMPLEMENTATION_PLAN.md`
 * keeps the approved text.
 *
 * In the board pages' look (owner): the castle behind the top (BoardBackdrop), glass cards, gold. It scrolls: it
 * carries text, so it is a Document, not a Workspace.
 *
 * The free plan, said plainly: the review is free and unlimited (#767), its move explanations too (owner, 2026-12-13:
 * "it is completely free"; the limit of 3 explanations a day is /explain's, not the review's).
 */
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, CircleGauge, Crown, Puzzle, Lightbulb, MousePointerClick } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import RouteHeading from '@/components/RouteHeading';
import { BoardBackdrop } from '@/components/workspace/BoardBackdrop';
import { ExplanationExample } from '@/features/game-review/ExplanationExample';
import { ExtensionVideo } from '@/features/game-review/ExtensionVideo';
import { ImportBox } from '@/features/game-review/ImportBox';
import type { Player } from '@/features/game-review/playerSite';
import { saveReviewGame } from '@/features/game-review/reviewGameStore';
import type { ImportedGame } from '@/features/game-review/useGameImport';
import { liveExtensionStores } from '@/features/game-review/extensionStores';
import { logGA4Event } from '@/services/analytics';

const FEATURES = [
  { icon: BarChart3, title: 'Every move graded', text: 'Stockfish checks every move and marks it best, good, an inaccuracy, a mistake or a blunder.' },
  { icon: CircleGauge, title: 'Accuracy for both players', text: 'One number for each player, and a graph of the whole game.' },
  { icon: Puzzle, title: 'Puzzles from your mistakes', text: 'The chances you missed become puzzles you can solve right away.' },
  { icon: Lightbulb, title: 'Explanations in plain English', text: 'Most moves get several reasons, not one sentence. Press a reason and the board shows it.' },
  // #761 A7 (owner's idea, 2026-12-08). "If": the report names a champion only where one played the opening often.
  { icon: Crown, title: 'Games of the World Champions', text: 'If a World Champion played your opening, see his games in it.' },
];

const HOW_TO = [
  { title: 'With a username', text: 'Under Recent games, choose Chess.com or Lichess, type your username and pick a game.' },
  { title: 'From Chess.com', text: 'Open the game and copy its link from the address bar. Or press Share, open the PGN tab and copy it.' },
  { title: 'From Lichess', text: 'Open the game and copy its link from the address bar.' },
  { title: 'From anywhere else', text: 'Paste the PGN, or upload the .pgn file.' },
];

const QUESTIONS = [
  { q: 'Is there a daily limit?', a: 'No. Review as many games as you like, for free.' },
  { q: 'Do I need an account?', a: 'No. Pick a game and the review starts.' },
  { q: 'How can I review my Chess.com games for free?', a: 'Choose Chess.com above, type your username and pick one of your latest games. For an older game, choose Paste a game and paste its link or PGN.' },
  { q: 'How can I review my Lichess games?', a: 'Choose Lichess above, type your username and pick one of your latest games.' },
  // Chess.com's plans: support.chess.com article 8562418, its table read by the owner 2026-12-29. Read it again when this page changes.
  { q: 'Is there a free alternative to Chess.com Game Review?', a: 'Yes. Chess Playbook reviews your Chess.com games for free, with no daily limit and no account.' },
  { q: 'Does Chess.com Game Review have a daily limit?', a: 'A free account has a daily limit. Unlimited reviews need a Platinum or Diamond membership (December 2026). On Chess Playbook every review is free, with no daily limit.' },
  { q: "How is Chess Playbook's game review different from Lichess analysis?", a: 'Lichess analysis is free too. It marks your mistakes and shows the better move. Chess Playbook also tells you why.' },
  // Several: 3.8 reasons a move on 115 moves of two games, 83% with two or more (2026-12-30).
  // Counted 2026-12-29: 832 of the 833 moves of 14 games got an explanation, endgames included.
  { q: 'Does the review explain the moves in plain English?', a: 'Yes, move by move, usually with several reasons: what the move attacks, what it defends, which squares it opens. For a mistake, you see what it allowed and why another move is better.' },
  { q: 'Can I get puzzles made from my own games?', a: 'Yes. Chances you missed become puzzles, and you can solve them right after the review.' },
  { q: "Can I review another player's games?", a: 'Yes. Type any Chess.com or Lichess username.' },
  { q: 'Why is my latest game missing?', a: 'Only finished games of standard chess are listed, and a new one can take a while to appear. You can paste its PGN instead.' },
  { q: 'Which engine does the review use?', a: 'Stockfish 18, running in your browser.' },
];

export default function GameReview() {
  const navigate = useNavigate();
  /* #901: a game handed in by a link and refused by the review page: said in the box, which opens on Paste a game. */
  const location = useLocation();
  const handedError = (location.state as { handedError?: string } | null)?.handedError ?? null;
  /* #1319: a player asked for on the home page. After the first render, so a reload of the built page still matches it. */
  const [player, setPlayer] = useState<Player | null>(null);
  useEffect(() => { setPlayer((location.state as { player?: Player } | null)?.player ?? null); }, [location.state]);
  /* #901: the extension's stores, each shown once it is approved (extensionStores.ts). None live: nothing shown. */
  const stores = liveExtensionStores(location.search);
  /* The game is kept for the review page (a reload keeps it) and opened there; Back returns here. */
  const openReview = (game: ImportedGame) => {
    saveReviewGame(game);
    navigate('/game-review/game', { state: { game } });
  };

  return (
    <>
      <SeoHead routeKey="game-review" />
      <BoardBackdrop />
      <div className="game-review px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16">
        <div className="max-w-3xl mx-auto flex flex-col gap-8">
          <RouteHeading routeKey="game-review" className="game-review-heading" />

          <section className="home-glass game-review-import" aria-label="Your game">
            {/* #901: the extension, on a computer only (a phone cannot install one). At the card's top: below it, the
                list "Show games" opens pushed it out of sight (owner, 2026-12-18). The how-to below says more. */}
            {stores.length > 0 && (
              <div className="game-review-extension-line" data-extension-line>
                <h2 className="game-review-h3"><MousePointerClick className="h-5 w-5 shrink-0" aria-hidden />Review a game in one press: free browser extension</h2>
                <div className="game-review-stores">
                  {stores.map((s) => (
                    <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="game-review-store"
                      onClick={() => logGA4Event({ name: 'extension_store_clicked', params: { to: s.id, source: 'top' } })}>
                      Add to {s.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
            <ImportBox key={player ? `${player.site}:${player.username}` : ''} onGame={openReview} initialError={handedError} initialPlayer={player} />
          </section>

          <section aria-labelledby="game-review-what">
            <h2 id="game-review-what" className="game-review-h2">What the game review shows you</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, text }, i) => (
                <div key={title} className={`home-glass${i === FEATURES.length - 1 && FEATURES.length % 2 ? ' sm:col-span-2' : ''}`}>
                  <h3 className="game-review-h3"><Icon className="h-5 w-5 shrink-0" aria-hidden />{title}</h3>
                  <p className="game-review-text">{text}</p>
                </div>
              ))}
            </div>
            {/* The review board as it is (#761 A6): Tal's game, the report in its new look, taken from the real page. */}
            <picture>
              <source type="image/webp" srcSet="/assets/game-review-v1/review.webp" />
              <img
                src="/assets/game-review-v1/review.jpg"
                alt="A game review: the board, both players' accuracy, the game rating, a graph of the game, the World Champions whose games to study, and the moves by quality"
                width={1400} height={984} loading="lazy" decoding="async"
                className="game-review-picture"
              />
            </picture>
          </section>

          <section aria-labelledby="game-review-example">
            <h2 id="game-review-example" className="game-review-h2">What an explanation looks like</h2>
            <ExplanationExample />
          </section>

          <section aria-labelledby="game-review-how">
            <h2 id="game-review-how" className="game-review-h2">How to review a Chess.com or Lichess game</h2>
            <div className="home-glass flex flex-col gap-4">
              {stores.length > 0 && (
                <div data-extension-stores>
                  <h3 className="game-review-h3">With our browser extension</h3>
                  <p className="game-review-text">On a computer, open your game on Chess.com or Lichess and press the extension&apos;s button. The review opens here.</p>
                  <div className="game-review-stores">
                    {stores.map((s) => (
                      <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="game-review-store"
                        onClick={() => logGA4Event({ name: 'extension_store_clicked', params: { to: s.id, source: 'how_to' } })}>
                        Add to {s.label}
                      </a>
                    ))}
                  </div>
                  <ExtensionVideo />
                </div>
              )}
              {HOW_TO.map(({ title, text }) => (
                <div key={title}>
                  <h3 className="game-review-h3">{title}</h3>
                  <p className="game-review-text">{text}</p>
                </div>
              ))}
              {/* #1307: the first guide. */}
              <p className="game-review-text">
                <Link to="/guides/review-chess-com-games-free" className="page-questions-link">How to review more than one Chess.com game a day for free</Link>, with an example from a real game.
              </p>
              <p className="game-review-text">
                <Link to="/guides/what-is-a-good-accuracy-in-chess" className="page-questions-link">What is a good accuracy in chess?</Link> A table by rating, from 10,072 games.
              </p>
              <p className="game-review-text">
                <Link to="/guides/blunder-mistake-inaccuracy" className="page-questions-link">Blunder, mistake, inaccuracy: what is the difference?</Link> The exact limits, with four real examples.
              </p>
            </div>
          </section>

          <section aria-labelledby="game-review-questions">
            <h2 id="game-review-questions" className="game-review-h2">Questions</h2>
            <div className="home-glass flex flex-col gap-4">
              {QUESTIONS.map(({ q, a }) => (
                <div key={q}>
                  <h3 className="game-review-h3">{q}</h3>
                  <p className="game-review-text">{a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
