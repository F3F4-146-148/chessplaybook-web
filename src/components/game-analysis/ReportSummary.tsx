/**
 * The summary block (#374, plan B2): the server's paragraphs as the report's lead
 * text (no card, no heading), the critical move as a button, the champion link.
 *
 * The server's closing line ("Check move 20 for the critical moment. Use the position
 * explainer...") is not shown: the button replaces its first sentence, and its second
 * is the same in every report (plan §2, confirmed by the owner at review).
 */
import { cleanInternalHref } from '@/app/viewState';
import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { GameSummaryResult } from './useGameReview';
import type { ReportView } from './reportView';
import { CHAMPION_ROSTER } from '@/features/champions/championRoster';

// The games open in a NEW TAB (owner, 2026-11-20): the game and its report stay where they
// are. noopener: the new tab gets no handle on this one (and gtag's linker stays out of it).
const NEW_TAB = { target: '_blank', rel: 'noopener' } as const;
const sideWord = (side: 'white' | 'black') => (side === 'white' ? 'White' : 'Black');

type ChampionGamesLink = NonNullable<GameSummaryResult['championLink']>;

/** "2000-2002, 2007-2013" from the roster's "World Champion 2000-2002, 2007-2013"; "since 2024" for a reign still on. */
export function reignYears(championshipYears: string | undefined): string {
  const years = (championshipYears ?? '').replace(/^World Champion\s*/i, '').trim();
  const now = /^(\d{4})-Present$/i.exec(years);
  return now ? `since ${now[1]}` : years;
}

/**
 * THE CHAMPION'S GAMES AS MODEL GAMES (#761, owner's option A, 2026-12-08). A visitor may not know who Anand is, so
 * he is named as World Champion with his full name and years; the sentence says what the games are for. Nothing
 * claims success: in 12 of 65 opening families the champion scored 55% or less. A report stored before the count
 * was sent says the sentence without it.
 *   "To learn this opening, study the games of World Champion Viswanathan Anand (2000-2002, 2007-2013), who played
 *    it 57 times with Black."
 *   "With White, see World Champion Vladimir Kramnik (2000-2007)."
 */
export function ChampionModelGames({ summary }: { summary: GameSummaryResult }) {
  const main = summary.championLink;
  if (!main?.championName) return null;
  const counter = summary.counterLink?.championName ? summary.counterLink : null;
  const champion = (l: ChampionGamesLink) => {
    const info = CHAMPION_ROSTER[l.championName];
    const name = info?.fullName ?? l.championName;
    const years = reignYears(info?.championshipYears);
    return (
      <>
        World Champion{' '}
        <a href={cleanInternalHref(l.url)} {...NEW_TAB} className="font-semibold text-link underline decoration-link/40 underline-offset-[3px] hover:decoration-link"
          aria-label={`${name}'s games in this opening (opens in a new tab)`}>{name}</a>
        {years ? ` (${years})` : ''}
      </>
    );
  };
  const played = main.games
    ? `, who played it ${main.games} times${main.bothColours || !main.side ? '' : ` with ${sideWord(main.side)}`}.`
    : '.';
  return (
    <div className="flex flex-col gap-1 text-[13px] text-muted-foreground" data-report-champion-links>
      <p className="m-0 text-pretty">To learn this opening, study the games of {champion(main)}{played}</p>
      {counter && <p className="m-0 text-pretty">With {sideWord(counter.side)}, see {champion(counter)}.</p>}
    </div>
  );
}

export function ReportSummary({
  summary, critical, onMoveClick, clamp = false,
}: {
  summary: GameSummaryResult;
  critical: ReportView['critical'];
  onMoveClick: (position: number) => void;
  /**
   * About four lines with a More to open the rest (#761, the review page's column: the summary's length varies,
   * and it is the column's one block with no bound; Fable). The button and links stay under it, always shown.
   */
  clamp?: boolean;
}) {
  const paragraphs = summary.summary.split('\n\n').filter(p => p.trim());
  const textRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!clamp || !el || open) return;
    /* Clamped only when more than a line and a half would be hidden (owner, 15 Dec: a summary one line over the limit
       showed a More that opened half a sentence, and read as doing nothing). The hidden part is the full height less
       the clamp's own limit (6.9em, index.css), so it reads the same whether the text is clamped now or not; the
       line is leading-relaxed's 1.625em. */
    const measure = () => {
      const em = parseFloat(getComputedStyle(el).fontSize) || 16;
      setCut(el.scrollHeight - 6.9 * em > 1.5 * 1.625 * em);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [clamp, open, summary.summary]);
  return (
    <div className="report-summary flex flex-col gap-2.5 leading-relaxed" data-report-summary>
      <div ref={textRef} className="flex flex-col gap-2.5" data-summary-text data-clamped={clamp && cut && !open ? '' : undefined}>
        {paragraphs.map((p, i) => (
          <p key={i} className={`m-0 text-pretty ${i === 0 ? 'text-muted-foreground' : 'text-foreground'}`}>{p}</p>
        ))}
      </div>
      {clamp && (cut || open) && (
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} className="inline-flex w-fit items-center gap-1 text-[13px] text-link hover:underline" data-summary-more>
          {open ? 'Less' : 'More'}
          {open ? <ChevronUp className="h-3.5 w-3.5" aria-hidden /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden />}
        </button>
      )}
      {/* The critical move, then the champion's games as model games (#761, option A; under the button so the button stays in the first screen). The old "Reference games:
          White · Black" row beside the button is gone: the sentence names the champion and what the games are for. */}
      {critical && (
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2" data-report-summary-actions>
      {critical && (
          <button
            type="button"
            onClick={() => onMoveClick(critical.position)}
            /* #761: the panels' outlined button (as "Run of" on /puzzles), not the gold one (owner's mock, round 3). */
            className="report-critical"
            data-report-critical
          >
            {critical.label}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </button>
      )}
      </div>
      )}
      <ChampionModelGames summary={summary} />
    </div>
  );
}
