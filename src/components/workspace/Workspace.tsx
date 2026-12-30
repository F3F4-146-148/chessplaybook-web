/**
 * THE WORKSPACE (LAYOUT_SPEC.md §3-§5 and §9, layout redesign C2).
 *
 * One layout for every board page: the board and its toolbar in the centre,
 * an activity lane and a context lane of cards beside them (stacked below on
 * a narrow or short window). All geometry is CSS (`workspace.css`) computed
 * from the layout tokens and the page region's size; nothing here measures.
 * (`onModeChange` READS which mode the container query chose; it computes
 * nothing, see `useWorkspaceMode`.)
 *
 * THE API IS DELIBERATELY NARROW (spec §9). No `className`, no `style`, no
 * sizes or variants: a page supplies content and declares each card's share
 * and type, and that is all. A lane accepts only `WorkspaceCard` elements, so
 * a page cannot wrap its cards in its own grid.
 */
import {
  Children, createContext, isValidElement, useContext, useId, useLayoutEffect, useRef, useState,
  type CSSProperties, type ReactElement, type ReactNode, type RefObject,
} from 'react';
import { ChromeContext } from '@/app/chromeContext';
import { CARD_TYPES, cardUnits, type CardType, type CardTypeSpec } from './cardTypes';
import './workspace.css';

export interface WorkspaceCardProps {
  /** The card's share of its lane's stack. Default 1; ignored on a foot. */
  share?: 1 | 2 | 3;
  /** Declares the card's text rows and control reserve (`cardTypes.ts`). */
  type: CardType;
  /** The activity lane's one card that survives focus mode. */
  keepInFocus?: boolean;
  children: ReactNode;
}

export interface WorkspaceLane {
  /** The lane landmark's accessible name. */
  title: string;
  cards: ReactElement<WorkspaceCardProps>[];
  /** A card exactly the toolbar's height, ending the lane. */
  foot?: ReactElement<WorkspaceCardProps>;
  /**
   * A panel drawn OVER the lane's cards, leaving the foot visible. The cards
   * keep their size and state underneath and are inert while it is up, so
   * nothing in the grid moves when it opens or closes. It is the lane's second
   * scroll exception: its content has no bound, so it scrolls inside itself.
   */
  overlay?: { label: string; content: ReactNode } | null;
}

export interface WorkspaceProps {
  board: ReactNode;
  toolbar: ReactNode;
  activity?: WorkspaceLane;
  context?: WorkspaceLane;
  /**
   * Focus mode. Comes from the shell's chrome state (spec §9: never chosen by
   * a page); the default reads it, and the prop exists for tests.
   */
  focus?: boolean;
  /**
   * Told which mode CSS chose, on mount and whenever it changes. An OUTPUT,
   * never an input: the container query decides and this only reports it, so
   * JS cannot hold a second copy of the thresholds. Focus mode is columns-only
   * (owner, 2026-10-08), and a page cannot know the mode any other way.
   */
  onModeChange?: (mode: WorkspaceMode) => void;
  /**
   * STACKED, a card whose type declares a `stackHeight` takes exactly that height at the lane's base type instead of
   * a share of the screen (#521, owner 2026-11-26, /puzzles only for now). Columns mode is unchanged.
   */
  stackedFit?: boolean;
  /**
   * `one`: the board and ONE panel, no context lane (board pages plan A1, the owner's layout B, 2026-12-03). A page
   * declares it and passes only `activity`; the panel is wider (`laneOne`). Default `two`, today's three columns.
   */
  lanes?: 'one' | 'two';
  /**
   * A ROW ABOVE AND A ROW BELOW THE BOARD (board pages plan A4, /play's players, 2026-12-04): each one line, a fixed
   * height (`--centre-line`) that the board's size gives up, so the board shrinks to make room and nothing overflows.
   */
  boardLines?: { above: ReactNode; below: ReactNode };
  /**
   * STACKED, THE FIRST CARD ON THE FIRST SCREEN (owner, 2026-12-04: New Puzzle was below the fold on phones): the
   * height, in the lane's base type (em), of the card under the board, which the board's size gives up. With
   * `stackedFit` and that card's `stackHeight`. The board never gives up more than a quarter (a phone held sideways).
   */
  stackedReserve?: number;
  /** Pixels added to `stackedReserve`: that card's `stackPx`. */
  stackedReservePx?: number;
  /** Keep room left of the board for the evaluation bar (ReviewEvalBar), so it always stands upright (workspace.css). */
  evalBar?: boolean;
  /** Text under the board, reached by scrolling: the first screen does not change (owner, 2026-12-30, #1306). Not in focus mode. */
  below?: ReactNode;
}

