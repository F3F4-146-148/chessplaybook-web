/**
 * THE CONTROLS ABOVE THE BOARDS (#1196, owner 2026-12-27; ideas from three designs): one card in place of three rows of
 * buttons that looked alike. First the event (Rapid, Blitz, Knockout), then its section (Open, Women), the round with the
 * line that says when the next one starts right under it, and Boards or Standings. An event not started yet says its day.
 * Gold means "selected" and green means "in play", nothing else here. Once the card is scrolled away, RelayBar keeps the
 * event, the round and the view in sight.
 *
 * The two levels come from the sections' own labels ("Rapid, open"): a label without a comma ("Masters") is one level.
 */
import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, Radio } from 'lucide-react';
import { defaultSection, type RelaySection, type StartLine } from './relay';

/** "Blitz, open knockout" is Knockout / Open. */
export function splitLabel(label: string): { group: string; part: string } {
  const i = label.indexOf(',');
  if (i < 0) return { group: label, part: '' };
  const rest = label.slice(i + 1).trim();
  const knockout = / knockout$/i.test(rest);
  const part = rest.replace(/ knockout$/i, '');
  return { group: knockout ? 'Knockout' : label.slice(0, i).trim(), part: part.charAt(0).toUpperCase() + part.slice(1) };
}

const inPlay = (sections: RelaySection[]) => sections.some((s) => s.rounds.some((r) => r.ongoing));

/** "29 Dec" while none of them has begun, in the visitor's own days; null from the first round's start on. */
export function opensOn(sections: RelaySection[], now = Date.now()): string | null {
  if (sections.some((s) => s.rounds.some((r) => r.ongoing || r.finished))) return null;
  const first = Math.min(...sections.flatMap((s) => s.rounds.flatMap((r) => (r.startsAt === null ? [] : [r.startsAt]))));
  return Number.isFinite(first) && first > now ? new Date(first).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : null;
}

function Badge({ sections }: { sections: RelaySection[] }) {
  if (inPlay(sections)) return <Radio className="h-3.5 w-3.5 shrink-0 text-live" aria-label="in play" />;
  const day = opensOn(sections);
  return day ? <span className="whitespace-nowrap text-xs font-normal text-muted-foreground">{day}</span> : null;
}

const segment = (on: boolean, size = 'min-h-11 sm:min-h-10') =>
  `inline-flex ${size} items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors ${on ? 'bg-primary/20 text-foreground ring-1 ring-inset ring-primary/50' : 'text-muted-foreground hover:text-foreground'}`;

export interface RelayControlsProps {
  sections: RelaySection[];
  section: RelaySection;
  onSection: (key: string) => void;
  view: 'boards' | 'standings';
  onView: (view: 'boards' | 'standings') => void;
  /** The round shown, and the ones that hold no games yet though their time has come. */
  round: number | null;
  onRound: (n: number) => void;
  isPlaying: (n: number) => boolean;
  /** Under the round: what is in play, and when the next round starts. */
  status: ReactNode;
}

type StepperProps = Pick<RelayControlsProps, 'section' | 'round' | 'onRound' | 'isPlaying'> & { bar?: boolean };

