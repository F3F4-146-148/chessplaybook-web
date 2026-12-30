/**
 * The opening trainer on one panel (opening trainer one-panel plan): the board and one panel beside it, as /puzzles
 * and /play. Reads the same model as today's two-lane view, so the two never drift. Shown with `?layout=c` while
 * `OPENINGS_ONE_PANEL_LIVE` is off.
 *
 * A4, the frame: the home page's picture behind the page, the board's bar as /play's (the moves, Flip, Focus,
 * Settings with the board theme), and ONE card kept in focus mode holding the panel's four parts in a fixed order:
 * the head, the Master's card, the second card (Moves or the session), the action row. Phases B-D fill them. On a
 * phone the action row is pinned to the foot of the screen (A1, owner 2026-12-04).
 */
import { useEffect, useState } from 'react';
import { Workspace } from '@/components/workspace/Workspace';
import { slot, footSlot } from '@/components/workspace/slots';
import { BoardControls } from '@/components/chess/BoardControls';
import { BoardBackdrop } from '@/components/workspace/BoardBackdrop';
import { BoardThemePicker } from '@/components/chess/BoardThemePicker';
import { OnePanelOverlay, PanelBarButtons } from '@/features/puzzles/components/OnePanelCards';
import { PuzzleAnalysisCard } from '@/features/puzzles/components/PuzzleAnalysisCard';
import SeoHead from '@/components/SeoHead';
import RouteHeading from '@/components/RouteHeading';
import { PageQuestions } from '@/components/PageQuestions';
import { logGA4Event } from '@/services/analytics';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { TrainerBoard } from './TrainerBoard';
import { PinnedActions } from './PinnedActions';
import { TrainerHead } from './TrainerHead';
import { LearnMasterCard } from './LearnMasterCard';
import { LearnMovesCard } from './LearnMovesCard';
import { LearnActions } from './LearnActions';
import { FirstVisit } from './FirstVisit';
import { TrainIdleActions, TrainIdleMaster, TrainSummary, nextSession, type TrainChoice } from './TrainIdle';
import { TrainChange } from './TrainChange';
import { TrainLineActions, TrainLineMaster, TrainProgress } from './TrainLine';
import { GuideActions, GuideBody, GuideHead } from './GuideView';
import { REPERTOIRE_SUITS, WRITTEN_STARTERS } from '../welcome';

