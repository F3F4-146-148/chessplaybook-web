/**
 * A DAY OF THE EVENT WHILE IT IS PLAYED (owner, 2026-12-27: "after each round we update it with what we think fit"): the
 * rounds and what stands out in each, worked out from the relay's boards, so the page keeps itself up to date.
 */
import { EVENT_DAYS, dayPath, type EventDay } from './days';
import type { ReportPhoto } from './dayReports';
import type { RelayBoard, RelayRound, RelaySection } from './relay';

/** Our own lines on a round: one small file, uploaded by itself after a round (scripts/events/publish-live-notes.sh). */
export const NOTES_URL = '/live/world-rapid-blitz-2026.json';
export interface LiveNote {
  /** The section and the round it speaks of: "rapid-open-6". */
  round: string;
  paragraphs: string[];
  photo?: ReportPhoto;
}

const HOUR = 3_600_000;
/** Istanbul is UTC+3 all year. */
const dayOf = (at: number) => new Date(at + 3 * HOUR).toISOString().slice(0, 10);

/** A round's start; a knockout's later game without one yet counts from the game before it. */
function startOf(section: RelaySection, round: RelayRound): number | null {
  if (round.startsAt !== null || section.kind !== 'knockout') return round.startsAt;
  return section.rounds.filter((r) => r.n < round.n && r.startsAt !== null).at(-1)?.startsAt ?? null;
}

/** The page with our lines on a round: its day's, while that day is live and once the lines are there. */
export function notesPage(section: RelaySection, round: RelayRound, notes: LiveNote[]): string | null {
  const at = startOf(section, round);
  if (at === null || !notes.some((n) => n.round === `${section.key}-${round.n}`)) return null;
  const date = dayOf(at);
  const day = EVENT_DAYS.find((d) => d.date === date && d.live);
  return day ? dayPath(day.slug) : null;
}

export interface LiveSlot {
  key: string;
  startsAt: number;
  rounds: { section: RelaySection; round: RelayRound }[];
}

/** The day's rounds that have begun, the open and the women's of one start time together, newest first. */
export function daySlots(day: EventDay, sections: RelaySection[]): LiveSlot[] {
  const slots: LiveSlot[] = [];
  for (const section of sections) {
    if (!section.key.startsWith(`${day.event}-`)) continue;
    for (const round of section.rounds) {
      const at = startOf(section, round);
      if (at === null || dayOf(at) !== day.date || !(round.ongoing || round.finished)) continue;
      // The two knockouts run a quarter of an hour apart: the same game of both stands together.
      const slot = section.kind === 'knockout'
        ? slots.find((s) => s.rounds.some((r) => r.section.kind === 'knockout' && r.round.n === round.n))
        : slots.find((s) => Math.abs(s.startsAt - at) < HOUR / 6 && s.rounds.every((r) => r.section.kind === 'swiss'));
      if (slot) slot.rounds.push({ section, round });
      else slots.push({ key: `${section.key}-${round.n}`, startsAt: at, rounds: [{ section, round }] });
    }
  }
  return slots.sort((a, b) => b.startsAt - a.startsAt || b.rounds[0].round.n - a.rounds[0].round.n);
}

const loser = (b: RelayBoard) => (b.result === '1-0' ? b.black.rating : b.white.rating) ?? 0;

/** "Carlsen, Magnus" as "M. Carlsen": two names and a result share a narrow line. */
export function shortName(pgnName: string): string {
  const i = pgnName.indexOf(',');
  const first = i < 0 ? '' : pgnName.slice(i + 1).trim();
  return first ? `${first[0]}. ${pgnName.slice(0, i).trim()}` : pgnName;
}

/** At least this much below the opponent for a win to be an upset. */
export const UPSET_GAP = 100;

/** Wins by the clearly lower rated player, the strongest loser first (the name a reader knows is the news); the boards
    already shown on top are left out. */
export function upsets(boards: RelayBoard[], shown = 0, count = 3): { board: RelayBoard; gap: number }[] {
  return boards.slice(shown).flatMap((board) => {
    const { white, black, result } = board;
    if (white.rating === null || black.rating === null) return [];
    const gap = result === '1-0' ? black.rating - white.rating : result === '0-1' ? white.rating - black.rating : 0;
    return gap >= UPSET_GAP ? [{ board, gap }] : [];
  }).sort((a, b) => loser(b.board) - loser(a.board)).slice(0, count);
}