/** One round back, the list of rounds, one round on. */
function RoundStepper({ section, round, onRound, isPlaying, bar }: StepperProps) {
  const at = section.rounds.findIndex((r) => r.n === round);
  if (at < 0) return null;
  const step = (by: number) => { const to = section.rounds[at + by]; if (to) onRound(to.n); };
  const h = bar ? 'h-10' : 'h-11 sm:h-10';
  const arrow = `inline-flex ${h} ${bar ? 'w-8 sm:w-10' : 'w-11 sm:w-10'} shrink-0 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted disabled:text-muted-foreground disabled:opacity-40 disabled:hover:bg-transparent`;
  return (
    <div className={`flex min-w-0 items-center justify-between rounded-lg bg-background ${bar ? '' : 'p-0.5 sm:p-1'}`} role="group" aria-label="Round">
      <button type="button" className={arrow} onClick={() => step(-1)} disabled={at === 0} aria-label="Previous round"><ChevronLeft className="h-5 w-5" aria-hidden /></button>
      <span className="relative inline-flex min-w-0 items-center">
        <select
          value={round ?? undefined}
          onChange={(e) => onRound(Number(e.target.value))}
          aria-label="Choose a round"
          className={`${h} ${bar ? 'max-w-[6.5rem] sm:max-w-[13rem]' : 'max-w-[15rem]'} cursor-pointer appearance-none truncate rounded-md bg-background pl-1 pr-6 text-sm font-semibold text-foreground sm:pl-2 sm:pr-7`}
        >
          {section.rounds.map((r) => (
            <option key={r.n} value={r.n}>{r.name}{bar ? '' : isPlaying(r.n) ? ' (in play)' : r.finished ? ' \u2713' : ''}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-1 h-4 w-4 text-muted-foreground" aria-hidden />
      </span>
      <button type="button" className={arrow} onClick={() => step(1)} disabled={at === section.rounds.length - 1} aria-label="Next round"><ChevronRight className="h-5 w-5" aria-hidden /></button>
    </div>
  );
}

function ViewSwitch({ view, onView, bar }: Pick<RelayControlsProps, 'view' | 'onView'> & { bar?: boolean }) {
  const size = bar ? 'min-h-10' : undefined;
  return (
    <div className={`grid grid-cols-2 gap-1 rounded-lg bg-background ${bar ? '' : 'p-0.5 sm:w-52 sm:shrink-0 md:w-60 sm:p-1'}`} role="group" aria-label="Show">
      <button type="button" aria-pressed={view === 'boards'} onClick={() => onView('boards')} className={segment(view === 'boards', size)}>Boards</button>
      <button type="button" aria-pressed={view === 'standings'} onClick={() => onView('standings')} className={segment(view === 'standings', size)}>Standings</button>
    </div>
  );
}

export function RelayControls({ sections, section, onSection, view, onView, round, onRound, isPlaying, status }: RelayControlsProps) {
  const groups = [...new Set(sections.map((s) => splitLabel(s.label).group))]
    .map((name) => ({ name, sections: sections.filter((s) => splitLabel(s.label).group === name) }));
  const group = groups.find((g) => g.sections.includes(section)) ?? groups[0];

  return (
    <div className="rounded-xl border border-border bg-card" data-relay-controls>
      <div className="flex flex-col border-b border-border sm:flex-row sm:items-center sm:justify-between">
        <div className="flex overflow-x-auto px-1 sm:px-2" role="group" aria-label="Event">
          {groups.map((g) => (
            <button
              key={g.name}
              type="button"
              aria-pressed={g === group}
              onClick={() => { if (g !== group) onSection(defaultSection(g.sections) ?? g.sections[0].key); }}
              className={`relative inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap px-2 text-base font-semibold transition-colors sm:px-3 sm:text-lg ${g === group ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {g.name}<Badge sections={g.sections} />
              {g === group && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" aria-hidden />}
            </button>
          ))}
        </div>
        {group.sections.length > 1 && (
          <div className="mx-3 mb-3 grid grid-cols-2 gap-1 rounded-lg bg-background p-0.5 sm:mx-4 sm:w-52 sm:shrink-0 md:w-60 sm:p-1 sm:my-1.5" role="group" aria-label="Section">
            {group.sections.map((s) => (
              <button key={s.key} type="button" aria-pressed={s === section} onClick={() => onSection(s.key)} className={segment(s === section)}>
                {splitLabel(s.label).part}{inPlay(group.sections) || opensOn([s]) !== opensOn(group.sections) ? <Badge sections={[s]} /> : null}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-x-4 gap-y-2 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-4">
        <RoundStepper section={section} round={round} onRound={onRound} isPlaying={isPlaying} />
        <div className="min-w-0 sm:order-last sm:basis-full">{status}</div>
        {section.kind === 'swiss' && <div className="sm:ml-auto"><ViewSwitch view={view} onView={onView} /></div>}
      </div>
    </div>
  );
}

/** Under the round. The start line keeps its own element: it is a sentence on its own. */
export function RelayStatus({ playing, line, more }: { playing: string | null; line: StartLine | null; more?: ReactNode }) {
  if (!playing && !line) return null;
  return (
    <div className="flex flex-col gap-x-5 gap-y-0.5 px-1 text-sm leading-6 sm:flex-row sm:flex-wrap sm:items-center">
      {/* On a phone the round itself says "(in play)" just above. */}
      {playing && <p className="hidden items-center gap-2 font-semibold text-foreground sm:flex"><Radio className="h-4 w-4 shrink-0 text-live" aria-hidden />{playing}</p>}
      {line && !line.late && <p className="flex items-start gap-2 text-foreground" data-start-line><Clock className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />{line.text}</p>}
      {/* A late round is the one thing to know while nothing moves, so it is a box of its own. */}
      {line?.late && (
        <div className="my-1 flex w-full items-start gap-3 rounded-lg border border-border bg-background px-3 py-2.5 sm:px-4" role="status" data-start-line>
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-link" aria-hidden />
          <div className="min-w-0">
            <p className="text-base font-semibold text-foreground">{line.late}</p>
            <p className="text-foreground">{line.text}</p>
            {more}
          </div>
        </div>
      )}
    </div>
  );
}

/** True once `ref` has left the screen at the top (under the nav). */
function useScrolledPast(ref: RefObject<HTMLElement>): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') return;
    const seen = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.bottom < window.innerHeight / 2), { rootMargin: '-64px 0px 0px 0px' });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [ref]);
  return past;
}

export interface RelayBarProps extends Omit<RelayControlsProps, 'sections' | 'onSection' | 'status'> {
  /** The controls card: the bar shows once it is scrolled away. */
  card: RefObject<HTMLElement>;
  /** Back to the card, where the event and its section are chosen. */
  onTop: () => void;
}

/** The thin bar under the nav while the boards are read. It takes no room of its own, so nothing moves when it comes. */
export function RelayBar({ card, onTop, section, round, onRound, isPlaying, view, onView }: RelayBarProps) {
  const shown = useScrolledPast(card);
  const { group, part } = splitLabel(section.label);
  return (
    <div className="sticky z-30 h-0" style={{ top: 'var(--nav-block)' }}>
      {shown && (
        <div className="-mx-1 flex h-12 items-center justify-between gap-1 rounded-b-xl border border-t-0 border-border bg-card px-1.5 shadow-lg sm:gap-3 sm:px-3" data-relay-bar>
          <button type="button" onClick={onTop} className="inline-flex min-h-10 min-w-0 items-center gap-1 rounded-md px-1 text-left text-sm font-semibold leading-tight text-foreground hover:text-link" aria-label={`${group}${part ? `, ${part.toLowerCase()}` : ''}. Back to the event's controls.`}>
            <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0"><span className="block sm:inline">{group}</span>{part && <span className="block text-xs font-normal text-muted-foreground sm:ml-1.5 sm:inline sm:text-sm">{part}</span>}</span>
          </button>
          <RoundStepper bar section={section} round={round} onRound={onRound} isPlaying={isPlaying} />
          {section.kind === 'swiss' && (
            <>
              <div className="hidden sm:block"><ViewSwitch bar view={view} onView={onView} /></div>
              {/* A phone has room for one: the view not shown. */}
              <button type="button" onClick={() => onView(view === 'boards' ? 'standings' : 'boards')} className={`${segment(false, 'min-h-10')} bg-background text-foreground sm:hidden`}>
                {view === 'boards' ? 'Standings' : 'Boards'}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
