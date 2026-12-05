/**
 * The Master's card in Learn (one-panel plan B2, the owner's mock): his face and his bubble, then the reasons for the
 * move. Today's "Why this move" card in the panel's words: the move numbered, "your move" or "opponent's move" (#729),
 * the position's name; a press on a reason marks it on the board, his voice reads them as today.
 *
 * His bubble is the board pages' `.panel-bubble` (cream in light, owner 2026-12-04), but not its fixed two lines: an
 * opening's introduction runs to 400 characters, so here the bubble is as tall as its text and scrolls inside the card
 * when it must (`.openings-bubble`). The card itself never grows: it takes what the panel leaves (the A1 split), and
 * the reasons scroll inside it.
 *
 * On the welcome this card holds the goals of the opening: in the one panel only once Opening principles is opened
 * (B5; D3 makes it a guide).
 */
import { WorkspaceList } from '@/components/workspace/Workspace';
import { PuzzleMaster } from '@/features/puzzles/components/PuzzleLiveCard';
import { MASTER_LIVE } from '@/design/designFlags';
import { ReasonList } from '../components/ReasonList';
import { WELCOME_GOALS, WELCOME_INTRO, type WelcomeGoal } from '../welcome';
import { NO_REASON, lineText, numbered } from '../model/trainerText';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';

/** His face and his bubble, the top of the Master's card in every state (B2, B5). */
export function MasterSays({ m, children }: { m: OpeningTrainerModel; children: React.ReactNode }) {
  const { masterExpression, voice, setFaceShown } = m;
  return (
    <div className="panel-master openings-master-row">
      {MASTER_LIVE && (
        <div className="panel-face">
          <span className="panel-who">The Master</span>
          <PuzzleMaster expression={masterExpression} voice={voice} onShown={setFaceShown} />
        </div>
      )}
      <div className="panel-bubble openings-bubble thin-scroll" data-testid="panel-bubble" data-workspace-list aria-live="polite">{children}</div>
    </div>
  );
}

export function LearnMasterCard({ m }: { m: OpeningTrainerModel }) {
  const { goals, view, walk, rep, last, rootPlies, positionName, activeReason, pickReason } = m;

  let bubble: React.ReactNode;
  let under: React.ReactNode = null;
  if (goals) {
    bubble = WELCOME_INTRO;
  } else if (!view) {
    bubble = walk.error ? 'This position could not be loaded.' : 'Loading the opening.';
  } else if (!last) {
    bubble = rep!.intro
      ? rep!.intro
      : rep!.rootSan.length
        ? `${rep!.name} starts after ${lineText(rep!.rootSan)}.`
        : `${rep!.name} starts from the first move.`;
    under = <p className="openings-master-note">Press Next to play the first move. Its reasons appear here.</p>;
  } else {
    bubble = (
      <>
        <span className="openings-move-head">
          <b>{numbered(rootPlies + walk.viewPly - 1, last.san)}</b>
          <span>{last.ours ? 'your move' : "opponent's move"}</span>
        </span>
        {positionName && <span className="openings-position-name">{positionName}</span>}
      </>
    );
  }

  const reasons = goals
    ? <ReasonList reasons={WELCOME_GOALS as WelcomeGoal[]} empty="" active={activeReason} onSelect={pickReason} />
    : view && last
      ? <ReasonList reasons={last.explanation ?? []} empty={NO_REASON} active={activeReason} onSelect={pickReason} />
      : null;

  return (
    <div className="openings-panel-master" data-trainer-master>
      <MasterSays m={m}>{bubble}</MasterSays>
      {under}
      {reasons && (
        <div className="openings-reasons" data-trainer-reason>
          <WorkspaceList label={goals ? 'The goals of the opening' : 'Reasons for the move'}>{reasons}</WorkspaceList>
        </div>
      )}
    </div>
  );
}
