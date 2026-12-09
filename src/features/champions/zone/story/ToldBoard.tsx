import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Key } from '@lichess-org/chessground/types';
import { ChevronRight } from 'lucide-react';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { BoardControls } from '@/components/chess/BoardControls';
import { GameMoveList } from '@/components/chess/GameMoveList';
import { useBoardStepInput } from '@/components/chess/useBoardStepInput';
import { MasterPortrait } from '@/components/master/MasterPortrait';
import { useBoardTheme } from '@/hooks/useBoardTheme';
import { parseGame } from '@/lib/game/gameModel';
import { gameHref } from './StoryParts';
import type { ToldGame } from './types';

/*
  A FAMOUS GAME, TOLD (#654, analysis v2 section 6): stepping through, the Master says our note where one is written
  (our own analysis, checked with SF 15.1, never a book's notes reworded), and the key moments are one press away.
*/
export function ToldBoard({ told }: { told: ToldGame }) {
  const parsed = useMemo(() => parseGame(told.pgn), [told.pgn]);
  const model = parsed.ok ? parsed.game : null;
  const plies = model?.plies ?? [];
  const last = plies.length - 1;
  // `ply` is the viewer's index (-1 the start); a note is keyed by half-moves played (index + 1).
  const [ply, setPly] = useState(-1);
  const [orientation, setOrientation] = useState(told.orientation);
  const { currentTheme } = useBoardTheme();
  const stepTo = (to: number) => setPly(Math.max(-1, Math.min(last, to)));
  const attachWheel = useBoardStepInput({
    enabled: last >= 0,
    keys: false,
    onBack: () => setPly((p) => Math.max(-1, p - 1)),
    onForward: () => setPly((p) => Math.min(last, p + 1)),
  });
  const current = ply >= 0 ? plies[ply] : null;
  const fen = current?.fen ?? model?.startFen ?? '';
  const played = ply + 1;
  const sizers = useMemo(() => [...Object.values(told.notes), 'Step through the game. I stop at the moments that decided it.'], [told.notes]);
  const note = told.notes[played];
  const line = note
    ?? (played === 0 ? 'Step through the game. I stop at the moments that decided it.'
      : played > last ? `${told.result === '1-0' ? told.black : told.white} resigned.` : '');

  return (
    <div className="cz-told-grid">
      <div className="home-glass cz-told-boardcard">
        <div ref={attachWheel} className="document-board" role="group" aria-label={`Chess board, ${told.white} against ${told.black}`}>
          <ChessBoard
            fen={fen}
            orientation={orientation}
            lastMove={current ? (current.lastMove as Key[]) : undefined}
            check={current?.check ? (current.color === 'white' ? 'black' : 'white') : undefined}
            turnColor={fen.split(' ')[1] === 'b' ? 'black' : 'white'}
            themeId={currentTheme.id}
          />
        </div>
        <BoardControls
          className="mt-2"
          onStart={() => stepTo(-1)}
          onBack={() => stepTo(ply - 1)}
          onForward={() => stepTo(ply + 1)}
          onReset={() => stepTo(last)}
          onFlip={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
          historyDisabled={last < 0}
        />
      </div>
      <div className="home-glass cz-told-side">
        <div className="panel-master">
          <div className="panel-face">
            <span className="panel-who">The Master</span>
            <div className="cz-master-face"><MasterPortrait expression={note ? 'presenting' : 'pleased'} variant="head" facing="right" size={112} fluid /></div>
          </div>
          {/* One size for every note: all of them sit hidden in the same cell, so the bubble is as tall as the longest and
              nothing below it moves while stepping through the game. */}
          <div className="panel-bubble cz-told-bubble">
            <div className="cz-bubble-stack">
              {sizers.map((t) => <span key={t} className="cz-bubble-sizer" aria-hidden>{t}</span>)}
              <span aria-live="polite">{line || ' '}</span>
            </div>
          </div>
        </div>
        <div className="cz-told-moments" role="group" aria-label="Key moments">
          {told.moments.map((m) => (
            <button key={m.ply} type="button" className="cz-moment" aria-pressed={played === m.ply} onClick={() => stepTo(m.ply - 1)}>
              {m.name}
            </button>
          ))}
        </div>
        <GameMoveList
          moves={plies.map((p) => p.san)}
          startFen={model?.startFen}
          currentMoveIndex={ply}
          onMoveClick={stepTo}
          className="cz-told-moves"
          result={told.result as '1-0' | '0-1' | '1/2-1/2'}
        />
        <Link to={gameHref('fischer', told.game)} className="cz-card-foot">Open in the game viewer <ChevronRight className="h-4 w-4" aria-hidden /></Link>
      </div>
    </div>
  );
}