/**
 * `columns` / `stacked` is the mode now. `focusHolds` is whether focus mode,
 * which makes the workspace taller by the nav, would still be columns: a page
 * offers focus only when both are true, or entering it would stack the page and
 * leave focus in the same moment.
 */
export interface WorkspaceMode {
  mode: 'columns' | 'stacked';
  focusHolds: boolean;
}

/*
  READ, NOT MEASURED. The columns query sets `--workspace-columns: 1` on the
  canvas and the base rule sets 0, and `--workspace-focus-slack` is a length CSS
  computes from the same container and the nav token; this reads the answers CSS
  already gave. It runs when the container's size changes, because that is the
  only thing either depends on.
*/
function useWorkspaceMode(
  viewportRef: RefObject<HTMLDivElement>,
  canvasRef: RefObject<HTMLDivElement>,
  onModeChange?: (mode: WorkspaceMode) => void,
) {
  const lastRef = useRef<string | null>(null);
  const callbackRef = useRef(onModeChange);
  callbackRef.current = onModeChange;
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (!viewport || !canvas || !callbackRef.current) return;
    const report = () => {
      const style = getComputedStyle(canvas);
      const columns = style.getPropertyValue('--workspace-columns').trim() === '1';
      const slack = parseFloat(style.getPropertyValue('--workspace-focus-slack'));
      const next: WorkspaceMode = {
        mode: columns ? 'columns' : 'stacked',
        focusHolds: columns && Number.isFinite(slack) && slack >= 0,
      };
      const key = `${next.mode}/${next.focusHolds}`;
      if (key === lastRef.current) return;
      lastRef.current = key;
      callbackRef.current?.(next);
    };
    report();
    const observer = new ResizeObserver(report);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [viewportRef, canvasRef]);
}

function cardStyle(type: CardType): CSSProperties {
  const t: CardTypeSpec = CARD_TYPES[type];
  return {
    ['--card-rows' as string]: t.rows,
    ['--card-reserve' as string]: t.reserve,
    ['--card-content' as string]: t.content,
    ['--card-controls' as string]: t.controls ? `calc(${t.controls})` : '0px',
    ['--card-units' as string]: cardUnits(t),
    ['--card-gaps' as string]: t.gaps,
    ...(t.lead ? { ['--card-lead' as string]: t.lead } : {}),
  };
}

/** The element a card renders its content in: the rhythm's declarations and, for a type with a lead, the marker that switches it on. */
function contentProps(type: CardType) {
  return {
    className: 'workspace-card-content',
    style: cardStyle(type),
    'data-card-lead': (CARD_TYPES[type] as CardTypeSpec).lead ? '' : undefined,
  };
}

/**
 * A card. Rendered by its lane from its props; rendered alone (a test, a
 * story) it draws the same box.
 */
export function WorkspaceCard({ share = 1, type, keepInFocus, children }: WorkspaceCardProps) {
  return (
    <div
      className="workspace-card surface-card rounded-lg"
      data-card-type={type}
      data-keep-in-focus={keepInFocus || undefined}
      style={{ ['--share' as string]: share }}
    >
      <div {...contentProps(type)}>{children}</div>
    </div>
  );
}

