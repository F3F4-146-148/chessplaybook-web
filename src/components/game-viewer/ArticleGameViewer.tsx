import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import type { Key } from '@lichess-org/chessground/types';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { BoardControls } from '@/components/chess/BoardControls';
import { GameMoveList } from '@/components/chess/GameMoveList';
import { useBoardStepInput } from '@/components/chess/useBoardStepInput';
import { useBoardTheme } from '@/hooks/useBoardTheme';
import { parseGame } from '@/lib/game/gameModel';

export interface ArticleGame {
  id: string;
  /** The selector's label: "Caruana 1-0 Nakamura". */
  label: string;
  /** The selector's group: "Open", "Women". */
  section: string;
  pgn: string;
}

/**
 * "Replay the Games" in an article (layout redesign E7, 2026-10-12): a game selector,
 * one board and its moves, sized by the article's column. Shared by the Candidates
 * recaps and the World Championship recaps.
 *
 * FOR STEPPING THROUGH, NOT ANALYSING (owner, 2026-11-30): the engine card left. It
 * started Stockfish (5.5 MB) on every visit, 76% of a recap's weight on a phone, for
 * the few readers who use it. "Analyse this game" opens the game on /analysis, which
 * has the engine and the game report, with a Go to link back to the article.
 *
 * A DOCUMENT, NOT A WORKSPACE (plan §4, E7): the article scrolls as a page. From `lg`
 * the moves and the link sit beside the board, in the column the engine card had, so
 * the board keeps its size; below `lg` they follow the board.
 *
 * THE WHEEL STEPS OVER THE BOARD, AS THE LICHESS VIEWER DID, BUT THE ARROW KEYS DO NOT
 * LISTEN ON THE PAGE: on an article they scroll the reading. They step once focus is in
 * the move list.
 */
/**
 * `title`: the section heading (a single-game recap says "Replay the whole game"); one game shows no picker.
 * `backLabel`: what /analysis's Go to calls this page ("Game 5 recap").
 */
export function ArticleGameViewer({ games, title = 'Replay the Games', backLabel }: { games: ArticleGame[]; title?: string; backLabel: string }) {
  const [selectedId, setSelectedId] = useState(games[0].id);
  const selected = games.find(g => g.id === selectedId) ?? games[0];
  const sections = [...new Set(games.map(g => g.section))];

  return (
    <section className="mb-16">
      <h2 className="text-2xl font-playfair font-bold text-foreground mb-4 border-b border-primary/30 pb-2">
        {title}
      </h2>

      {games.length > 1 && <div className="mb-4">
        <p className="text-sm text-muted-foreground mb-3">Select a game to replay:</p>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0 sm:flex-wrap">
          {sections.map(section => (
            <div key={section} className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-link uppercase tracking-wider px-1">{section}</span>
              <div className="flex flex-wrap gap-1.5">
                {games.filter(g => g.section === section).map(game => (
                  <button
                    key={game.id}
                    type="button"
                    aria-pressed={selected.id === game.id}
                    onClick={() => setSelectedId(game.id)}
                    className={`text-xs sm:text-sm px-3 py-1.5 rounded-md border transition-colors ${
                      selected.id === game.id
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                    }`}
                  >
                    {game.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>}

      {/* Keyed by the game, so another game opens at its starting position. */}
      <ArticleBoard key={selected.id} pgn={selected.pgn} backLabel={backLabel} />
    </section>
  );
}

function ArticleBoard({ pgn, backLabel }: { pgn: string; backLabel: string }) {
  const parsed = useMemo(() => parseGame(pgn), [pgn]);
  const model = parsed.ok ? parsed.game : null;
  const plies = model?.plies ?? [];
  const last = plies.length - 1;
  const [ply, setPly] = useState(-1);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const { currentTheme } = useBoardTheme();
  const { pathname } = useLocation();

  const current = ply >= 0 ? plies[ply] : null;
  const fen = current?.fen ?? model?.startFen ?? '';
  const stepTo = (to: number) => setPly(Math.max(-1, Math.min(last, to)));
  const attachWheel = useBoardStepInput({
    enabled: last >= 0,
    keys: false,
    onBack: () => setPly(p => Math.max(-1, p - 1)),
    onForward: () => setPly(p => Math.min(last, p + 1)),
  });

  const headers = model?.headers;
  const player = (side: 'white' | 'black') => {
    const name = side === 'white' ? headers?.white : headers?.black;
    const elo = side === 'white' ? headers?.whiteElo : headers?.blackElo;
    return (
      <div className="flex items-baseline gap-2 px-1 py-1.5 text-sm">
        <span className="font-medium text-foreground truncate">{name || (side === 'white' ? 'White' : 'Black')}</span>
        {elo ? <span className="text-muted-foreground tabular-nums">({elo})</span> : null}
      </div>
    );
  };
  const top = orientation === 'white' ? 'black' : 'white';
  const bottom = orientation === 'white' ? 'white' : 'black';

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-start">
      <div className="surface-card rounded-lg p-2 sm:p-3 w-full min-w-0 lg:flex-1">
        {player(top)}
        <div ref={attachWheel} className="document-board" role="group" aria-label={`Chess board, ${headers?.white ?? 'White'} against ${headers?.black ?? 'Black'}`}>
          <ChessBoard
            fen={fen}
            orientation={orientation}
            lastMove={current ? (current.lastMove as Key[]) : undefined}
            check={current?.check ? (current.color === 'white' ? 'black' : 'white') : undefined}
            turnColor={fen.split(' ')[1] === 'b' ? 'black' : 'white'}
            themeId={currentTheme.id}
          />
        </div>
        {player(bottom)}
        {/* Tighter under the board on a phone (owner, 2026-08-05); 8px once the
            moves sit beside the board, which here is `lg`. */}
        <BoardControls
          className="mt-1 lg:mt-2"
          onStart={() => stepTo(-1)}
          onBack={() => stepTo(ply - 1)}
          onForward={() => stepTo(ply + 1)}
          onReset={() => stepTo(last)}
          onFlip={() => setOrientation(o => (o === 'white' ? 'black' : 'white'))}
          historyDisabled={last < 0}
        />
      </div>
      {/* An unbounded list in a fixed box: the list scrolls, the page does not move (contract §9.1). Under the board
          before `lg`. From `lg` beside it, exactly as tall as the board's card: the outer box stretches to the row
          and the card is laid over it, so a long game's moves never make the row taller (they did: 1,265px). */}
      <div className="w-full lg:w-72 flex-shrink-0 lg:self-stretch lg:relative">
        <div className="surface-card rounded-lg p-2 sm:p-3 flex flex-col gap-2 lg:absolute lg:inset-0">
          <GameMoveList
            moves={plies.map(p => p.san)}
            startFen={model?.startFen}
            currentMoveIndex={ply}
            onMoveClick={stepTo}
            className="h-40 lg:h-auto lg:flex-1 lg:min-h-0 rounded-md border border-border/60 p-1"
          />
          {model && (
            <Link
              to="/analysis"
              state={{ pgn, back: { label: backLabel, to: pathname } }}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground hover:border-primary/50 hover:text-link transition-colors"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              Analyse this game
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