export function OnePanelTrainerView({ m }: { m: OpeningTrainerModel }) {
  const {
    focusMode, setFocusMode, setWorkspaceMode, canFocus, walk, next, setFlipped, view, training, welcome,
    currentTheme, changeTheme, tStatus, tFen, tOrientation, boardFen, orientation, workspaceMode,
    starters, repertoireId, chooseRepertoire, setMode, noneChosen, sess, from, tBrowse, guide, openGuide,
  } = m;
  // A phone pins the action row to the screen's foot (A1); until the Workspace reports its mode, it stays in the panel.
  const stacked = workspaceMode?.mode === 'stacked';
  /*
    C2-C3: what Start trains is the trainer's pick unless the player chose in Change; the choice holds for this opening
    (and this starting position) until either changes, and is not stored. Change opens over the Master's card.
  */
  const choiceKey = `${repertoireId}|${from.join(',')}`;
  const [choice, setChoice] = useState<{ key: string; c: TrainChoice | null } | null>(null);
  const chosen = choice?.key === choiceKey ? choice.c : null;
  const [changeAt, setChangeAt] = useState<string | null>(null);
  const changeOpen = changeAt === choiceKey && training && !sess.session;
  const upcoming = training ? nextSession(m, chosen) : null;
  // The action row: Learn's (B4), Train's before Start (C2), in Change (C3) or in a line (C5).
  const actions = guide ? <GuideActions m={m} />
    : welcome ? null
    : !training ? <LearnActions m={m} />
    : sess.session ? <TrainLineActions m={m} />
    : changeOpen ? (
      <div className="openings-actions" data-trainer-actions>
        <button type="button" onClick={() => setChangeAt(null)} className="card-btn card-btn-primary w-full">Done</button>
      </div>
    )
    : <TrainIdleActions m={m} next={upcoming} />;
  // B1: until the server's list arrives, the openings as written, so the built page names them (prerender B1a).
  const listed = starters ?? WRITTEN_STARTERS;
  // The head never names another state than the page's (CardListbox's rule): an opening open by its address but not in
  // the server's list (a local book without it, say) is still named, from the written list.
  const missing = !welcome && !listed.some((o) => o.id === repertoireId) ? WRITTEN_STARTERS.filter((o) => o.id === repertoireId) : [];
  const openingOptions = [...listed, ...missing].map((o) => ({ id: o.id, name: o.name, side: o.side, line: REPERTOIRE_SUITS[o.id] }));
  const [settingsOpen, setSettingsOpen] = useState(false);
  // B5: Train with no opening chosen has nothing to train, so it shows the first visit (Learn's welcome).
  useEffect(() => { if (training && noneChosen) setMode('learn'); }, [training, noneChosen]); // eslint-disable-line react-hooks/exhaustive-deps

  const overlay = settingsOpen ? {
    label: 'Settings',
    content: (
      <OnePanelOverlay title="Settings" onClose={() => setSettingsOpen(false)}>
        <div className="card-body" style={{ gap: 0 }}>
          <div data-testid="settings-board-theme">
            <div className="mb-[0.6em] text-foreground">Board theme</div>
            <BoardThemePicker
              large
              currentThemeId={currentTheme.id}
              onSelect={(id: string) => {
                logGA4Event({ name: 'board_theme_changed', params: { theme_id: id, surface: 'opening_trainer' } });
                changeTheme(id);
              }}
            />
          </div>
        </div>
      </OnePanelOverlay>
    ),
  } : null;

  const panel = (
    <div className="card-body openings-panel" data-openings-one-panel>
      {guide ? <GuideHead m={m} /> : (
        <TrainerHead
          options={openingOptions}
          value={welcome ? null : repertoireId}
          onHome={m.showAllOpenings}
          mode={training ? 'train' : 'learn'}
          onMode={(x) => setMode(x, 'tab')}
          onGuides={() => openGuide('list')}
          stacked={stacked}
        />
      )}
      {guide ? (
        <GuideBody m={m} />
      ) : welcome ? (
        <FirstVisit m={m} options={openingOptions} />
      ) : (
        <>
          {!training ? (
            <>
              <LearnMasterCard m={m} />
              <LearnMovesCard m={m} />
            </>
          ) : sess.session ? (
            <>
              <TrainLineMaster m={m} />
              <TrainProgress m={m} />
            </>
          ) : changeOpen ? (
            <TrainChange m={m} chosen={chosen} onChoose={(c) => setChoice({ key: choiceKey, c })} />
          ) : (
            <>
              <TrainIdleMaster m={m} next={upcoming} />
              <TrainSummary m={m} next={upcoming} onChange={() => setChangeAt(choiceKey)} />
            </>
          )}
        </>
      )}
      {!stacked && actions && <div className="openings-panel-actions">{actions}</div>}
    </div>
  );

  return (
    <>
      <SeoHead routeKey="openings" />
      <div className="sr-only"><RouteHeading routeKey="openings" hideBody /></div>
      <BoardBackdrop quiet={focusMode} />
      <Workspace
        below={<PageQuestions routeKey="openings" />}
        focus={focusMode}
        onModeChange={setWorkspaceMode}
        lanes="one"
        board={<TrainerBoard m={m} />}
        toolbar={
          <BoardControls
            /* Train: a finished line can be browsed (owner, 2026-12-04), never one in progress. */
            onStart={tBrowse ? () => tBrowse.goTo(0) : walk.toStart}
            onBack={tBrowse ? () => tBrowse.goTo(tBrowse.ply - 1) : walk.back}
            onForward={tBrowse ? () => tBrowse.goTo(tBrowse.ply + 1) : next}
            onReset={tBrowse ? () => tBrowse.goTo(tBrowse.last) : walk.toEnd}
            onFlip={() => setFlipped((f) => !f)}
            historyDisabled={!!guide || (training ? !tBrowse : !view || welcome)}
            extra={
              <PanelBarButtons
                onFocus={canFocus ? () => {
                  logGA4Event({ name: 'focus_mode_toggled', params: { enabled: !focusMode, surface: 'opening_trainer' } });
                  setFocusMode(!focusMode);
                } : undefined}
                focused={focusMode}
                onSettings={() => setSettingsOpen((o) => !o)}
              />
            }
          />
        }
        activity={{
          title: training ? 'Training' : 'Learning',
          cards: [slot('opening-panel', 'openingsPanel', panel, 1, true)],
          // The engine would show the move to find in training: it waits for the end of the line (E2), as today.
          foot: footSlot('analysis', training ? (
            <PuzzleAnalysisCard enabled={guide !== 'principles' && tStatus.kind === 'line-end'} fen={tFen} orientation={tOrientation} surface="opening_trainer" />
          ) : (
            <PuzzleAnalysisCard enabled={!!view} fen={guide === 'principles' ? m.learnFen : boardFen} orientation={orientation} surface="opening_trainer" />
          )),
          overlay,
        }}
      />
      {stacked && actions && <PinnedActions>{actions}</PinnedActions>}
    </>
  );
}