/**
 * The one scroll exception (spec §5, contract §9.1): a list whose length the
 * page cannot bound scrolls inside its fixed card. Nothing else in a lane may
 * scroll, and `verify-workspace-contract` checks exactly that.
 */
export function WorkspaceList({ children, label, listRef }: { children: ReactNode; label?: string; listRef?: RefObject<HTMLDivElement> }) {
  return (
    <div ref={listRef} data-workspace-list role={label ? 'region' : undefined} aria-label={label} tabIndex={label ? 0 : undefined}>
      {children}
    </div>
  );
}

function assertCard(el: unknown, where: string): asserts el is ReactElement<WorkspaceCardProps> {
  if (!isValidElement(el) || el.type !== WorkspaceCard) {
    throw new Error(`Workspace: ${where} accepts only <WorkspaceCard> elements (spec §9).`);
  }
}

/*
  A CARD CAN OPEN ITS OWN LANE'S OVERLAY (owner, 2026-11-03: the explanation must
  not cover the board). The puzzles page owns its overlay and passes it as
  `lane.overlay`. A control deeper in a card (Explain position in the game viewer,
  Explain this position in Champion Challenge) keeps its own state instead: it
  claims the overlay by name and renders its panel into it through a portal, so
  its state stays where it is and the page needs no new prop.
*/
interface LaneOverlaySlot {
  claim: (label: string | null) => void;
  target: HTMLElement | null;
}
const LaneOverlayContext = createContext<LaneOverlaySlot | null>(null);

/**
 * Claim the overlay of the lane this card sits in while `label` is set.
 * Returns the element to portal the panel into, or `null` while it is closed,
 * before the lane has drawn it, or outside a Workspace lane.
 */
export function useLaneOverlay(label: string | null): HTMLElement | null {
  const slot = useContext(LaneOverlayContext);
  const claim = slot?.claim;
  useLayoutEffect(() => {
    if (!claim || label == null) return;
    claim(label);
    return () => claim(null);
  }, [claim, label]);
  return label != null ? slot?.target ?? null : null;
}

function Lane({ role, lane, focus }: { role: 'activity' | 'context'; lane?: WorkspaceLane; focus: boolean }) {
  const id = useId();
  const hiddenLane = focus && role === 'context';
  const [claimed, setClaimed] = useState<string | null>(null);
  const [target, setTarget] = useState<HTMLDivElement | null>(null);

  // An absent lane still occupies its track, so the board stays centred (spec §9).
  if (!lane) {
    return <div className="workspace-lane" data-lane={role} aria-hidden="true" hidden={hiddenLane || undefined} />;
  }

  const cards = Children.toArray(lane.cards);
  cards.forEach((c) => assertCard(c, `the ${role} lane`));
  if (lane.foot) assertCard(lane.foot, `the ${role} lane's foot`);
  /* The page's own overlay wins; a claimed one is drawn empty and filled by the
     portal of the card that claimed it. */
  const overlayLabel = lane.overlay?.label ?? claimed;
  const covered = overlayLabel != null;
  const keepers = (cards as ReactElement<WorkspaceCardProps>[]).filter((c) => c.props.keepInFocus);
  if (keepers.length > 1) {
    throw new Error(`Workspace: at most one card in a lane may set keepInFocus; the ${role} lane has ${keepers.length} (spec §9).`);
  }

  return (
    <section
      className="workspace-lane"
      data-lane={role}
      data-has-foot={lane.foot ? '' : undefined}
      aria-labelledby={id}
      hidden={hiddenLane || undefined}
    >
      <h2 id={id} className="sr-only">{lane.title}</h2>
      <LaneOverlayContext.Provider value={{ claim: setClaimed, target }}>
      <div
        className="workspace-lane-stack"
        style={{
          ['--lane-cards' as string]: cards.length,
          ['--lane-shares' as string]: (cards as ReactElement<WorkspaceCardProps>[]).reduce((n, c) => n + (c.props.share ?? 1), 0),
        }}
      >
        {(cards as ReactElement<WorkspaceCardProps>[]).map((c, i) => {
          const { share = 1, type, keepInFocus, children } = c.props;
          const { stackHeight, stackPx, fitHeight } = CARD_TYPES[type] as CardTypeSpec;
          return (
            <div
              key={c.key ?? i}
              className="workspace-card surface-card rounded-lg"
              data-card-type={type}
              data-keep-in-focus={keepInFocus || undefined}
              data-stack-fit={stackHeight ? '' : undefined}
              data-panel-fit={fitHeight ? '' : undefined}
              style={{
                ['--share' as string]: share,
                ...(stackHeight ? { ['--stack-h' as string]: stackHeight } : {}),
                ...(stackHeight && stackPx ? { ['--stack-px' as string]: `${stackPx}px` } : {}),
                ...(fitHeight ? { ['--fit-h' as string]: fitHeight } : {}),
              }}
              hidden={(focus && !keepInFocus) || undefined}
              /* Under an overlay a card is covered, so it must not take focus
                 or be read out either. */
              {...(covered ? { inert: '' as unknown as boolean } : {})}
            >
              <div {...contentProps(type)}>{children}</div>
            </div>
          );
        })}
        {covered && (
          <div
            ref={setTarget}
            className="workspace-lane-overlay surface-card rounded-lg"
            role="region"
            aria-label={overlayLabel}
            data-workspace-overlay
          >
            {lane.overlay?.content}
          </div>
        )}
      </div>
      </LaneOverlayContext.Provider>
      {lane.foot && (
        <div className="workspace-foot surface-card rounded-lg" data-card-type={lane.foot.props.type}>
          <div {...contentProps(lane.foot.props.type)}>{lane.foot.props.children}</div>
        </div>
      )}
    </section>
  );
}

