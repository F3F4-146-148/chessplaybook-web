import { Link } from 'react-router-dom';
import type { Key } from '@lichess-org/chessground/types';
import { BookOpen, Check, ChevronRight, CornerUpLeft, Dumbbell, Eye, Flag, GraduationCap, Library, Lightbulb, ListTree, Minimize2, Pause, Play, RotateCcw, Route, Square } from 'lucide-react';
import { Workspace, WorkspaceList } from '@/components/workspace/Workspace';
import { slot, footSlot } from '@/components/workspace/slots';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { BoardControls } from '@/components/chess/BoardControls';
import { GameMoveList } from '@/components/chess/GameMoveList';
import { PuzzleAppearanceCard } from '@/features/puzzles/components/PuzzleAppearanceCard';
import { PuzzleAnalysisCard } from '@/features/puzzles/components/PuzzleAnalysisCard';
import { ReasonList } from '../components/ReasonList';
import { PuzzleMaster } from '@/features/puzzles/components/PuzzleLiveCard';
import { MASTER_LIVE } from '@/design/designFlags';
import { MoveMarker, MOVE_ROW_RULE } from '../components/MoveMarker';
import { buildPositionHref } from '@/lib/positionDeepLink';
import { REPERTOIRE_SUITS, WRITTEN_STARTERS, WELCOME_END, WELCOME_GOALS, WELCOME_INTRO, type WelcomeGoal } from '../welcome';

