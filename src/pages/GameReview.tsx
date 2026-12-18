/**
 * /game-review, "Free Chess Game Review" (#761, owner 2026-12-08).
 *
 * The landing page for game review searches ("chess game review free", "free chess game review"). The import box is
 * on this page, because a page that only sends people on is a doorway page to Google; the game then opens on
 * /game-review/game, the review board, with its report running (#761 D, owner 2026-12-08). Every word on the page was approved by the owner
 * on 2026-12-08 (issue #761); the plan `docs/Master Plan - Active/M2/GAME_REVIEW_PAGE_IMPLEMENTATION_PLAN.md`
 * keeps the approved text.
 *
 * In the board pages' look (owner): the castle behind the top (BoardBackdrop), glass cards, gold. It scrolls: it
 * carries text, so it is a Document, not a Workspace.
 *
 * The free plan, said plainly: the review is free and unlimited (#767), its move explanations too (owner, 2026-12-13:
 * "it is completely free"; the limit of 3 explanations a day is /explain's, not the review's).
 */
import { useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, CircleGauge, Crown, Puzzle, Lightbulb, MousePointerClick } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import RouteHeading from '@/components/RouteHeading';
import { BoardBackdrop } from '@/components/workspace/BoardBackdrop';
import { ExtensionVideo } from '@/features/game-review/ExtensionVideo';
import { ImportBox } from '@/features/game-review/ImportBox';
import { saveReviewGame } from '@/features/game-review/reviewGameStore';
import type { ImportedGame } from '@/features/game-review/useGameImport';
import { liveExtensionStores } from '@/features/game-review/extensionStores';
import { logGA4Event } from '@/services/analytics';

const FEATURES = [
  { icon: BarChart3, title: 'Every move graded', text: 'Stockfish checks every move and marks it best, good, an inaccuracy, a mistake or a blunder.' },
  { icon: CircleGauge, title: 'Accuracy for both players', text: 'One number for each player, and a graph of the whole game.' },
  { icon: Puzzle, title: 'Puzzles from your mistakes', text: 'The chances you missed become puzzles you can solve right away.' },
  { icon: Lightbulb, title: 'Explanations in plain English', text: 'Why each move was played, and what a mistake allowed.' },
  // #761 A7 (owner's idea, 2026-12-08). "If": the report names a champion only where one played the opening often.
  { icon: Crown, title: 'Games of the World Champions', text: 'If a World Champion played your opening, see his games in it.' },
];

const HOW_TO = [
  { title: 'From Chess.com', text: 'Open the game and copy its link from the address bar. Or press Share, open the PGN tab and copy it.' },
  { title: 'From Lichess', text: 'Open the game and copy its link from the address bar.' },
  { title: 'From anywhere else', text: 'Paste the PGN, or upload the .pgn file.' },
];

const QUESTIONS = [
  { q: 'Is it really free?', a: 'Yes. The game review is completely free and unlimited, with every move explained.' },
  { q: 'Do I need an account?', a: 'No. Paste a game and the review starts.' },
  { q: 'Which engine is it?', a: 'Stockfish 18, running in your browser.' },
];

export default function GameReview() {
  const navigate = useNavigate();
  /* #901: a game handed in by a link and refused by the review page: said in the box, which opens on Paste a game. */
  const location = useLocation();
  const handedError = (location.state as { handedError?: string } | null)?.handedError ?? null;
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
            <ImportBox onGame={openReview} initialError={handedError} />
          </section>

          <section aria-labelledby="game-review-what">
            <h2 id="game-review-what" className="game-review-h2">What you get</h2>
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

          <section aria-labelledby="game-review-how">
            <h2 id="game-review-how" className="game-review-h2">How to get your game</h2>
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
            </div>
          </section>

          <section aria-labelledby="game-review-questions">
            <h2 id="game-review-questions" className="game-review-h2">Questions</h2>
            <dl className="home-glass flex flex-col gap-4">
              {QUESTIONS.map(({ q, a }) => (
                <div key={q}>
                  <dt className="game-review-h3">{q}</dt>
                  <dd className="game-review-text">{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