export function Workspace({ board, toolbar, activity, context, focus, onModeChange, stackedFit, lanes = 'two', boardLines, stackedReserve, stackedReservePx, evalBar, below }: WorkspaceProps) {
  if (lanes === 'one' && context) {
    throw new Error('Workspace: a one-lane page passes no context lane; its panel is the activity lane (board pages plan A1).');
  }
  const chrome = useContext(ChromeContext);
  const isFocus = focus ?? chrome?.chromeHidden ?? false;
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  useWorkspaceMode(viewportRef, canvasRef, onModeChange);

  /* DOM order is the reading order in both modes: centre, activity, context (spec §4). */
  return (
    <div className="workspace-viewport" ref={viewportRef}>
      <div className="workspace-canvas" ref={canvasRef} data-focus={isFocus || undefined} data-stacked-fit={stackedFit || undefined}
        data-lanes={lanes === 'one' ? 'one' : undefined} data-board-lines={boardLines ? '' : undefined} data-eval-bar={evalBar ? '' : undefined}
        data-stacked-reserve={stackedFit && stackedReserve ? '' : undefined}
        style={stackedFit && stackedReserve ? {
          ['--stacked-reserve-em' as string]: stackedReserve,
          ['--stacked-reserve-px' as string]: `${stackedReservePx ?? 0}px`,
        } : undefined}>
        <div className="workspace-centre">
          {boardLines && <div className="workspace-line" data-line="above">{boardLines.above}</div>}
          <div className="workspace-board">{board}</div>
          {boardLines && <div className="workspace-line" data-line="below">{boardLines.below}</div>}
          <div className="workspace-toolbar">{toolbar}</div>
        </div>
        <Lane role="activity" lane={activity} focus={isFocus} />
        {lanes !== 'one' && <Lane role="context" lane={context} focus={isFocus} />}
      </div>
      {/* The same grid again, for its width only: `below` is as wide as the board and its lanes, in every mode. */}
      {below && !isFocus && (
        <div className="workspace-canvas workspace-below" data-lanes={lanes === 'one' ? 'one' : undefined} data-board-lines={boardLines ? '' : undefined} data-eval-bar={evalBar ? '' : undefined}>
          {below}
        </div>
      )}
    </div>
  );
}