import { logGA4Event } from '@/services/analytics';
import { AskBuyer } from '@/features/premium/AskBuyer';
import SeoHead from '@/components/SeoHead';
import RouteHeading from '@/components/RouteHeading';
import { PageQuestions } from '@/components/PageQuestions';
import { useState } from 'react';
import { useOpeningTrainerModel, type OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { openingsLayoutArm } from '../lib/openingsLayoutArm';
import { OnePanelTrainerView } from '../panel/OnePanelTrainerView';
import { SCOPES, NO_REASON, gamesShare, scrollChosenIntoList, lineText, numbered } from '../model/trainerText';

/**
 * The opening trainer's learning mode (opening trainer plan D2-D3).
 *
 * Product description F1: the board and its controls in the centre, cards in a lane on each side.
 * - Right (activity) lane: the explanation of the last move first, because on a phone the lane's top card sits
 *   directly under the board and the explanation is what learning mode is for (F4); then the book moves of the
 *   position (F5) with Next: at our turn the repertoire's move, the other book moves listed as "also theory" (R1); at
 *   the opponent's turn every reply, each one playable.
 * - Left (context) lane, the narrow one: the repertoire, then the line played as a vertical list (F6; D5 makes it the
 *   line from its junction), and the appearance card at its foot as on every board page.
 *
 * Everything shown comes from `GET /api/openings/position`; nothing is computed here (owner, 2026-11-05).
 * At `/openings` (plan F2; dev-only at `/dev/openings` until then). `?repertoire=` picks a starter.
 */

function Muted({ children }: { children: string }) {
  return <p className="text-[0.92em] text-muted-foreground">{children}</p>;
}

export default function OpeningTrainer() {
  // One-panel plan A3: the arrangement is read once (`?layout=`, kept for the tab; else the switch).
  const [arm] = useState(openingsLayoutArm);
  // B5: the one panel shows the goals only when Opening principles is opened; today's view on its welcome. The one
  // panel also lets a finished training line be browsed (owner, 2026-12-04).
  const m = useOpeningTrainerModel({ goalsOnWelcome: arm !== 'c', browseTrainingLine: arm === 'c', levels: arm === 'c', guides: arm === 'c' });
  return arm === 'c' ? <OnePanelTrainerView m={m} /> : <LegacyTrainerView m={m} />;
}

/** Today's two-lane page (one-panel plan A2: its JSX unchanged, reading the shared model). */
function LegacyTrainerView({ m }: { m: OpeningTrainerModel }) {
  const {
    setParams,
    repertoireId,
    starters,
    walk,
    training,
    welcome,
    from,
    sess,
    mistakesHere,
    dueNow,
    refusedLimit,
    refusedResume,
    limitCountry,
    limitPlan,
    limitBuy,
    setLimitBuy,
    toPremium,
    refusedButton,
    reviewWhen,
    train,
    user,
    scopeProgress,
    fromLines,
    mistakeLabel,
    fromLabel,
    leaveFrom,
    scopeLabel,
    confirmReset,
    setConfirmReset,
    setMode,
    currentTheme,
    changeTheme,
    view,
    rep,
    setFlipped,
    orientation,
    focusMode,
    setFocusMode,
    setWorkspaceMode,
    sessionTall,
    canFocus,
    rootPlies,
    last,
    ours,
    chosen,
    alternative,
    alsoTheory,
    atLatest,
    atJunction,
    positionName,
    introDone,
    boardFen,
    next,
    learnMovable,
    learnDests,
    learnTurn,
    learnMove,
    learnFen,
    learnLast,
    tStatus,
    tAfter,
    tFen,
    tLast,
    canPlay,
    revealShapes,
    tRep,
    tOrientation,
    tLastExpl,
    tLastLabel,
    missedText,
    showingHints,
    tShowReasons,
    setFaceShown,
    masterExpression,
    voice,
    endDemo,
    activeReason,
    example,
    marks,
    brushes,
    pickReason,
    outside,
    gradeText,
    attachWheel,
  } = m;


  /** E2a: the switch between the two modes, at the top of the Repertoire card. */
  const modeSwitch = (
    <div className="mb-[0.3em] grid grid-cols-2 gap-[0.3em]" role="radiogroup" aria-label="Mode">
      {([['learn', 'Learn', GraduationCap], ['train', 'Train', Dumbbell]] as const).map(([m, label, Icon]) => {
        const on = (m === 'train') === training;
        return (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => { if (!on) setMode(m); }}
            className={`card-btn text-[0.92em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? 'card-btn-primary' : ''}`}
          >
            <Icon aria-hidden />
            {label}
          </button>
        );
      })}
    </div>
  );

  /* E2: training's two cards. The reasons of a move appear only once it is played (Q13, E0). */
  const trainingCards = [
    slot('opening-explanation', 'list', (
      <>
        <span className="card-label inline-flex items-center gap-[0.35em]">
          <BookOpen className="text-link" aria-hidden />
          {showingHints ? 'Your move' : 'Why this move'}
        </span>
        <div className="card-body">
          <div className="master-row">
          <div className="master-row-status flex flex-col gap-[calc(var(--card-air)*2)]">
          {tStatus.kind === 'loading' ? (
            <Muted>Loading the repertoire.</Muted>
          ) : tStatus.kind === 'error' ? (
            <Muted>The repertoire could not be loaded.</Muted>
          ) : (
            <>
              {/*
                E5 (owner, 2026-11-11): at the end of a line, whether it is trained, and if not which moves were not
                right first time; in the large card, as the hints are, because the Training card is too small on a phone.
              */}
              {tStatus.kind === 'line-end' && (train.lineResult === true || train.lineResult === false) && (
                <div className="flex flex-col gap-[0.35em] rounded-md border-l-[3px] border-primary bg-muted/60 px-[0.8em] py-[0.6em]" aria-live="polite">
                  {train.lineResult ? (
                    <>
                      <span className="inline-flex items-center gap-[0.4em] font-semibold text-link">
                        <Check aria-hidden />
                        Line trained
                      </span>
                      <p className="text-foreground">Every move was right first time.</p>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-[0.4em] font-semibold text-link">
                        <RotateCcw aria-hidden />
                        This line will come back
                      </span>
                      <p className="text-foreground">{missedText || 'Not every move was right first time.'}</p>
                    </>
                  )}
                </div>
              )}
              {tStatus.kind === 'idle' && (
                <p className="text-foreground">
                  {tRep?.rootSan.length ? `${tRep.name}, after ${lineText(tRep.rootSan)}. ` : `${tRep?.name ?? ''}. `}
                  Choose what to train in the Session card, then press {sess.resumable ? 'Resume or Start' : 'Start'}.
                </p>
              )}
              {/*
                #338: THE RECAP. After a session, the positions it got wrong and has not put right, each as the card says
                it, and one press to train them (a session, the free plan's one a day). In this card, idle after a session:
                the Session card has no room for it beside the choices (measured: it overlapped them at 300px).
              */}
              {tStatus.kind === 'idle' && !sess.resumable && sess.recap && sess.recap.length > 0 && (
                <div className="flex min-h-0 flex-col gap-[0.3em] rounded-md border-l-[3px] border-primary bg-muted/60 px-[0.6em] py-[0.4em]">
                  <span className="text-[0.86em] font-semibold text-foreground">
                    {sess.recap.length === 1 ? 'This position needs work' : `These ${sess.recap.length} positions need work`}
                  </span>
                  <WorkspaceList label="Positions that need work">
                    <ul className="flex flex-col gap-[0.1em] text-[0.86em]">
                      {sess.recap.map((m) => {
                        const l = mistakeLabel(m);
                        return (
                          <li key={m.key} className="flex items-baseline justify-between gap-[0.5em]">
                            <span className="font-medium text-foreground">{l.san}</span>
                            <span className="text-muted-foreground">{l.how}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </WorkspaceList>
                  <button type="button" onClick={sess.startMistakes} disabled={sess.busy} className="card-btn card-btn-primary w-full text-[0.92em] disabled:opacity-50">
                    <Play aria-hidden />
                    Train them now
                  </button>
                </div>
              )}
              {tStatus.kind === 'other-book' && (
                <p className="text-foreground">{tStatus.played.san} is theory, but not this repertoire's line. The repertoire plays {tStatus.chosen.san}.</p>
              )}
              {tStatus.kind === 'outside' && (
                <>
                  <p className="text-foreground">That move is not in the book.</p>
                  <p className={outside.grade ? 'text-foreground' : 'text-muted-foreground'} aria-live="polite">{gradeText}</p>
                </>
              )}
              {tStatus.kind === 'revealed' && (
                <>
                  <p className="text-foreground">The repertoire plays {tStatus.chosen.san}.</p>
                  <Muted>Play it on the board.</Muted>
                </>
              )}
              {tStatus.kind === 'your-move' && !train.last && (
                <p className="text-foreground">
                  {tRep?.rootSan.length ? `${tRep.name}, after ${lineText(tRep.rootSan)}. ` : `${tRep?.name ?? ''}. `}
                  Play the repertoire's move.
                </p>
              )}
              {/*
                E4: the hints for the move to find, least pointing first; quiet, nothing on the board moves. Owner,
                2026-11-10: the first look was not visible enough beside the opponent's reasons, so once a hint is
                shown the card holds the hints alone, with an accent edge and a larger type.
              */}
              {showingHints && (
                <div className="flex flex-col gap-[0.5em] rounded-md border-l-[3px] border-primary bg-muted/60 px-[0.8em] py-[0.6em]" aria-live="polite">
                  <span className="inline-flex items-center gap-[0.4em] font-semibold text-link">
                    <Lightbulb aria-hidden />
                    {train.hints.length > 1 ? 'Hints' : 'Hint'}
                  </span>
                  <ul className="flex flex-col gap-[0.5em]">
                    {train.hints.map((h, i) => (
                      <li key={i} className="text-[1.08em] font-medium leading-snug text-foreground">{h}</li>
                    ))}
                  </ul>
                </div>
              )}
              {tShowReasons && train.last && (
                <p className="flex items-baseline gap-[0.5em]">
                  <span className="font-semibold text-foreground">{tLastLabel}</span>
                  <span className="text-[0.86em] text-muted-foreground">
                    {train.last.ours ? (tStatus.kind === 'right' || tStatus.kind === 'their-move' ? 'Right, your move' : 'Your move') : 'Their move'}
                  </span>
                </p>
              )}
            </>
          )}
          </div>
          {MASTER_LIVE && <PuzzleMaster expression={masterExpression} voice={voice} onShown={setFaceShown} />}
          </div>
          {tShowReasons && (
            <div className="flex min-h-0 flex-1 flex-col">
              <WorkspaceList label="Reasons for the move">
                <ReasonList reasons={(tLastExpl?.r ?? []).map((r) => ({ key: r.k, text: r.t }))} empty={NO_REASON} active={activeReason} onSelect={pickReason} />
              </WorkspaceList>
            </div>
          )}
        </div>
      </>
    ), 2, true),
    slot('opening-moves', 'openingMoves', (
      <>
        <span className="card-label inline-flex items-center gap-[0.35em]">
          <ListTree aria-hidden />
          Training
        </span>
        <div className="card-body">
          {tStatus.kind === 'idle' && <Muted>No session is running.</Muted>}
          {tStatus.kind === 'your-move' && <Muted>Your turn. Move a piece on the board.</Muted>}
          {tStatus.kind === 'their-move' && <Muted>Their reply comes next.</Muted>}
          {tStatus.kind === 'right' && (
            <Muted>{tStatus.move.flag === 2 ? 'Right, the playable alternative. Their reply comes next.' : 'Right. Their reply comes next.'}</Muted>
          )}
          {tStatus.kind === 'line-end' && (
            /*
              E5 (owner, 2026-11-11): the end of a line is said first, with why it ended ("I'm guessing the line is ending
              but it is not obvious"); then whether it is trained, and if not, which moves were not right first time.
            */
            <div className="flex flex-col gap-[0.4em]" aria-live="polite">
              <p className="text-foreground">
                <Flag className="mr-[0.35em] inline text-link" aria-hidden />
                <span className="font-semibold">End of the line.</span>{' '}
                <span className="text-muted-foreground">
                  {train.here?.endReason === 'repetition'
                    ? 'The position repeats one from earlier in the line.'
                    : train.here?.endReason === 'scope' ? 'The main line ends here; the sidelines go further.' : 'The book ends here.'}
                </span>
              </p>
            </div>
          )}
          <div className="mt-auto flex flex-col gap-[0.4em]">
            {tStatus.kind === 'your-move' && (
              <div className="grid grid-cols-2 gap-[0.4em]">
                <button type="button" onClick={train.hint} disabled={!train.moreHints} className="card-btn w-full disabled:opacity-50">
                  <Lightbulb aria-hidden />
                  {train.hints.length ? 'Another hint' : 'Hint'}
                </button>
                <button type="button" onClick={train.reveal} className="card-btn w-full">
                  <Eye aria-hidden />
                  Reveal
                </button>
              </div>
            )}
            {tStatus.kind === 'other-book' && (
              <>
                <button type="button" onClick={train.playChosen} className="card-btn card-btn-primary w-full">Continue with {tStatus.chosen.san}</button>
                <button type="button" onClick={train.tryAgain} className="card-btn w-full"><RotateCcw aria-hidden />Try again</button>
              </>
            )}
            {tStatus.kind === 'outside' && (
              <>
                <button type="button" onClick={train.tryAgain} className="card-btn card-btn-primary w-full"><RotateCcw aria-hidden />Try again</button>
                <button type="button" onClick={train.reveal} className="card-btn w-full"><Eye aria-hidden />Reveal the move</button>
                {/* F7: analyse the move, or play on from it against the engine (E3b), each in a new tab; the trainer
                    waits here. One row, so the card keeps its rows. */}
                {tAfter && (
                  <div className="grid grid-cols-2 gap-[0.4em]">
                    <a
                      href={buildPositionHref('/analysis', tAfter.fen, tOrientation, 'opening')}
                      target="chessplaybook-analysis"
                      className="card-row justify-center text-[0.86em] text-link hover:underline"
                    >
                      Analyse it
                    </a>
                    <a
                      href={buildPositionHref('/play', tAfter.fen, tOrientation, 'opening')}
                      target="chessplaybook-play"
                      className="card-row justify-center text-[0.86em] text-link hover:underline"
                    >
                      Play on
                    </a>
                  </div>
                )}
              </>
            )}
            {tStatus.kind === 'revealed' && (
              <button type="button" onClick={train.playChosen} className="card-btn card-btn-primary w-full">Play {tStatus.chosen.san}</button>
            )}
            {tStatus.kind === 'line-end' && (
              <button type="button" onClick={train.nextLine} className="card-btn card-btn-primary w-full">Next line<ChevronRight aria-hidden /></button>
            )}
          </div>
        </div>
      </>
    )),
  ];

  return (
    <>
      <SeoHead routeKey="openings" />
      <div className="sr-only"><RouteHeading routeKey="openings" hideBody /></div>
      {focusMode && (
        <button
          type="button"
          onClick={() => setFocusMode(false)}
          className="surface-card fixed right-4 top-4 z-50 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Minimize2 className="h-4 w-4" aria-hidden />
          Leave focus mode
          <kbd className="rounded border border-border px-1 text-[10px] text-muted-foreground">Esc</kbd>
        </button>
      )}
      <Workspace
        focus={focusMode}
        below={<PageQuestions routeKey="openings" />}
        onModeChange={setWorkspaceMode}
        board={
          <div ref={attachWheel} data-skeleton-card="board" className="w-full" role="group" aria-label="Opening trainer board" onPointerDownCapture={endDemo}>
            {training ? (
              <ChessBoard
                fen={tFen}
                orientation={tOrientation}
                lastMove={tLast}
                /* Never view-only: ChessBoard reads draggability when it mounts, and this board mounts while the
                   repertoire loads. Off our turn it simply has no legal moves to offer. */
                viewOnly={false}
                dests={canPlay ? train.board!.dests : new Map()}
                turnColor={train.board?.turnColor}
                movableColor={canPlay ? train.board!.turnColor : undefined}
                onMove={canPlay ? train.playerMove : undefined}
                shapes={[...revealShapes, ...marks.shapes]}
                brushes={brushes}
                squareClasses={marks.squares}
                className="reason-marks-board"
                themeId={currentTheme.id}
              />
            ) : (
              <ChessBoard
                fen={example?.fen ?? learnFen}
                orientation={orientation}
                lastMove={example ? example.lastMove as Key[] | undefined : learnLast}
                viewOnly={false}
                dests={learnDests}
                turnColor={learnTurn}
                movableColor={learnMovable ? learnTurn : undefined}
                onMove={learnMovable ? learnMove : undefined}
                shapes={marks.shapes}
                brushes={brushes}
                squareClasses={marks.squares}
                className="reason-marks-board"
                themeId={currentTheme.id}
              />
            )}
          </div>
        }
        toolbar={
          <BoardControls
            onStart={walk.toStart}
            onBack={walk.back}
            onForward={next}
            onReset={walk.toEnd}
            onFlip={() => setFlipped((f) => !f)}
            historyDisabled={!view || training || welcome}
          />
        }
        activity={training ? {
          title: 'Training',
          cards: trainingCards,
          // The engine would show the move to find: it waits for the end of the line (E2).
          foot: footSlot('analysis', (
            <PuzzleAnalysisCard enabled={tStatus.kind === 'line-end'} fen={tFen} orientation={tOrientation} surface="opening_trainer" />
          )),
        } : {
          title: 'Learning',
          cards: [
            slot('opening-explanation', 'list', (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  <BookOpen className="text-link" aria-hidden />
                  {welcome ? 'The goals of the opening' : 'Why this move'}
                </span>
                <div className="card-body">
                  <div className="master-row">
                    <div className="master-row-status flex flex-col gap-[calc(var(--card-air)*2)]">
                      {welcome ? (
                        <p className="text-foreground">{WELCOME_INTRO}</p>
                      ) : !view ? (
                        <Muted>{walk.error ? 'This position could not be loaded.' : 'Loading the repertoire.'}</Muted>
                      ) : !last ? (
                        <>
                          <p className="text-foreground">
                            {rep!.intro
                              ? rep!.intro
                              : rep!.rootSan.length
                                ? `${rep!.name} starts after ${lineText(rep!.rootSan)}.`
                                : `${rep!.name} starts from the first move.`}
                          </p>
                          <Muted>Press Next to play the first move. Its reasons appear here.</Muted>
                        </>
                      ) : (
                        <>
                          <p className="flex items-baseline gap-[0.5em]">
                            <span className="font-semibold text-foreground">{numbered(rootPlies + walk.viewPly - 1, last.san)}</span>
                            <span className="text-[0.86em] text-muted-foreground">{last.ours ? 'Your move' : 'Their move'}</span>
                          </p>
                          {positionName && <p className="text-[0.86em] leading-snug text-muted-foreground">{positionName}</p>}
                        </>
                      )}
                    </div>
                    {MASTER_LIVE && <PuzzleMaster expression={masterExpression} voice={voice} onShown={setFaceShown} />}
                  </div>
                  {welcome && (
                    /* #337: the goals, in the reasons' own list (marker, divider, press to draw), then the invitation */
                    <div className="flex min-h-0 flex-1 flex-col gap-[calc(var(--card-air)*2)]">
                      <WorkspaceList label="The goals of the opening">
                        <ReasonList reasons={WELCOME_GOALS as WelcomeGoal[]} empty="" active={activeReason} onSelect={pickReason} />
                      </WorkspaceList>
                    </div>
                  )}
                  {!welcome && view && last && (
                    <div className="flex min-h-0 flex-1 flex-col">
                      <WorkspaceList label="Reasons for the move">
                        <ReasonList reasons={last.explanation ?? []} empty={NO_REASON} active={activeReason} onSelect={pickReason} />
                      </WorkspaceList>
                    </div>
                  )}
                </div>
              </>
            ), 2, true),
            slot('opening-moves', 'openingMoves', (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  <ListTree aria-hidden />
                  {welcome ? 'Your first move' : ours ? 'Your move here' : 'Opponent replies'}
                  {!welcome && view?.position.junction && !walk.lineEnds && (
                    <span className="ml-[0.4em] rounded-full bg-muted px-[0.6em] text-[0.8em] normal-case tracking-normal text-foreground">Junction</span>
                  )}
                </span>
                <div className="card-body">
                  {welcome ? (
                    /* the welcome's closing line (#337), where the player's next step is */
                    <p className="text-foreground">{WELCOME_END}</p>
                  ) : walk.error && !view ? (
                    <button type="button" onClick={walk.retry} className="card-btn w-full text-[0.92em]">Try again</button>
                  ) : !view ? null : walk.lineEnds ? (
                    <div className="flex flex-col gap-[0.4em]">
                      <p className="text-foreground">
                        {walk.repetition
                          ? 'This position came up earlier in the line. The moves repeat, so the line ends here.'
                          : walk.coveredBefore
                          ? 'You have covered this position already, through another move order.'
                          : 'The book ends here. This line is done.'}
                      </p>
                      {walk.complete && (
                        <Muted>You have played through the whole repertoire.</Muted>
                      )}
                    </div>
                  ) : (
                    <div className="flex min-h-0 flex-1 flex-col">
                      <WorkspaceList label="Book moves">
                        {ours ? (
                          <div className="flex flex-col gap-[0.3em]">
                            {chosen && (
                              /* Owner, 2026-11-12: the move is played by clicking it here too, as the replies are. */
                              <button
                                type="button"
                                onClick={() => {
                                  introDone();
                                  if (!atLatest && walk.line[walk.viewPly] === chosen.move) walk.goTo(walk.viewPly + 1);
                                  else walk.play(chosen.move);
                                }}
                                aria-label={`Play ${chosen.san}`}
                                className={`card-row group w-full justify-between rounded px-[0.3em] py-[0.4em] text-left hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${MOVE_ROW_RULE}`}
                              >
                                <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                                  <MoveMarker role="chosen" />
                                  <span className="font-semibold text-foreground">{chosen.san}</span>
                                </span>
                                <span className="inline-flex items-center gap-[0.3em]">
                                  <span className="tabular-nums">{gamesShare(chosen, ' of games')}</span>
                                  <ChevronRight className="opacity-40 group-hover:opacity-100" aria-hidden />
                                </span>
                              </button>
                            )}
                            {alternative && (
                              /* #179: where the chosen line repeats a position, a playable move that avoids it. */
                              <>
                                <span className={`move-group-label px-[0.3em] pt-[0.5em] text-[0.86em] text-muted-foreground ${MOVE_ROW_RULE}`}>Also playable: avoids a repetition later in the line</span>
                                <button
                                  type="button"
                                  onClick={() => walk.play(alternative.move)}
                                  aria-label={`Play ${alternative.san}`}
                                  className={`card-row group w-full justify-between rounded px-[0.3em] py-[0.4em] text-left hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${MOVE_ROW_RULE}`}
                                >
                                  <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                                    <MoveMarker role="alternative" />
                                    <span className={walk.isMoveDone(alternative) ? 'text-muted-foreground line-through' : 'font-medium text-foreground'}>{alternative.san}</span>
                                    {walk.isMoveDone(alternative) && <Check className="text-success" aria-label="done" />}
                                  </span>
                                  <span className="inline-flex items-center gap-[0.3em]">
                                    <span className="tabular-nums">{gamesShare(alternative)}</span>
                                    <ChevronRight className="opacity-40 group-hover:opacity-100" aria-hidden />
                                  </span>
                                </button>
                              </>
                            )}
                            {alsoTheory.length > 0 && (
                              <>
                                <span className={`move-group-label px-[0.3em] pt-[0.5em] text-[0.86em] text-muted-foreground ${MOVE_ROW_RULE}`}>Also theory, not in this repertoire</span>
                                {alsoTheory.map((m) => (
                                  <span key={m.move} className={`card-row justify-between px-[0.3em] py-[0.35em] text-[0.92em] text-muted-foreground ${MOVE_ROW_RULE}`}>
                                    <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                                      <MoveMarker role="other" />
                                      <span>{m.san}</span>
                                    </span>
                                    <span className="tabular-nums">{gamesShare(m)}</span>
                                  </span>
                                ))}
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-col">
                            {/* D9 (owner: "jump to another reply"): every row plays its reply; say so where it matters. */}
                            {view.position.junction && (
                              <span className="move-group-label mb-[0.2em] px-[0.3em] text-[0.86em] text-muted-foreground">Choose a reply, or press Next.</span>
                            )}
                            {walk.order.map((m) => {
                              const isDone = walk.isMoveDone(m);
                              // The reply already next in the line steps forward into it rather than replaying it.
                              const isNextInLine = !atLatest && walk.line[walk.viewPly] === m.move;
                              return (
                                <button
                                  key={m.move}
                                  type="button"
                                  onClick={() => (isNextInLine ? walk.goTo(walk.viewPly + 1) : walk.play(m.move))}
                                  aria-label={`Play ${m.san}`}
                                  className={`card-row group w-full justify-between rounded px-[0.3em] py-[0.4em] text-left hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${MOVE_ROW_RULE}`}
                                >
                                  <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                                    <MoveMarker role={m.main === false ? 'sideline' : 'main'} />
                                    <span className={isDone ? 'text-muted-foreground line-through' : 'font-medium text-foreground'}>{m.san}</span>
                                    {isDone && <Check className="text-success" aria-label="done" />}
                                    {m.main === false && <span className="text-[0.8em] text-muted-foreground">sideline</span>}
                                  </span>
                                  <span className="inline-flex items-center gap-[0.3em]">
                                    <span className="tabular-nums">{gamesShare(m)}</span>
                                    <ChevronRight className="opacity-40 group-hover:opacity-100" aria-hidden />
                                  </span>
                                </button>
                              );
                            })}
                            {walk.uncovered.length > 0 && (
                              <>
                                <span className={`move-group-label px-[0.3em] pt-[0.5em] text-[0.86em] text-muted-foreground ${MOVE_ROW_RULE}`}>Also theory, rarely played, not in this repertoire</span>
                                {walk.uncovered.map((m) => (
                                  <span key={m.move} className={`card-row justify-between px-[0.3em] py-[0.35em] text-[0.92em] text-muted-foreground ${MOVE_ROW_RULE}`}>
                                    <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                                      <MoveMarker role="other" />
                                      <span>{m.san}</span>
                                    </span>
                                    <span className="tabular-nums">{gamesShare(m)}</span>
                                  </span>
                                ))}
                              </>
                            )}
                          </div>
                        )}
                      </WorkspaceList>
                    </div>
                  )}
                  {welcome ? null : walk.lineEnds && !walk.complete ? (
                    /* Q15: at the end of a line the board stays; this goes back to the junction with work left. */
                    <button
                      type="button"
                      onClick={walk.backToJunction}
                      className="card-btn card-btn-primary mt-auto w-full"
                    >
                      <CornerUpLeft aria-hidden />
                      {walk.backTarget ? 'Back to the junction' : 'Back to the start'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={next}
                      disabled={!walk.canNext}
                      className="card-btn card-btn-primary mt-auto w-full disabled:opacity-50"
                    >
                      Next
                      <ChevronRight aria-hidden />
                    </button>
                  )}
                </div>
              </>
            )),
          ],
          /*
            D8 (owner, D7): the engine's line for the position on the board, as /puzzles shows it, and Full analysis
            in a new tab. The one calculation in the browser the product allows (F7), and the answer at the end of a
            line where the book stops (#174).
          */
          foot: footSlot('analysis', (
            <PuzzleAnalysisCard enabled={!!view} fen={boardFen} orientation={orientation} surface="opening_trainer" />
          )),
        }}
        context={{
          title: 'Repertoire',
          cards: [
            slot('opening-repertoire', 'text', (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  <Library aria-hidden />
                  Repertoire
                </span>
                <div className="card-body">
                  {modeSwitch}
                  {/* B1a: until the server's list arrives, the openings as written (WRITTEN_STARTERS), never "Loading." */}
                  {(
                    /*
                      D6: the starters to choose from; the one being learned is marked. The list scrolls inside the card
                      (owner, 2026-11-11): at 800x600 and on phones the third row fell 22-37px below the card's edge,
                      and more repertoires are coming. The chosen one is scrolled into view, within the list only.
                    */
                    <div className="flex min-h-0 flex-1 flex-col">
                    <WorkspaceList label="Repertoires">
                    <div className="flex flex-col gap-[0.15em]" role="radiogroup" aria-label="Choose a repertoire">
                      {/*
                        THE OPENING PRINCIPLES, FIRST IN THE LIST (owner, 2026-11-26: "an item in the opening list at the
                        very top and visible"). The welcome (#337): a first visit opens on it, and from any opening it is
                        one press away. Choosing it while training goes back to learning (the welcome is learning only).
                      */}
                      <button
                        type="button"
                        role="radio"
                        aria-checked={welcome}
                        ref={welcome ? scrollChosenIntoList : undefined}
                        onClick={() => {
                          if (welcome) return;
                          logGA4Event({ name: 'opening_principles_opened', params: { from_repertoire: repertoireId ?? '' } });
                          setParams((prev) => { const n = new URLSearchParams(prev); n.set('welcome', '1'); n.delete('repertoire'); n.delete('from'); n.delete('mode'); return n; });
                        }}
                        /* pinned to the top of the list: an opening chosen low in it scrolls the list, never this item away. Its
                           shadow is a band in the card's colour, then a 1px line in the border's: the rows scrolling under it
                           stop short of it, behind a divider (owner, 2026-11-26: a half-hidden "Colle System" touched it). */
                        className={`sticky top-0 z-[1] shadow-[0_0.25em_0_hsl(var(--card)),0_calc(0.25em+1px)_0_hsl(var(--border))] flex w-full flex-col rounded px-[0.5em] py-[0.3em] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${welcome ? 'bg-primary' : 'bg-card hover:bg-muted'}`}
                      >
                        {/* one line (owner, 2026-11-26, option 1): the list's room is for the openings, tens of them to come */}
                        <span className={welcome ? 'font-medium text-primary-foreground' : 'text-foreground'}>Opening principles</span>
                      </button>
                      {welcome && <span className="mt-[0.2em] px-[0.5em] text-[0.86em] font-semibold text-foreground">Choose an opening</span>}
                      {(starters ?? WRITTEN_STARTERS).map((s) => {
                        // nothing is chosen on the welcome (#337)
                        const on = !welcome && s.id === repertoireId;
                        const suits = REPERTOIRE_SUITS[s.id];
                        return (
                          <button
                            key={s.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            ref={on ? scrollChosenIntoList : undefined}
                            /* The mode is kept: choosing a repertoire while training goes on training (owner, 2026-11-10). */
                            onClick={() => {
                              if (on) return;
                              logGA4Event({ name: 'opening_repertoire_chosen', params: { repertoire: s.id, from_welcome: welcome } });
                              setParams((prev) => { const n = new URLSearchParams(prev); n.set('repertoire', s.id); n.delete('from'); n.delete('welcome'); return n; });
                            }}
                            /* Selected as the active mode button is (owner: "needs to be clearly selected"). */
                            /* Each text sets its own colour: `.card-row` colours the row muted, and that beat a colour on the
                               button, so the chosen name printed muted on gold (owner, 2026-11-10). */
                            className={`flex w-full flex-col rounded px-[0.5em] py-[0.3em] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? 'bg-primary' : 'hover:bg-muted'}`}
                          >
                            {/* The name wraps rather than ending in "..." (G1, 2026-11-23: "Caro-Kann Def..." beside "Black"
                                at 1920x947); the side stays on the first line. */}
                            <span className="card-row w-full items-start justify-between gap-[0.5em]" style={{ whiteSpace: 'normal' }}>
                              <span className={on ? 'font-medium text-primary-foreground' : 'text-foreground'}>{s.name}</span>
                              <span className={`shrink-0 text-[0.86em] leading-[1.6] ${on ? 'text-primary-foreground' : 'text-muted-foreground'}`}>{s.side === 'white' ? 'White' : 'Black'}</span>
                            </span>
                            {/* who it suits (#337), the one line under its name */}
                            {suits && <span className={`text-[0.8em] leading-snug ${on ? 'text-primary-foreground' : 'text-muted-foreground'}`}>{suits}</span>}
                          </button>
                        );
                      })}
                    </div>
                    </WorkspaceList>
                    </div>
                  )}
                </div>
              </>
              /* #337 (owner, 2026-11-18, and again 2026-11-19): the Repertoire card has 2 shares to the line's 1 in
                 BOTH modes (room for more openings; the Current line card used ~130 of its 400px at 1536x746). The
                 Session card fits in 1 because its choices and its move list scroll inside it (#339); the openings
                 list scrolls inside its card. Stacked (a phone) in training is the one exception, 1 to 2: there a
                 guest's sign-in note, Start and Reset after a session need 31px more than a third of the lane. */
            ), sessionTall ? 1 : 2),
            slot('opening-line', 'text', (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  <Route aria-hidden />
                  {training ? 'Session' : 'Current line'}
                </span>
                <div className="card-body">
                  {training ? (
                    /*
                      E5 (Q16, owner 2026-11-11): the session. Before Start: what to train (E7), the progress per scope,
                      Start or Resume, and Reset. During it: the progress, the line played as text (stepping back would be
                      an undo, which training has none of), Pause (keeps the line) and Stop.
                    */
                    !train.data || !sess.state ? (
                      sess.loadError
                        ? <button type="button" onClick={sess.retry} className="card-btn w-full text-[0.92em]">Try again</button>
                        : <Muted>Loading.</Muted>
                    ) : sess.session ? (
                      <>
                        {fromLabel(train.fromLine) && (
                          <p className="truncate text-[0.92em] text-foreground">From {fromLabel(train.fromLine)}</p>
                        )}
                        {sess.session.focus === 'review' ? (
                          /* #339: a session of the positions due for review, until none is left */
                          <p className="text-[0.92em] text-muted-foreground">
                            {dueNow.length
                              ? `Review: ${dueNow.length} ${dueNow.length === 1 ? 'position' : 'positions'} left`
                              : "Today's review is done."}
                          </p>
                        ) : sess.session.focus === 'mistakes' ? (
                          /* #338: a session of only the mistakes, until none is left */
                          <p className="text-[0.92em] text-muted-foreground">
                            {mistakesHere.length
                              ? `My mistakes: ${mistakesHere.length} ${mistakesHere.length === 1 ? 'position' : 'positions'} left`
                              : 'All your mistakes are put right.'}
                          </p>
                        ) : scopeProgress && (
                          <p className="text-[0.92em] text-muted-foreground">
                            {scopeLabel(sess.session.scope)}: {scopeProgress[sess.session.scope].trained} of {scopeProgress[sess.session.scope].total} trained
                          </p>
                        )}
                        {train.line.length === 0 ? (
                          <Muted>The moves you play appear here.</Muted>
                        ) : (
                          <div className="flex min-h-0 flex-1 flex-col">
                            <WorkspaceList label="Current line">
                              <GameMoveList
                                moves={train.line.map((m) => m.san)}
                                startFen={train.data.positions[train.data.repertoire.rootKey]?.f}
                                currentMoveIndex={train.line.length - 1}
                                scrolls={false}
                                className="text-[0.92em]"
                              />
                            </WorkspaceList>
                          </div>
                        )}
                        {sess.saveError && <p className="text-[0.86em] text-destructive">{sess.saveError}</p>}
                        <div className="mt-auto grid grid-cols-2 gap-[0.4em]">
                          <button type="button" onClick={() => sess.pause(train.ucis)} disabled={sess.busy} className="card-btn w-full disabled:opacity-50">
                            <Pause aria-hidden />
                            Pause
                          </button>
                          <button type="button" onClick={sess.stop} disabled={sess.busy} className="card-btn w-full disabled:opacity-50">
                            <Square aria-hidden />
                            Stop
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {fromLabel(from) && (
                          <div className="flex items-baseline justify-between gap-[0.5em]">
                            <span className="min-w-0 truncate text-[0.92em] text-foreground">From {fromLabel(from)}</span>
                            <button type="button" onClick={leaveFrom} className="shrink-0 text-[0.86em] text-link hover:underline">Whole repertoire</button>
                          </div>
                        )}
                        <span className="text-[0.86em] text-muted-foreground">Lines trained</span>
                        {/* the choices scroll inside the card when it is short (a phone, with the sign-in note): #339 */}
                        <WorkspaceList>
                        <div className="flex flex-col gap-[0.15em]" role="radiogroup" aria-label="What to train">
                          {SCOPES.map(({ id, label }) => {
                            const on = !sess.focus && id === sess.scope;
                            const pr = scopeProgress?.[id];
                            return (
                              <button
                                key={id}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => sess.setScope(id)}
                                className={`card-row w-full justify-between rounded px-[0.5em] py-[0.2em] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? 'bg-primary' : 'hover:bg-muted'}`}
                              >
                                <span className={on ? 'font-medium text-primary-foreground' : 'text-foreground'}>{label}</span>
                                {pr && (
                                  <span className={`text-[0.86em] tabular-nums ${on ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                                    {pr.trained} of {pr.total}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                          {/* #338 (owner, 2026-11-19): train only the positions not yet right first time */}
                          {mistakesHere.length > 0 && (
                            <button
                              type="button"
                              role="radio"
                              aria-checked={sess.focus === 'mistakes'}
                              onClick={sess.chooseMistakes}
                              className={`card-row w-full justify-between rounded px-[0.5em] py-[0.2em] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${sess.focus === 'mistakes' ? 'bg-primary' : 'hover:bg-muted'}`}
                            >
                              <span className={sess.focus === 'mistakes' ? 'font-medium text-primary-foreground' : 'text-foreground'}>My mistakes</span>
                              <span className={`text-[0.86em] tabular-nums ${sess.focus === 'mistakes' ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                                {mistakesHere.length} {mistakesHere.length === 1 ? 'position' : 'positions'}
                              </span>
                            </button>
                          )}
                          {/*
                            #339 (owner, 2026-11-19): spaced review. Each position comes back after 1, 3, 7, 16, 35 and
                            75 days when right first time, after a day when not; chosen when some are due, else it says
                            when the next one is.
                          */}
                          {(dueNow.length > 0 || sess.nextReviewAt) && (
                            <button
                              type="button"
                              role="radio"
                              aria-checked={sess.focus === 'review'}
                              disabled={dueNow.length === 0}
                              onClick={sess.chooseReview}
                              className={`card-row w-full justify-between rounded px-[0.5em] py-[0.2em] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${sess.focus === 'review' ? 'bg-primary' : dueNow.length ? 'hover:bg-muted' : ''}`}
                            >
                              <span className={sess.focus === 'review' ? 'font-medium text-primary-foreground' : dueNow.length ? 'text-foreground' : 'text-muted-foreground'}>
                                {dueNow.length ? 'Due for review' : 'Review'}
                              </span>
                              <span className={`text-[0.86em] tabular-nums ${sess.focus === 'review' ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                                {dueNow.length
                                  ? `${dueNow.length} ${dueNow.length === 1 ? 'position' : 'positions'}`
                                  : `next ${reviewWhen(sess.nextReviewAt!)}`}
                              </span>
                            </button>
                          )}
                        </div>
                        </WorkspaceList>
                        {sess.resumable && (
                          <Muted>{`You paused in ${scopeLabel(sess.resumable.scope)}, ${sess.resumable.currentLine.length} moves into a line.`}</Muted>
                        )}
                        {!sess.focus && fromLines && fromLines[sess.scope] === 0 && !sess.resumable && (
                          <Muted>{`No ${sess.scope === 'both' ? 'lines' : scopeLabel(sess.scope).toLowerCase()} go through this position.${sess.scope === 'both' ? '' : ' Choose another set of lines.'}`}</Muted>
                        )}
                        {/* Soft accounts: offered when progress has just been saved, never blocking. */}
                        {sess.justEnded && !user && (
                          <p className="text-[0.86em] text-foreground">
                            Your progress lives on this device.{' '}
                            <Link to={`/login#returnTo=${encodeURIComponent(`/openings#mode=train&repertoire=${repertoireId}`)}`} className="text-link hover:underline">Sign in</Link>
                            {' '}and it follows you.
                          </p>
                        )}
                        {sess.loadError && (
                          <p className="text-[0.86em] text-destructive">
                            Your saved progress could not be loaded. You can still train.{' '}
                            <button type="button" onClick={sess.retry} className="text-link hover:underline">Try again</button>
                          </p>
                        )}
                        {sess.saveError && <p className="text-[0.86em] text-destructive">{sess.saveError}</p>}
                        {refusedLimit && limitPlan && (
                          <AskBuyer key={limitPlan.key} plan={limitPlan} country={limitCountry ?? null} place="opening_button"
                            onChange={setLimitBuy} onFailed={toPremium} />
                        )}
                        <div className="mt-auto flex flex-col gap-[0.4em]">
                          {sess.resumable && refusedLimit ? (
                            /*
                              #472 (owner, 2026-11-25): after a refusal the refused "Start new" leaves the row (a half-width
                              label wrapped at most window sizes) and Resume, still free, takes it whole. A Resume refused
                              too (a session paused on an earlier day) becomes the Buy button (owner, 2026-12-03).
                            */
                            <button
                              type="button"
                              onClick={refusedResume ? (limitBuy?.onBuy ?? toPremium) : sess.resume}
                              disabled={sess.busy}
                              data-limit-buy={refusedResume ? '' : undefined}
                              className="card-btn card-btn-primary w-full disabled:opacity-50"
                            >
                              {refusedResume ? refusedButton : <><Play aria-hidden />Resume</>}
                            </button>
                          ) : sess.resumable ? (
                            <div className="grid grid-cols-2 gap-[0.4em]">
                              <button type="button" onClick={sess.resume} disabled={sess.busy} className="card-btn card-btn-primary w-full disabled:opacity-50">
                                <Play aria-hidden />
                                Resume
                              </button>
                              <button type="button" onClick={sess.start} disabled={sess.busy} className="card-btn w-full disabled:opacity-50">
                                Start new
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={refusedLimit ? (limitBuy?.onBuy ?? toPremium) : sess.start}
                              data-limit-buy={refusedLimit ? '' : undefined}
                              disabled={sess.busy || (!refusedLimit && (sess.focus === 'mistakes' ? mistakesHere.length === 0 : sess.focus === 'review' ? dueNow.length === 0 : !!(fromLines ? fromLines[sess.scope] === 0 : scopeProgress && scopeProgress[sess.scope].total === 0)))}
                              className="card-btn card-btn-primary w-full disabled:opacity-50"
                            >
                              {refusedLimit ? refusedButton : <><Play aria-hidden />Start</>}
                            </button>
                          )}
                          {confirmReset ? (
                            <div className="flex items-center justify-between gap-[0.4em] text-[0.86em]">
                              <span className="text-foreground">{from.length ? 'Reset the progress from this position?' : "Reset this repertoire's progress?"}</span>
                              <span className="inline-flex gap-[0.6em]">
                                <button type="button" onClick={() => { setConfirmReset(false); sess.reset(); }} className="text-link hover:underline">Reset</button>
                                <button type="button" onClick={() => setConfirmReset(false)} className="text-muted-foreground hover:text-foreground">Keep</button>
                              </span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmReset(true)}
                              disabled={sess.busy || sess.state.linesPlayed === 0}
                              className="card-row justify-center text-[0.86em] text-link hover:underline disabled:pointer-events-none disabled:text-muted-foreground"
                            >
                              Reset progress
                            </button>
                          )}
                        </div>
                      </>
                    )
                  ) : walk.line.length === 0 ? (
                    <Muted>The moves you play through appear here.</Muted>
                  ) : (
                    <div className="flex min-h-0 flex-1 flex-col">
                      {/*
                        F6: the line from its junction, not the whole game. D9 (owner: "go to a junction above"): the
                        junctions on the line, each one a jump; the one the list starts from is marked. Going there keeps
                        the line, so forward still works, and choosing another reply there starts a new one. The junction the board is at
                        or last passed is marked.
                      */}
                      <nav aria-label="Junctions on this line" className="mb-[0.3em] flex flex-wrap items-center gap-x-[0.35em] gap-y-[0.15em] text-[0.86em]">
                        <span className="text-muted-foreground">Junctions:</span>
                        {[0, ...walk.junctionPlies.filter((p) => p > 0)].map((p) => {
                          const on = p === atJunction;
                          const label = p === 0 ? 'Start' : numbered(rootPlies + p - 1, walk.sans[p - 1]);
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => walk.goTo(p)}
                              aria-current={on ? 'step' : undefined}
                              className={`rounded px-[0.3em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? 'bg-muted font-semibold text-foreground' : 'text-link hover:underline'}`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </nav>
                      <WorkspaceList label="Current line">
                        <GameMoveList
                          moves={walk.lineFrom.sans}
                          startFen={walk.lineFrom.fen ?? undefined}
                          currentMoveIndex={walk.viewPly - walk.lineFrom.ply - 1}
                          onMoveClick={(i) => walk.goTo(walk.lineFrom.ply + i + 1)}
                          scrolls={false}
                          className="text-[0.92em]"
                        />
                      </WorkspaceList>
                    </div>
                  )}
                  {/* E7 (owner, 2026-11-11): train only the lines through the position on the board. */}
                  {!training && walk.viewPly > 0 && (
                    <button
                      type="button"
                      onClick={() => setParams((prev) => {
                        const n = new URLSearchParams(prev);
                        n.set('mode', 'train');
                        n.set('from', walk.line.slice(0, walk.viewPly).join(','));
                        return n;
                      })}
                      className="card-btn mt-auto w-full"
                    >
                      <Dumbbell aria-hidden />
                      Train from here
                    </button>
                  )}
                </div>
              </>
              /* #337: 1 share, 2 only in training on a phone (the Repertoire card's comment above says why) */
            ), sessionTall ? 2 : 1),
          ],
          foot: footSlot('theme-focus', (
            <PuzzleAppearanceCard
              currentThemeId={currentTheme.id}
              onThemeChange={changeTheme}
              analyticsSurface="opening_trainer"
              focusMode={focusMode}
              onToggleFocusMode={canFocus ? () => setFocusMode((value) => !value) : undefined}
            />
          )),
        }}
      />
    </>
  );
}
