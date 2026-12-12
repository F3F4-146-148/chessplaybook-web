import { startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { viewLink } from '@/app/viewState';
import { useAddressParams } from '@/app/useViewState';
import type { Key } from '@lichess-org/chessground/types';
import { Crown } from 'lucide-react';
import { type WorkspaceMode } from '@/components/workspace/Workspace';
import { useBoardStepInput } from '@/components/chess/useBoardStepInput';
import { useChrome } from '@/app/SiteShell';
import { useBoardTheme } from '@/hooks/useBoardTheme';
import { useLearningWalk } from '../hooks/useLearningWalk';
import { useTrainingWalk } from '../hooks/useTrainingWalk';
import { useTrainingSession } from '../hooks/useTrainingSession';
import { linesInScope, linesFrom, makeTrainedCheck, progress, type ScopeProgress } from '../training/trainingLines';
import { averageScore, ourPositions, positionWeights, weightedScore } from '../training/score';
import { BEFORE_START_NOTE, FIRST_VISIT_SAID, HOW_SAID, WELCOME_BACK, beforeStart } from '../panel/panelLines';
import { useAuth } from '@/features/auth/AuthContext';
import { useOutsideGrade } from '../hooks/useOutsideGrade';
import { OPENINGS_VOICE_KEY, useMasterVoice } from '@/features/master/useMasterVoice';
import { MASTER_LIVE } from '@/design/designFlags';
import { useReasonVoice } from '../reasonVoice';
import { boardMarks, NO_MARKS, reasonBrushes } from '../reasonBoardMarks';
import { applyMove, positionFromFen, uciToSan } from '@/components/chess/chessLogic';
import { fetchRepertoires, type RepertoireListing, type TrainingScope } from '../services/openingsApi';
import { WELCOME_GOALS, readLastRepertoire, welcomeTexts, writeLastRepertoire } from '../welcome';
import { goalExampleMs } from '../welcomeExamples';
import { useWelcomeExample } from '../useWelcomeExample';

/** What the Master says on the welcome (#337), one stable list. */
const WELCOME_TEXTS = welcomeTexts();
import { logGA4Event } from '@/services/analytics';
import { limitApplies } from '@/services/freePlanLimit';
import { type AskBuy } from '@/features/premium/AskBuyer';
import { plansForCountry } from '@/features/premium/premiumPlans';
import { useVisitorCountry } from '@/features/premium/useVisitorCountry';
import { SCOPES, NO_PATHS, lineText, numbered } from './trainerText';

/** The scores before the state loads (a stable object, so the averages are not worked out again). */
const NO_SCORES: Record<string, number> = {};
const NO_SHAPES: Array<{ orig: Key; dest?: Key; brush: string }> = [];

/**
 * One-panel plan C9 (owner, 2026-12-05): how deep the lines go, chosen by the player.
 * Move 6 for a first visit; remembered per opening in this browser.
 */
export const LEVELS: ReadonlyArray<{ id: number | null; label: string }> = [
  { id: 6, label: 'To move 6' },
  { id: 10, label: 'To move 10' },
  { id: null, label: 'Whole lines' },
];
const LEVEL_KEY = (rep: string) => `cp_openings_level:${rep}`;
function readLevel(rep: string): number | null {
  try {
    const v = localStorage.getItem(LEVEL_KEY(rep));
    if (v === 'full') return null;
    const n = Number(v);
    return LEVELS.some((l) => l.id === n) ? n : 6;
  } catch { return 6; }
}

/**
 * Everything the opening trainer page computes, moved verbatim out of `pages/OpeningTrainer.tsx` (one-panel plan
 * A2) so that today's view and the one-panel view read one model. Changing what this returns changes both views.
 */
/**
 * `goalsOnWelcome` (one-panel plan B5): today's view shows the goals of the opening on the welcome, read aloud with
 * their examples on the board. The one-panel view shows three steps there instead and the goals only when Opening
 * principles is opened (`setPrinciplesOpen`), so his voice and the board never follow goals the screen does not show.
 * `browseTrainingLine`: the one panel lets the training line played be browsed; today's view keeps its board still.
 * `levels`: the one panel trains to a chosen move (LEVELS); today's view trains whole lines.
 * `guides`: the one panel's guides (`?guide=`), read over Learn or a line without changing it (plan D1-D2).
 */
/** One-panel plan D2: the guides (registry in ../guides), and 'list', the list of them. */
export const GUIDE_IDS = ['principles', 'how'] as const;
export type GuideId = (typeof GUIDE_IDS)[number];

export function useOpeningTrainerModel({ goalsOnWelcome = true, browseTrainingLine = false, levels = false, guides = false }: { goalsOnWelcome?: boolean; browseTrainingLine?: boolean; levels?: boolean; guides?: boolean } = {}) {
  const [params, setParams] = useAddressParams();
  /*
    #337 (owner, 2026-11-18): a first visit opens on the welcome (the goals of the opening), not on the London; the
    player then chooses an opening. A returning player goes straight to the last one used, and a link naming one
    opens it. `?welcome=1` brings the welcome back ("The goals of the opening"). The London is still loaded behind
    the welcome, so choosing it is immediate.
  */
  const paramRepertoire = params.get('repertoire');
  const [lastRepertoire] = useState(readLastRepertoire);
  const repertoireId = paramRepertoire || lastRepertoire || 'london';
  useEffect(() => { if (paramRepertoire) writeLastRepertoire(paramRepertoire); }, [paramRepertoire]);
  // D6: the ready-made repertoires to choose from (the starters), from the server.
  const [starters, setStarters] = useState<RepertoireListing[] | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchRepertoires(ctrl.signal).then(setStarters).catch(() => { if (!ctrl.signal.aborted) setStarters([]); });
    return () => ctrl.abort();
  }, []);
  const walk = useLearningWalk(repertoireId);
  /*
    E2a: Learn and Train on one page, for the repertoire chosen (`?mode=train`). Each mode keeps its own state, so
    switching back finds learning where it was left.
  */
  const training = params.get('mode') === 'train';
  /** #337: the welcome, in learning mode only, before an opening is chosen (or when asked for again). */
  const welcome = !training && (params.get('welcome') === '1' || (!paramRepertoire && !lastRepertoire));
  /** No opening chosen yet in this browser (B5: `?mode=train` then shows the first visit, nothing to train). */
  const noneChosen = !paramRepertoire && !lastRepertoire;
  /*
    D2: the guide open, from the address (a reload keeps it): 'list' the list of guides, else one of GUIDE_IDS. While one
    is open the line or the walk under it waits as it was (D1): no moves, no stepping, the hint timer stopped.
  */
  const guideParam = params.get('guide');
  const guide: GuideId | 'list' | null = !guides || !guideParam ? null
    : guideParam === 'list' || (GUIDE_IDS as readonly string[]).includes(guideParam) ? guideParam as GuideId | 'list' : null;
  /** Opening principles shows the starting position with the goals, as the welcome does (D3). */
  const onStart = welcome || guide === 'principles';
  /** The goals of the opening are on screen: the welcome's in today's view, the Opening principles guide in the one panel. */
  const goals = (welcome && goalsOnWelcome) || guide === 'principles';
  /*
    E7 (owner, 2026-11-11): "Train from here" in learning mode trains only the lines through that position. The
    address carries it (`from=`, UCI moves from the repertoire's root), so a reload keeps it.
  */
  const fromParam = params.get('from');
  const from = useMemo(
    () => (fromParam ? fromParam.split(',').filter((u) => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)) : NO_PATHS),
    [fromParam],
  );
  // E5: the session (Start, Pause, Stop, Resume, Reset) and its saved progress; the walk plays inside it.
  const sess = useTrainingSession(repertoireId, training, from);
  /** #338: the mistakes, the positions whose latest result is not right first time, over the whole repertoire. */
  const mistakesHere = sess.mistakes;
  /** #339: the positions due for review now. */
  const dueNow = sess.due;
  /*
    #472: after the free plan refuses a new session, Start becomes the Buy button below (2026-12-03; it said "Back
    tomorrow", disabled); with a paused session, Start new leaves the row and Resume (free for today's session) takes it.
    No line in the card: one cut its buttons off at most window sizes (measured, scripts/verify-session-card-limit.mjs).
  */
  const refusedLimit = limitApplies(sess.refused?.limit ?? null) ? sess.refused!.limit : null;
  const refusedResume = !!refusedLimit && !!sess.refused?.resume;
  /*
    THE REFUSED BUTTON BUYS (owner, 2026-12-03): "Buy: £18.49 a year", the visitor's own price, as the puzzle ask; it
    said "Back tomorrow" (disabled), and nothing at a limit says tomorrow (owner, 2026-11-28). Until buying here is
    possible (AskBuyer), "See Premium" to /premium, never a dead button.
  */
  const navigate = useNavigate();
  const limitCountry = useVisitorCountry(!!refusedLimit);
  const limitPlan = refusedLimit && limitCountry !== undefined ? plansForCountry(limitCountry)[0] ?? null : null;
  const [limitBuy, setLimitBuy] = useState<AskBuy | null>(null);
  const toPremium = () => navigate(viewLink('/premium', { plan: limitPlan?.key }));
  const refusedButton = (
    <>
      <Crown aria-hidden />
      {limitBuy?.label ?? 'See Premium'}
    </>
  );
  const focusKeys = useMemo(
    () => (sess.focus === 'mistakes' ? mistakesHere.map((m) => m.key) : sess.focus === 'review' ? dueNow.map((d) => d.key) : null),
    [sess.focus, mistakesHere, dueNow],
  );
  /** #339: "later today", "tomorrow", "in 3 days", by the visitor's own calendar. */
  const reviewWhen = (iso: string) => {
    const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;
    const n = day(new Date(iso)) - day(new Date());
    return n <= 0 ? 'later today' : n === 1 ? 'tomorrow' : `in ${n} days`;
  };
  // none left and nothing running: the choice goes back to the lines under it (the row is gone, Start would be dead)
  useEffect(() => {
    if (!sess.session && ((sess.focus === 'mistakes' && mistakesHere.length === 0) || (sess.focus === 'review' && dueNow.length === 0))) sess.setScope(sess.scope);
  }, [sess.session, sess.focus, mistakesHere.length, dueNow.length]); // eslint-disable-line react-hooks/exhaustive-deps
  /*
    One-panel plan C5, Train this line: the line just learned (from the repertoire's root to its end) and the session it
    started. The walk follows it on that session's first line only; a later session is not steered.
  */
  const [trainPath, setTrainPath] = useState<{ line: string[]; session: string | null; rep: string } | null>(null);
  useEffect(() => {
    if (!trainPath || trainPath.rep !== repertoireId) { if (trainPath) setTrainPath(null); return; }
    const id = sess.session?.id ?? null;
    if (!id) return;
    if (trainPath.session === null) setTrainPath({ ...trainPath, session: id });
    else if (trainPath.session !== id) setTrainPath(null);
  }, [sess.session?.id, repertoireId]); // eslint-disable-line react-hooks/exhaustive-deps
  const [levelState, setLevelState] = useState<{ rep: string; level: number | null }>(() => ({ rep: repertoireId, level: readLevel(repertoireId) }));
  const level = !levels ? null : levelState.rep === repertoireId ? levelState.level : readLevel(repertoireId);
  const setLevel = (l: number | null) => {
    setLevelState({ rep: repertoireId, level: l });
    try { localStorage.setItem(LEVEL_KEY(repertoireId), l === null ? 'full' : String(l)); } catch { /* private mode: this visit only */ }
  };
  const levelLabel = (l: number | null) => LEVELS.find((x) => x.id === l)!.label;
  const train = useTrainingWalk(repertoireId, training, {
    maxMove: level,
    paused: !!guide,
    path: trainPath && trainPath.rep === repertoireId && sess.session && (trainPath.session === null || trainPath.session === sess.session.id) ? trainPath.line : null,
    session: sess.session,
    scope: sess.scope,
    startLine: from,
    cleanPaths: sess.state?.cleanPaths ?? NO_PATHS,
    onMove: sess.recordMove,
    onLineEnd: sess.recordLine,
    focusKeys,
  });
  const { user } = useAuth();
  /** Lines trained, per scope, over the whole repertoire (owner, 2026-11-19: never only from the position). */
  // Each scope's lines, enumerated once per repertoire (the Slav's all lines take about 0.2 s).
  const scopeLines = useMemo(() => {
    if (!train.data) return null;
    const out = {} as Record<TrainingScope, string[][]>;
    for (const { id } of SCOPES) out[id] = linesInScope(train.data, id, level);
    return out;
  }, [train.data, level]);
  const scopeProgress = useMemo(() => {
    if (!scopeLines) return null;
    const out = {} as Record<TrainingScope, ScopeProgress>;
    // the clean lines' own check: in a mistakes session the walk's `isTrained` answers another question (#338)
    const trained = makeTrainedCheck(sess.state?.cleanPaths ?? NO_PATHS);
    for (const { id } of SCOPES) out[id] = progress(scopeLines[id], trained);
    return out;
  }, [scopeLines, sess.state?.cleanPaths]);
  /*
    Owner, 2026-12-05: a score, so progress shows before a whole line is perfect. Each of our moves keeps its latest
    result (1, 0.5 or 0, training/score.ts); a scope's score is the average over its moves, one never played counting
    0; the line just played has its own. A scope's average is weighted by how likely each position is to be met
    (owner, 2026-12-05: "you know N% of what you will meet"), so the popular lines count most; a line's is not.
  */
  const scopePositions = useMemo(() => {
    if (!train.data || !scopeLines) return null;
    const out = {} as Record<TrainingScope, Map<string, number>>;
    for (const { id } of SCOPES) out[id] = positionWeights(train.data, scopeLines[id]);
    return out;
  }, [train.data, scopeLines]);
  const scores = sess.state?.scores ?? NO_SCORES;
  const scopeScore = useMemo(() => {
    if (!scopePositions) return null;
    const out = {} as Record<TrainingScope, number | null>;
    for (const { id } of SCOPES) out[id] = weightedScore(scopePositions[id], scores);
    return out;
  }, [scopePositions, scores]);
  const lineScore = useMemo(
    () => (train.data && train.line.length ? averageScore(ourPositions(train.data, [train.line.map((x) => x.uci)]), scores) : null),
    [train.data, train.line, scores],
  );
  /** E7: the lines of each scope through the position chosen to start from (none: the first line has nowhere to go). */
  const fromLines = useMemo(() => {
    if (!train.data || !from.length) return null;
    const out = {} as Record<TrainingScope, number>;
    for (const { id } of SCOPES) out[id] = linesFrom(linesInScope(train.data, id, level), from).length;
    return out;
  }, [train.data, from, level]);
  /** #338: a mistake as the card says it ("6.Nd2, needed a hint"). */
  const mistakeLabel = (m: { line: string[]; move: string; outcome: string }) => {
    const sans = m.line.length ? sansOf(m.line) : [];
    const san = sans.length === m.line.length && sans.length ? numbered(rootPliesT + sans.length - 1, sans[sans.length - 1]) : m.move;
    const how = m.outcome === 'with_help' ? 'needed a hint' : m.outcome === 'after_retry' ? 'needed another try' : 'was shown';
    return { san, how };
  };
  /** SAN of moves from the repertoire's root, as the book has them (for labels). */
  const sansOf = (ucis: string[]) => {
    const d = train.data;
    if (!d) return [] as string[];
    const out: string[] = [];
    let key = d.repertoire.rootKey;
    for (const u of ucis) {
      const x = d.positions[key]?.m.find((m) => m.uci === u);
      if (!x) break;
      out.push(x.san);
      key = x.child;
    }
    return out;
  };
  const rootPliesT = train.data?.repertoire.rootLine.length ?? 0;
  /** "1.e4 c5 2.Nf3", the position trained from; null for the whole repertoire. */
  const fromLabel = (ucis: string[]) => (ucis.length ? lineText(sansOf(ucis), rootPliesT) : null);
  /** E7: train only the lines through the position after `ply` half-moves of the walk (the one-panel row, B4). */
  const trainFrom = (ply: number) => {
    logGA4Event({ name: 'opening_mode_switched', params: { to: 'train', from: 'train_from_here' } });
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      n.set('mode', 'train');
      n.set('from', walk.line.slice(0, ply).join(','));
      return n;
    });
  };
  /** C5: Train this line, from Learn's line end: Train, a session of all lines started at once, steered along it. */
  const trainThisLine = (line: string[]) => {
    logGA4Event({ name: 'opening_mode_switched', params: { to: 'train', from: 'train_this_line' } });
    setTrainPath({ line, session: null, rep: repertoireId });
    setParams((prev) => { const n = new URLSearchParams(prev); n.set('mode', 'train'); n.delete('from'); return n; });
  };
  // ...and the session starts once the training state and the repertoire are loaded (the press is the Start).
  const pathStart = useRef(false);
  useEffect(() => {
    if (!trainPath || trainPath.session !== null || !training) { pathStart.current = false; return; }
    if (pathStart.current || !train.data || !sess.state || sess.session || sess.busy) return;
    pathStart.current = true;
    sess.startWith({ scope: 'both', focus: null });
  }, [trainPath, training, train.data, sess.state, sess.session, sess.busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const leaveFrom = () => setParams((prev) => { const n = new URLSearchParams(prev); n.delete('from'); return n; });
  const scopeLabel = (id: TrainingScope) => SCOPES.find((x) => x.id === id)!.label;
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => { setConfirmReset(false); }, [repertoireId, training, sess.session?.id]);
  /** `via` when the player pressed for it (F4 logs it); none for a switch the page makes itself. */
  const setMode = (mode: 'learn' | 'train', via?: 'tab') => {
    if (via) logGA4Event({ name: 'opening_mode_switched', params: { to: mode, from: via } });
    setModeParam(mode);
  };
  const setModeParam = (mode: 'learn' | 'train') => setParams((prev) => {
    const n = new URLSearchParams(prev);
    if (mode === 'train') n.set('mode', 'train'); else { n.delete('mode'); n.delete('from'); }
    return n;
  });
  /** One-panel plan B1: choosing an opening, as today's Repertoire list does (it keeps the mode). */
  const chooseRepertoire = (id: string) => {
    logGA4Event({ name: 'opening_repertoire_chosen', params: { repertoire: id, from_welcome: welcome } });
    // A transition (#762, 2026-12-09): the opening's whole trainer renders in slices, so the tap's own frame paints at
    // once. Rendered inside the tap it took 416 ms at 8x CPU on a phone, over the 200 ms Google counts as good.
    startTransition(() => {
      setParams((prev) => { const n = new URLSearchParams(prev); n.set('repertoire', id); n.delete('from'); n.delete('welcome'); n.delete('guide'); return n; });
    });
  };
  const { currentTheme, changeTheme } = useBoardTheme();
  const view = walk.shown;
  const rep = view?.repertoire;
  const [flipped, setFlipped] = useState(false);
  // the main page and Opening principles show the starting position from White's side, whatever opening is open
  const orientation = (!(guides && onStart) && rep?.side === 'black') !== flipped ? 'black' : 'white';

  // Focus mode: as every Workspace page has it (columns only, and only while it would stay columns).
  const [focusMode, setFocusMode] = useState(false);
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode | null>(null);
  /** The Session card gets the larger share only in training, stacked (a phone): see the Repertoire card's comment. */
  const sessionTall = training && workspaceMode?.mode === 'stacked';
  const canFocus = workspaceMode?.mode === 'columns' && workspaceMode.focusHolds;
  useEffect(() => {
    if (workspaceMode?.mode === 'stacked') setFocusMode(false);
  }, [workspaceMode]);
  const { setChromeHidden } = useChrome();
  useEffect(() => {
    setChromeHidden(focusMode);
    return () => setChromeHidden(false);
  }, [focusMode, setChromeHidden]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && focusMode) setFocusMode(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode]);


  const rootPlies = rep?.rootLine.length ?? 0;
  /** The moves that reach the repertoire's first position (the Najdorf's 1.e4 c5 ... 5...a6), in SAN: "This line" shows
      them before anything is played (owner, 2026-12-08: the label stood over an empty box). */
  const rootLineKey = rep?.rootLine.join(' ') ?? '';
  const rootSans = useMemo(() => {
    const out: string[] = [];
    let p = positionFromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    for (const u of rootLineKey ? rootLineKey.split(' ') : []) {
      const san = p ? uciToSan(p, u) : null;
      if (!p || !san) return [];
      out.push(san);
      p = applyMove(p, u);
    }
    return out;
  }, [rootLineKey]);
  const last = walk.lastMove;
  const lastUci = walk.viewPly > 0 ? walk.line[walk.viewPly - 1] : null;
  const ours = view?.position.toMove === 'ours';
  const chosen = view?.moves.find((m) => m.chosen) ?? null;
  const alternative = ours ? view!.moves.find((m) => !!m.alternative) ?? null : null;
  const alsoTheory = ours ? view!.moves.filter((m) => !m.chosen && !m.alternative) : [];
  const atLatest = walk.viewPly === walk.line.length;
  /** D9: the junction the board is at or last passed (0 for the start), marked in the left lane's junction row. */
  const atJunction = [0, ...walk.junctionPlies].filter((p) => p <= walk.viewPly).pop() ?? 0;

  const positionName = view?.position.name ?? null;

  /*
    D6 (F12): a repertoire that starts after other moves has them played on the board first, half a second each, then
    the walk starts at its root. Next or any other step skips the rest.
  */
  const [intro, setIntro] = useState<{ id: string; step: number } | null>(null);
  const rootFens = rep?.rootFens ?? [];
  useEffect(() => {
    // not behind the welcome: it starts when the opening is chosen (#337)
    if (welcome || !rep || rep.id !== repertoireId || !rep.rootFens.length) return;
    setIntro({ id: rep.id, step: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rep?.id, welcome]);
  const introRunning = !!intro && intro.id === rep?.id && intro.step <= rootFens.length && walk.viewPly === 0 && walk.line.length === 0;
  const introDone = () => setIntro((i) => (i ? { ...i, step: rootFens.length + 1 } : i));
  const introStep = introRunning ? intro!.step : null;
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  /*
    THE STARTING POSITION BEFORE HE SPEAKS (owner, 2026-11-18: "the moves e4 e6 are already on the board when the
    Master starts talking, so his words don't match the moves"). Between the opening loading and its introduction
    starting (an effect, after a paint), the board would show the opening's own root (1.e4 e6 already played): it
    shows the starting position instead, as the introduction will.
  */
  const introPending = !training && !welcome && !!rep && rep.id === repertoireId && rootFens.length > 0
    && (!intro || intro.id !== rep.id) && walk.viewPly === 0 && walk.line.length === 0;
  const boardFen = introPending ? START
    : introStep !== null && introStep < rootFens.length
      ? (introStep === 0 ? START : rootFens[introStep - 1])
      : view?.position.fen ?? START;
  const introUci = introStep !== null && introStep > 0 && introStep <= rootFens.length ? rep!.rootLine[introStep - 1] : null;
  const shownUci = introStep !== null ? introUci : lastUci;
  const boardLast = shownUci ? [shownUci.slice(0, 2) as Key, shownUci.slice(2, 4) as Key] : undefined;
  const next = () => { introDone(); walk.next(); };
  /*
    THE LINE SHOWN DURING THE INTRODUCTION (owner, 2026-11-18: "for beginners it is very hard, they don't visualize
    the board yet"): while he reads the introduction, the board plays the repertoire's first moves (its `introLine`,
    the owner's approved line), about one a second, then goes back to the starting position when he finishes.
    `ply` is how many of its moves are on the board; the analysis card stays on the real position.
  */
  const [demo, setDemo] = useState<{ id: string; ply: number; done: boolean } | null>(null);
  const demoLine = rep?.introLine ?? [];
  const demoOn = !training && !!demo && demo.id === rep?.id && !demo.done && demo.ply > 0 && walk.viewPly === 0 && walk.line.length === 0;
  const demoFen = demoOn ? demoLine[demo!.ply - 1].fen : null;
  const demoUci = demoOn ? demoLine[demo!.ply - 1].uci : null;

  /*
    Learning (owner, 2026-11-11): the board takes a move by mouse, as the card's row (or Next) would play it. At our turn
    only the repertoire's move and a marked alternative; at the opponent's (owner, 2026-11-12) any reply the card lists,
    the covered ones. Learning mode shows them all, so the board judges no other move. While the next position loads,
    the board keeps the move played instead of snapping back.
  */
  const [learnPending, setLearnPending] = useState<{ from: string; fen: string; move: string } | null>(null);
  const viewKey = view?.position.key ?? null;
  useEffect(() => { setLearnPending(null); }, [viewKey]);
  const boardMoves = useMemo(
    () => (ours ? [chosen, alternative] : walk.order).filter((m): m is NonNullable<typeof m> => !!m),
    [ours, chosen, alternative, walk.order],
  );
  const learnMovable = !training && !welcome && !guide && !!view && boardMoves.length > 0 && !walk.lineEnds && !walk.loading
    && introStep === null && !learnPending;
  const learnDests = useMemo(() => {
    const d = new Map<Key, Key[]>();
    for (const m of learnMovable ? boardMoves : []) {
      const from = m.move.slice(0, 2) as Key;
      d.set(from, [...(d.get(from) ?? []), m.move.slice(2, 4) as Key]);
    }
    return d;
  }, [learnMovable, boardMoves]);
  const learnTurn = view?.position.fen.split(' ')[1] === 'b' ? 'black' : 'white';
  const learnMove = (orig: Key, dest: Key) => {
    const m = boardMoves.find((x) => x.move.slice(0, 4) === `${orig}${dest}`);
    if (!m) return;
    introDone();
    const pos = view ? positionFromFen(view.position.fen) : null;
    const after = pos ? applyMove(pos, m.move) : null;
    if (after) setLearnPending({ from: view!.position.key, fen: after.fen, move: m.move });
    // Forward through a move already in the line keeps the rest of it, as Next does; otherwise play it.
    if (walk.viewPly < walk.line.length && walk.line[walk.viewPly] === m.move) walk.goTo(walk.viewPly + 1);
    else walk.play(m.move);
  };
  /*
    E1 (the one panel): in Learn, at our turn, the repertoire's move is drawn in green, the move to play; not while the
    introduction or a demonstration plays, a guide is open or a move is on its way. Today's view draws none.
  */
  const learnShapes = guides && !training && !onStart && !guide && ours && chosen && !!view && introStep === null && !demoOn
    && !learnPending && !walk.lineEnds
    ? [{ orig: chosen.move.slice(0, 2) as Key, dest: chosen.move.slice(2, 4) as Key, brush: 'move' }]
    : NO_SHAPES;
  // the welcome shows the starting position, with each goal's marks (#337)
  const learnFen = onStart ? START : demoFen ?? (learnPending && learnPending.from === viewKey ? learnPending.fen : boardFen);
  const learnLast = onStart ? undefined : demoUci ? [demoUci.slice(0, 2) as Key, demoUci.slice(2, 4) as Key]
    : learnPending && learnPending.from === viewKey
      ? [learnPending.move.slice(0, 2) as Key, learnPending.move.slice(2, 4) as Key] : boardLast;

  // Training (E2): the board shows the position, or the player's move while the trainer answers it.
  const tStatus = train.status;
  const attempted = tStatus.kind === 'other-book' ? tStatus.played.uci : tStatus.kind === 'outside' ? tStatus.uci : null;
  const tAfter = attempted && train.board ? applyMove(train.board, attempted) : null;
  /*
    Owner, 2026-12-04: the line played can be browsed, mid-line too: the bar, the keys, the wheel and a press on a
    move show the position after it. Browsing is looking only: the board takes moves, the reveal arrow and the reason
    marks show only at the live position. `tView` is the ply shown, null for the live position; a new move, a new
    status or a hint brings it back.
  */
  const browsable = browseTrainingLine && training && train.line.length > 0 && tStatus.kind !== 'loading' && tStatus.kind !== 'error';
  const [tView, setTView] = useState<number | null>(null);
  useEffect(() => { setTView(null); }, [browsable, train.line.length, tStatus.kind, train.hints.length]);
  const tFens = useMemo(() => {
    if (!browsable || !train.data) return null;
    let pos = positionFromFen(train.data.positions[train.data.repertoire.rootKey]?.f ?? START);
    const out: string[] = [pos?.fen ?? START];
    for (const x of train.line) {
      const n = pos ? applyMove(pos, x.uci) : null;
      if (!n) break;
      pos = n;
      out.push(n.fen);
    }
    return out;
  }, [browsable, train.data, train.line]);
  const tBrowse = browsable && tFens ? {
    ply: tView ?? tFens.length - 1,
    last: tFens.length - 1,
    goTo: (ply: number) => { const p = Math.max(0, Math.min(tFens.length - 1, ply)); setTView(p === tFens.length - 1 ? null : p); },
  } : null;
  const tShown = tBrowse && tView !== null ? tView : null;
  const tFen = tShown !== null ? tFens![tShown] : tAfter?.fen ?? train.here?.p.f ?? START;
  const tLastUci = tShown !== null ? (tShown > 0 ? train.line[tShown - 1].uci : null) : attempted ?? train.last?.uci ?? null;
  const tLast = tLastUci ? [tLastUci.slice(0, 2) as Key, tLastUci.slice(2, 4) as Key] : undefined;
  /* Owner, 2026-11-11: after Reveal the move is played on the board as well as with the button (an arrow shows it). */
  const canPlay = training && !guide && tShown === null && (tStatus.kind === 'your-move' || tStatus.kind === 'revealed') && !!train.board;
  const revealShapes = tStatus.kind === 'revealed' && tShown === null
    ? [{ orig: tStatus.chosen.uci.slice(0, 2) as Key, dest: tStatus.chosen.uci.slice(2, 4) as Key, brush: guides ? 'move' : 'green' }]
    : [];
  const tRep = train.data?.repertoire;
  const tRootPlies = tRep?.rootLine.length ?? 0;
  const tOrientation = (tRep?.side ?? rep?.side) === 'black' ? (flipped ? 'white' : 'black') : (flipped ? 'black' : 'white');
  const tLastExpl = train.last ? train.explanation(train.last.explanation) : null;
  const tLastLabel = train.last ? numbered(tRootPlies + train.line.length - 1, train.last.san) : null;
  /** E5: the moves of the line just ended that were not right first time, as one sentence. */
  const missedText = (() => {
    const parts = train.line.flatMap((m, i) => {
      if (!m.ours || !m.outcome || m.outcome === 'first_time') return [];
      const label = numbered(tRootPlies + i, m.san);
      return [m.outcome === 'revealed' ? `${label} was shown` : m.outcome === 'with_help' ? `${label} needed a hint` : `${label} needed another try`];
    });
    if (!parts.length) return '';
    // Named only up to three: a longer list does not fit the card (measured 2026-11-11, every move revealed).
    if (parts.length > 3) {
      const ours = train.line.filter((m) => m.ours && m.outcome).length;
      return `${parts.length} of your ${ours} moves were not right first time.`;
    }
    const joined = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
    return `${joined.charAt(0).toUpperCase()}${joined.slice(1)}.`;
  })();
  /** E4: a hint is on screen at our turn; the card then holds the hints alone (owner). */
  const showingHints = (tStatus.kind === 'your-move' || tStatus.kind === 'outside') && train.hints.length > 0;
  const tShowReasons = !showingHints && !!train.last && (tStatus.kind === 'your-move' || tStatus.kind === 'right' || tStatus.kind === 'their-move' || tStatus.kind === 'line-end');

  /*
    THE MASTER IN WHY THIS MOVE (#309, owner 2026-11-17): his face at the card's top right, as on the puzzles card,
    and he reads the reasons of the move on the board, "almost like a coach staying on the side and teaching you".
    A new move stops him and he starts on its reasons. A move outside the book or another book move gets his face,
    never words (the /play and puzzles rule, #186 D9). He speaks only while his speaker is on screen (his face shown
    and big enough: `PuzzleMaster`), so he never talks where he cannot be muted.
  */
  const [faceShown, setFaceShown] = useState(false);
  const masterExpression = training
    ? (tStatus.kind === 'outside' || tStatus.kind === 'other-book' ? 'serious'
      : tStatus.kind === 'right' || (tStatus.kind === 'line-end' && train.lineResult === true) ? 'pleased'
      : showingHints ? 'thinking' : 'presenting')
    // he explains the opponent's moves too, so the same face as for ours (owner, 2026-11-18: not the thinking pose)
    : 'presenting';
  const reasonTexts = training ? (tShowReasons ? (tLastExpl?.r ?? []).map((r) => r.t) : null)
    : (last ? (last.explanation ?? []).map((r) => r.text) : null);
  // he says the move first, as on /play (owner, 2026-11-18, "by colour": "White pushes the pawn to d4"), then its reasons
  const moveSaid = reasonTexts === null ? null : (training ? train.last?.said : last?.said) ?? null;
  // then the named variation the move reaches, if any ("This is the French Defense.", owner 2026-11-18)
  const variationSaid = reasonTexts === null ? null : (training ? train.last?.announce : last?.announce) ?? null;
  const spokenFirst = [moveSaid, variationSaid].filter((x): x is string => !!x);
  /*
    THE INTRODUCTION (owner, 2026-11-18): before the first move of learning mode he says the starting moves, each as
    the board plays it ("White pushes the pawn to e4."), then introduces the repertoire (backend
    config/repertoireIntros.json). Without his voice the board plays them half a second apart, as before (D6).
  */
  const atStart = !training && !welcome && !!rep && !!view && walk.viewPly === 0 && walk.line.length === 0;
  const rootSaid = rep?.rootSaid ?? [];
  /*
    ONE TELLING OF THE STARTING MOVES (owner, 2026-11-18: the French's e4 and e6 were said one by one, then the
    introduction "The French Defense starts with 1.e4 e6" was read with them already on the board). An introduction
    names its starting moves itself, so with one he says only the introduction: the board stays at the starting
    position and the introduction's line plays from move 1 while he reads, then the board settles on the opening's
    own position. The moves one by one are said only for an opening without an introduction.
  */
  const rootSpoken = rep?.intro ? [] : rootSaid;
  // sentence by sentence where the server has them (each its own recording, so the moves follow his words)
  const introParts = rep?.introParts?.length ? rep.introParts : null;
  const introSaid = introParts ? introParts.map((p) => p.text) : rep?.intro ? [rep.intro] : [];
  const introTexts = atStart && rootSpoken.every(Boolean) ? [...rootSpoken, ...introSaid] : null;
  /*
    QUIET IN TRAINING (#336, owner 2026-11-18: "a bit annoying to have The Master start talking after you make the
    moves"). Training is recall: after a move he says nothing (the reasons stay on the card and their marks on the
    board). He speaks when a hint appears, the newest one, because a hint is help the player asked for (or waited a
    minute for). Learning mode keeps him reading every move. His face is always there (owner: "his primary role is
    to make the site more lively"); the trainer has its own voice switch (`OPENINGS_VOICE_KEY`).
  */
  const hintSaid = training && showingHints ? [train.hints[train.hints.length - 1]] : null;
  /*
    D2's voice rule: opening a guide stops what he is saying; Back says nothing, so what he was saying when the guide
    opened is not said again (his next line comes with the next event).
  */
  const baseSayId = welcome ? 'w' : introTexts?.length ? `i:${rep!.id}`
    : training ? `h:${train.line.length}:${tLastLabel ?? ''}:${train.hints.length}` : `l:${walk.viewPly}:${walk.line.slice(0, walk.viewPly).join(' ')}`;
  const [hush, setHush] = useState<string | null>(null);
  const prevGuide = useRef(guide);
  if (prevGuide.current !== guide) {
    if (prevGuide.current === null && guide !== null) setHush(baseSayId);
    prevGuide.current = guide;
  }
  const hushed = !guide && hush === baseSayId;
  /*
    E2, the one panel's own lines (panelLines.ts): the first visit's steps, How the trainer works, and before Start his
    words about Start, once per opening in a visit (a session stopped does not bring them again).
  */
  const beforeStartId = guides && training && !sess.session && !refusedLimit && tRep ? `bs:${tRep.id}` : null;
  const heard = useRef(new Set<string>());
  const sayTexts = !faceShown || hushed ? null
    : onStart ? (goals ? WELCOME_TEXTS : !guides ? null : noneChosen ? FIRST_VISIT_SAID : [WELCOME_BACK])
    : guide === 'how' ? HOW_SAID
    : guide ? null // the list of guides
    : introTexts?.length ? introTexts
    : beforeStartId ? (heard.current.has(beforeStartId) ? null : [beforeStart(tRep!.name), BEFORE_START_NOTE])
    : training ? hintSaid
    : reasonTexts === null ? null : [...spokenFirst, ...reasonTexts];
  const sayId = onStart ? (goals ? 'w' : noneChosen ? 'fv' : 'wb') : guide ? `g:${guide}` : introTexts?.length ? `i:${rep!.id}`
    : beforeStartId ?? (training ? `h:${train.line.length}:${tLastLabel ?? ''}:${train.hints.length}` : `l:${walk.viewPly}:${walk.line.slice(0, walk.viewPly).join(' ')}`);
  const lastSayId = useRef<string | null>(null);
  if (lastSayId.current !== sayId) {
    if (lastSayId.current?.startsWith('bs:')) heard.current.add(lastSayId.current);
    lastSayId.current = sayId;
  }
  const reasonLines = useReasonVoice(sayTexts?.length ? sayId : null, sayTexts);
  /*
    The starting moves follow his voice: move i is played as he starts its sentence. The board waits at the starting
    position until he does, however long his first recording takes to arrive (owner, 2026-11-18: his words must match
    the moves; a 3 s timer had played them ahead of him when a recording was slow). They are played half a second
    apart only without his voice: off, or when he gave up before his first line (`onEnd` with nothing said: the
    browser could not play it at all). Next, or a press on the board, skips the introduction.
  */
  const [introStalled, setIntroStalled] = useState(false);
  /** Whether he has started a line of this opening's introduction (a give-up before that falls back to the timer). */
  const introSpoke = useRef(false);
  useEffect(() => { introSpoke.current = false; }, [rep?.id]);
  const voice = useMasterVoice(reasonLines, {
    voiceKey: OPENINGS_VOICE_KEY,
    onEnd: () => {
      if (!introRunning) return;
      if (!introSpoke.current && intro!.step === 0) setIntroStalled(true);
      // he has read the introduction: the board settles on the opening's own position (after its line, if any)
      else if (!rootSpoken.length) introDone();
    },
  });
  if (introRunning && voice.lineIndex !== null) introSpoke.current = true;
  const introByVoice = MASTER_LIVE && voice.on && faceShown && !!introTexts?.length && !introStalled;
  useEffect(() => {
    // only when he says the moves one by one (an opening without an introduction)
    if (!introRunning || !introByVoice || voice.lineIndex === null || !rootSpoken.length) return;
    const step = Math.min(voice.lineIndex + 1, rootFens.length);
    setIntro((i) => (i && i.step < step ? { ...i, step } : i));
  }, [introRunning, introByVoice, voice.lineIndex, rootFens.length, rootSpoken.length]);
  useEffect(() => {
    if (!introRunning || introByVoice) return;
    const t = setTimeout(() => setIntro((i) => (i ? { ...i, step: i.step + 1 } : i)), intro!.step === 0 ? 400 : 500);
    return () => clearTimeout(t);
  }, [introRunning, introByVoice, intro]);
  // the introduction's line plays while he reads the introduction, a move about every 0.9 s, and stays until he has
  // finished. Only with his voice: without it nobody is reading, and the board is the player's from the start (a
  // line playing on its own made a move on the board miss). A press on the board ends it at once.
  const introSaying = introByVoice && voice.lineIndex !== null && voice.lineIndex >= rootSpoken.length;
  /*
    THE MOVES FOLLOW HIS WORDS (owner, 2026-11-18: "the first few moves are made very fast, they don't follow the
    read"). With the introduction in sentences, the board plays up to the moves of the sentence he is saying, spaced
    across it; after his last sentence it plays any left. Without sentences, the whole line at the old pace.
  */
  const partSaying = introSaying && introParts ? voice.lineIndex! - rootSpoken.length : null;
  const demoTarget = !introParts || !introSaying ? demoLine.length
    : introParts.slice(0, (partSaying ?? 0) + 1).reduce((a, p) => a + p.plies, 0);
  useEffect(() => {
    if (!atStart || !rep || !demoLine.length) { if (!atStart) setDemo(null); return; }
    if (demo && demo.id === rep.id) return;
    if (introSaying) setDemo({ id: rep.id, ply: 0, done: false });
  }, [atStart, rep, demoLine.length, demo, introSaying]);
  const endDemo = () => { if (demoOn) setDemo((d) => (d ? { ...d, done: true } : d)); };
  useEffect(() => {
    if (!demo || demo.done || !atStart || demo.id !== rep?.id) return;
    if (demo.ply < Math.min(demoTarget, demoLine.length)) {
      const t = setTimeout(() => setDemo((d) => (d ? { ...d, ply: d.ply + 1 } : d)), demo.ply === 0 ? 600 : introParts ? 700 : 900);
      return () => clearTimeout(t);
    }
    if (demo.ply < demoLine.length) return; // the next sentence brings the next moves
    if (introSaying) return; // he is still reading: the line stays on the board until he finishes
    const t = setTimeout(() => setDemo((d) => (d ? { ...d, done: true } : d)), 600);
    return () => clearTimeout(t);
  }, [demo, atStart, rep?.id, demoLine.length, introSaying, demoTarget, introParts]);
  /*
    WHAT HE IS TALKING ABOUT, ON THE BOARD (#324, owner 2026-11-17 and 11-18): the reason he is saying, or the one the
    player pressed, is marked in the list and its marks are drawn on the board in its kind's colour. A press on the
    selected reason clears it; a new move clears the selection. The marks come from the server with each reason.
  */
  const [picked, setPicked] = useState<{ id: string; i: number } | null>(null);
  const shownReasons: Array<{ key: string; marks: string }> = goals
    ? WELCOME_GOALS.map((g) => ({ key: g.key, marks: g.marks }))
    : onStart || guide ? []
    : training
    ? (tShowReasons && tShown === null ? (tLastExpl?.r ?? []).map((r, i) => ({ key: r.k, marks: train.last?.marks?.[i] ?? '' })) : [])
    : (last?.explanation ?? []).map((r) => ({ key: r.key, marks: r.marks ?? '' }));
  // the queue starts with the move (and the variation), so his line i is reason i - that many; none is marked before
  // in training he says hints, not reasons, so no reason is marked as being said
  // on the welcome his line 0 is the intro, so goal i is his line i + 1 (#337)
  const saying = training || voice.lineIndex === null ? null : voice.lineIndex - (onStart ? 1 : spokenFirst.length);
  /*
    THE GOALS PLAY BY THEMSELVES WITHOUT HIS VOICE (owner, 2026-11-26: "so the experience matches the video"): with the
    voice off, or before or after he reads, each goal is marked in turn and its example played (welcomeExamples.ts, as long as it takes), from
    the first goal and round again. A press on a goal, or his voice reading one, takes over.
  */
  const autoCycle = goals && saying === null && !(picked && picked.id === sayId);
  const [autoGoal, setAutoGoal] = useState(0);
  useEffect(() => {
    if (!autoCycle) return;
    const t = setTimeout(() => setAutoGoal((g) => (g + 1) % WELCOME_GOALS.length), goalExampleMs(autoGoal));
    return () => clearTimeout(t);
  }, [autoCycle, autoGoal]);
  const activeReason = picked && picked.id === sayId ? picked.i : saying !== null && saying >= 0 ? saying
    : autoCycle ? autoGoal : null;
  const active = activeReason !== null && activeReason < shownReasons.length ? shownReasons[activeReason] : null;
  // explaining the opponent's move, its idea is their plan (blue, as Chess.com's coach)
  const theirMove = training ? train.last?.ours === false : !!last && !last.ours;
  // the marks in the colour of the side that made the move explained (owner, 2026-11-18: White blue, Black red)
  const mover: 'white' | 'black' = onStart ? 'white' : (rep?.side === 'black') !== theirMove ? 'black' : 'white';
  /*
    ON THE WELCOME THE BOARD SHOWS THE GOAL BY EXAMPLE (owner, 2026-11-26, the video's positions): the goal being shown
    plays its scenes, a real opening position with its marks; with none shown, the starting position.
  */
  const example = useWelcomeExample(goals && activeReason !== null && activeReason >= 0 ? activeReason : null);
  const reasonMarks = useMemo(() => (active ? boardMarks(active.marks, mover) : NO_MARKS), [active?.marks, mover]); // eslint-disable-line react-hooks/exhaustive-deps
  const exampleMarks = useMemo(() => (example ? boardMarks(example.marks, 'white') : null), [example?.marks]); // eslint-disable-line react-hooks/exhaustive-deps
  const marks = onStart ? exampleMarks ?? NO_MARKS : guide ? NO_MARKS : reasonMarks;
  const brushes = useMemo(() => reasonBrushes(), []);
  const pickReason = (i: number) => setPicked((p) => (p && p.id === sayId && p.i === i ? { id: sayId, i: -1 } : { id: sayId, i }));
  // E3: a move outside the book is graded by the browser engine (F7), from the position before it to the one after.
  const outside = useOutsideGrade(
    tStatus.kind === 'outside' ? train.here?.p.f ?? null : null,
    tStatus.kind === 'outside' ? tAfter?.fen ?? null : null,
  );
  const gradeText = outside.grade === 'playable'
    ? 'It is playable, but it is not theory.'
    : outside.grade === 'inaccuracy'
      ? 'It is an inaccuracy, and it is not theory.'
      : outside.grade === 'mistake'
        ? 'It is a mistake, and it is not theory.'
        : outside.failed ? 'The engine could not judge it.' : 'Checking the move.';

  /*
    D4 (#401): in training, after a move outside the book or at a line's end, his card offers "Refresh: Opening
    principles", once per session: at the first such moment, and until the line moves on.
  */
  const suggestAt = guides && sess.session && (tStatus.kind === 'outside' || tStatus.kind === 'line-end')
    ? `${train.lineId}:${train.ucis.length}:${tStatus.kind}` : null;
  const [suggested, setSuggested] = useState<{ session: string; at: string } | null>(null);
  useEffect(() => {
    if (suggestAt && sess.session && suggested?.session !== sess.session.id) setSuggested({ session: sess.session.id, at: suggestAt });
  }, [suggestAt, sess.session?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const suggestGuide = !!suggestAt && !!sess.session && suggested?.session === sess.session.id && suggested.at === suggestAt;

  // Arrow keys and the wheel: back, and forward as Next (through the moves played, then the next one).
  const attachWheel = useBoardStepInput({
    enabled: !guide && ((!!view && !training && !welcome) || !!tBrowse),
    onBack: () => (tBrowse ? tBrowse.goTo(tBrowse.ply - 1) : walk.back()),
    onForward: () => (tBrowse ? tBrowse.goTo(tBrowse.ply + 1) : next()),
  });

  return {
    params,
    setParams,
    paramRepertoire,
    lastRepertoire,
    repertoireId,
    starters,
    setStarters,
    walk,
    training,
    welcome,
    goals,
    noneChosen,
    guide,
    onStart,
    suggestGuide,
    /** Owner, 2026-12-05: back to the page of every opening (the first visit's), from Learn or Train. */
    /** The main page's Continue: an opening, in Learn or Train. */
    openRepertoire: (id: string, mode: 'learn' | 'train') => setParams((prev) => { const n = new URLSearchParams(prev); n.set('repertoire', id); n.delete('welcome'); n.delete('from'); n.delete('guide'); if (mode === 'train') n.set('mode', 'train'); else n.delete('mode'); return n; }),
    showAllOpenings: () => setParams((prev) => { const n = new URLSearchParams(prev); n.set('welcome', '1'); n.delete('mode'); n.delete('from'); n.delete('guide'); return n; }),
    /** `from` for a guide the player opened (F4); the list itself is not logged. Picked from the list while a training
     *  session runs, it counts as during_line. */
    openGuide: (id: GuideId | 'list', from?: 'head' | 'master' | 'first_visit') => {
      if (from && id !== 'list') {
        logGA4Event({ name: 'opening_guide_opened', params: { guide: id, from: from === 'head' && training && sess.session ? 'during_line' : from } });
      }
      setParams((prev) => { const n = new URLSearchParams(prev); n.set('guide', id); return n; });
    },
    closeGuide: () => setParams((prev) => { const n = new URLSearchParams(prev); n.delete('guide'); return n; }),
    fromParam,
    from,
    sess,
    mistakesHere,
    dueNow,
    refusedLimit,
    refusedResume,
    navigate,
    limitCountry,
    limitPlan,
    limitBuy,
    setLimitBuy,
    toPremium,
    refusedButton,
    focusKeys,
    reviewWhen,
    train,
    user,
    scopeProgress,
    scopeScore,
    lineScore,
    fromLines,
    mistakeLabel,
    sansOf,
    rootPliesT,
    fromLabel,
    leaveFrom,
    trainFrom,
    trainThisLine,
    scopeLabel,
    level,
    setLevel,
    levelLabel,
    levels,
    confirmReset,
    setConfirmReset,
    setMode,
    chooseRepertoire,
    currentTheme,
    changeTheme,
    view,
    rep,
    flipped,
    setFlipped,
    orientation,
    focusMode,
    setFocusMode,
    workspaceMode,
    setWorkspaceMode,
    sessionTall,
    canFocus,
    setChromeHidden,
    rootPlies,
    rootSans,
    last,
    lastUci,
    ours,
    chosen,
    alternative,
    alsoTheory,
    atLatest,
    atJunction,
    positionName,
    intro,
    setIntro,
    rootFens,
    introRunning,
    introDone,
    introStep,
    START,
    introPending,
    boardFen,
    introUci,
    shownUci,
    boardLast,
    next,
    demo,
    setDemo,
    demoLine,
    demoOn,
    demoFen,
    demoUci,
    learnPending,
    setLearnPending,
    viewKey,
    boardMoves,
    learnMovable,
    learnDests,
    learnTurn,
    learnMove,
    learnFen,
    learnLast,
    tStatus,
    attempted,
    tAfter,
    tFen,
    tLastUci,
    tLast,
    canPlay,
    revealShapes,
    learnShapes,
    tRep,
    tRootPlies,
    tOrientation,
    tLastExpl,
    tLastLabel,
    missedText,
    showingHints,
    tShowReasons,
    faceShown,
    setFaceShown,
    masterExpression,
    reasonTexts,
    moveSaid,
    variationSaid,
    spokenFirst,
    atStart,
    rootSaid,
    rootSpoken,
    introParts,
    introSaid,
    introTexts,
    hintSaid,
    sayTexts,
    sayId,
    reasonLines,
    introStalled,
    setIntroStalled,
    introSpoke,
    voice,
    introByVoice,
    introSaying,
    partSaying,
    demoTarget,
    endDemo,
    picked,
    setPicked,
    shownReasons,
    saying,
    autoCycle,
    autoGoal,
    setAutoGoal,
    activeReason,
    active,
    theirMove,
    mover,
    example,
    reasonMarks,
    exampleMarks,
    marks,
    brushes,
    pickReason,
    outside,
    gradeText,
    attachWheel,
    tBrowse,
  } as const;
}

export type OpeningTrainerModel = ReturnType<typeof useOpeningTrainerModel>;
