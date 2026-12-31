/**
 * The relay's client (growth W3, owner 2026-12-14): an event's rounds, one round's boards and a section's standings,
 * read from our backend (/api/relay), which reads Lichess once for everyone (backend/src/services/relay).
 *
 * Polling follows the backend's own freshness: a round in play every 15 s (a blitz round every 3 s, owner 2026-12-30), the overview every 60 s, standings every
 * 60 s while a round is in play; nothing while the tab is hidden (a hidden tab catches up when it is shown again).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import env from '@/config/env';
import { roundLabel } from './names';

export const RELAY_EVENT = 'world-rapid-blitz-2026';

/** FIDE's rapid rounds start 5 minutes before Lichess's dates for them, the blitz 2 (days.ts against the relay, 26 Dec). */
export const rapidBlitzDelay = (section: string) => (section.startsWith('rapid') ? 5 : 2);

/** How often a round's boards are read while it is on. */
export const boardsEvery = (section: Pick<RelaySection, 'pace'>) => (section.pace === 'blitz' ? 3_000 : 15_000);

export interface RelayRound { n: number; name: string; startsAt: number | null; finished: boolean; ongoing: boolean; roundIds: string[] }
export interface RelaySection { key: string; label: string; kind: 'swiss' | 'knockout'; /** The server says it (relayEvents.ts). */ pace?: 'classical' | 'rapid' | 'blitz'; rounds: RelayRound[] }
export interface RelayOverview { event: string; name: string; sections: RelaySection[]; stale: boolean }
export interface RelayPlayer { name: string; title: string | null; rating: number | null; fed: string | null; clock: number | null }
export interface RelayBoard { board: number; roundId: string; gameId: string; white: RelayPlayer; black: RelayPlayer; fen: string; lastMove: string | null; result: string }
export interface RelayRoundBoards { section: string; n: number; name: string; ongoing: boolean; boards: RelayBoard[]; stale: boolean }
export interface RelayStanding { rank: number | null; name: string; title: string | null; fed: string | null; rating: number | null; played: number; score: number; performance: number | null; tiebreaks: { code: string; points: number }[] }

/** An event's address on our relay; every hub passes its own event key (Rapid and Blitz, Tata Steel...). */
const base = (event: string) => `${env.apiBaseUrl}/api/relay/${encodeURIComponent(event)}`;

/** A knockout's rounds in our words, wherever they are read. */
function withRoundLabels(value: unknown): unknown {
  const v = value as { sections?: RelaySection[]; boards?: unknown; name?: unknown } | null;
  if (Array.isArray(v?.sections)) return { ...v, sections: v.sections.map((s) => ({ ...s, rounds: s.rounds.map((r) => ({ ...r, name: roundLabel(r.name) })) })) };
  if (Array.isArray(v?.boards) && typeof v.name === 'string') return { ...v, name: roundLabel(v.name) };
  return value;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`relay ${res.status}`);
  return withRoundLabels(await res.json()) as T;
}

/** Fetches `url` now, then every `everyMs` while the tab is visible (null: once). Keeps the last good answer. */
export function usePolled<T>(url: string | null, everyMs: number | null) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const urlRef = useRef(url);
  urlRef.current = url;

  const pending = useRef<{ target: string; since: number } | null>(null);
  /** When the answer on the page was asked for: a late older one never replaces it. */
  const shown = useRef(0);
  const load = useCallback(async (target: string) => {
    // On a slow line an answer can take longer than the interval: no second question while the first is open (10 s at most).
    const open = pending.current;
    if (open?.target === target && Date.now() - open.since < 10_000) return;
    const mine = { target, since: Date.now() };
    pending.current = mine;
    try {
      const value = await getJson<T>(target);
      if (urlRef.current === target && mine.since >= shown.current) { shown.current = mine.since; setData(value); setFailed(false); }
    } catch {
      if (urlRef.current === target && mine.since >= shown.current) setFailed(true);
    } finally {
      if (pending.current === mine) pending.current = null;
    }
  }, []);

  useEffect(() => {
    setData(null);
    setFailed(false);
    if (!url) return;
    void load(url);
    if (!everyMs) return;
    const tick = () => { if (document.visibilityState === 'visible') void load(url); };
    const id = setInterval(tick, everyMs);
    const onShow = () => { if (document.visibilityState === 'visible') void load(url); };
    document.addEventListener('visibilitychange', onShow);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onShow); };
  }, [url, everyMs, load]);

  return { data, failed };
}

export const overviewUrl = (event = RELAY_EVENT) => base(event);
export const roundUrl = (section: string, n: number, event = RELAY_EVENT) => `${base(event)}/${encodeURIComponent(section)}/rounds/${n}`;
export const standingsUrl = (section: string, event = RELAY_EVENT) => `${base(event)}/${encodeURIComponent(section)}/standings`;

/** The round to show first: the one in play, else the latest started, else the first. */
export function defaultRound(section: RelaySection | undefined, now = Date.now()): number | null {
  if (!section || section.rounds.length === 0) return null;
  const live = section.rounds.find((r) => r.ongoing);
  if (live) return live.n;
  const started = section.rounds.filter((r) => r.finished || (r.startsAt !== null && r.startsAt <= now));
  return (started.at(-1) ?? section.rounds[0]).n;
}

/** Not finished, and starting within the hour or already due. */
export function startsSoon(r: RelayRound, now = Date.now()): boolean {
  return !r.finished && r.startsAt !== null && r.startsAt - now <= 3_600_000;
}

/** The next round to look at: after a finished round, the one that starts within the hour; while a round still has games
    going on, the next one once its time has come. The page moves to it at its first move, whatever is unfinished before it
    (owner, 2026-12-29: one board of round 3 never got a result). Overnight the finished round and its results stay. */
export function roundSoon(section: RelaySection | undefined, now = Date.now(), done = false): RelayRound | null {
  const shown = section?.rounds.find((r) => r.n === defaultRound(section, now));
  if (!section || !shown) return null;
  // A knockout's next game has no start time until it starts (2025), and it follows within minutes: it is looked for as soon
  // as the one before is over (`done`: its boards say so before the overview does). The sudden death may never be played, so
  // a final about to start goes before it.
  if (section.kind === 'knockout' && (shown.finished || done)) {
    const later = section.rounds.filter((r) => r.n > shown.n && !r.finished);
    return later.find((r) => r.startsAt !== null && r.startsAt - now <= 600_000) ?? later[0] ?? null;
  }
  const next = section.rounds.find((r) => r.n === shown.n + 1);
  if (!next || !startsSoon(next, now)) return null;
  return shown.finished || (next.startsAt ?? Infinity) <= now ? next : null;
}

/** How long before its first game a knockout is opened in place of the finished Swiss. */
export const KNOCKOUT_OPENS_MS = 15 * 60_000;
const untilStart = (s: RelaySection, now: number) => (s.rounds[0]?.startsAt ?? Infinity) - now;

/** The section to show first: one with a round in play, else the Swiss section whose latest round started most recently
    (the earlier listed on a tie, so rapid before blitz, open before women), else the first with rounds. A knockout is
    shown first from a quarter of an hour before it starts, and once it is over its final stays there. */
export function defaultSection(sections: RelaySection[], now = Date.now(), opensMs = KNOCKOUT_OPENS_MS): string | null {
  // It opens a quarter of an hour before its time, so nobody waits on the old round, and the open one comes in front of
  // the women's in the same way (owner, 2026-12-30).
  const opens = (s: RelaySection) => untilStart(s, now) <= opensMs && untilStart(s, now) > -4 * 3_600_000;
  // A knockout that has begun stays in front between its games too, always the first listed, so the page does not jump
  // to the Swiss or to the other knockout and back every few minutes.
  const knockout = sections.find((s) => s.kind === 'knockout' && s.rounds.some((r) => !r.finished)
    && (opens(s) || s.rounds.some((r) => (r.ongoing || r.finished) && r.startsAt !== null && now - r.startsAt < 4 * 3_600_000)));
  // The last Swiss round goes first while it is really on (half an hour): the women's semifinals can begin before the open's end.
  const swissOn = sections.some((s) => s.kind === 'swiss' && s.rounds.some((r) => r.ongoing && r.startsAt !== null && now - r.startsAt < 1_800_000));
  if (knockout && !swissOn) return knockout.key;
  const live = sections.find((s) => s.rounds.some((r) => r.ongoing));
  if (live) return live.key;
  // The next section's first round comes later today: it opens on that one, not on yesterday's results (owner, 2026-12-29).
  const swiss = sections.filter((s) => s.kind === 'swiss' && s.rounds.length > 0);
  const begun = swiss.filter((s) => s.rounds.some((r) => r.startsAt !== null && r.startsAt <= now));
  const next = swiss.find((s) => { const at = s.rounds[0].startsAt; return at !== null && at > now && at - now <= 12 * 3_600_000; });
  if (next && begun.length > 0 && begun.every((s) => s.rounds.every((r) => r.finished))) return next.key;
  const lastStart = (s: RelaySection) => Math.max(-1, ...s.rounds.filter((r) => r.startsAt !== null && r.startsAt <= now).map((r) => r.startsAt as number));
  let best: RelaySection | null = null;
  // A knockout that is over stays in front: people come for the final and who won it (owner's evening, 2026-12-30).
  const shows = (s: RelaySection) => s.kind === "swiss" || s.rounds.every((r) => r.finished);
  for (const s of sections) if (shows(s) && lastStart(s) > -1 && (!best || lastStart(s) > lastStart(best))) best = s;
  return (best ?? sections.find((s) => s.rounds.length > 0) ?? null)?.key ?? null;
}

/** `late` names a round that should have begun and has not; `previous` is the number of the round before it. */
export interface StartLine {
  late: string | null;
  text: string;
  previous: number;
}

/** What to say about when play starts (owner, 2026-12-26): the round shown if it is still to come, else the first round
    that has not been played. Rounds run late, and a passed start time is never a reason to skip to the round after it: the
    line says that the round is late, and that the page is working (owner, 2026-12-27: visitors left at the planned time). `moving`: the shown round's boards have moves (undefined while unknown); our data calls a round "ongoing" from
    its planned time on. Lichess dates its rounds a few minutes after the real start (its delay on the moves), so
    `delayMin` takes that off. */
export function startLine(section: RelaySection, shownN: number, delayMin = 0, now = Date.now(), moving?: boolean): StartLine | null {
  const { rounds } = section;
  const start = (r: RelayRound) => (r.startsAt === null ? null : r.startsAt - delayMin * 60_000);
  const shown = rounds.find((r) => r.n === shownN);
  const playing = rounds.find((r) => r.ongoing);
  const waiting = playing?.n === shownN && moving === false;
  const lastDone = rounds.reduce((n, r) => (r.finished ? r.n : n), 0);
  const next = shown && !shown.finished && !moving && (start(shown) ?? 0) > now ? shown
    : waiting ? playing : rounds.find((r) => !r.finished && r.n > Math.max(playing?.n ?? lastDone, moving ? shownN : 0));
  const at = next && start(next);
  if (!next || !at) return null;
  const say = (text: string, late: string | null = null): StartLine => ({ late, text, previous: next.n - 1 });
  const many = /s$/.test(next.name); // "Semifinals", "Finals"; not "Round 3" or "Finals | Game 2"
  if (at > now) return say(`${next.name} ${many ? 'start' : 'starts'} ${whenLabel(at, now)}.`);
  if (now - at > DUE_FOR_MS) return null;
  const late = `${next.name} ${many ? 'are' : 'is'} running late.`;
  const planned = `It was planned for ${clockTime(at)}.`;
  if (playing && playing !== next) return say(`${planned} ${playing.name} ${/s$/.test(playing.name) ? 'are' : 'is'} still being played.`, late);
  // The moves come `delayMin` after they are played, so a round that began on time has none until then. The line gives
  // the planned time only: we cannot know that play has begun, and never a number of minutes (owner, 2026-12-27, 2026-12-28).
  if (now - at < (delayMin + LATE_AFTER_MIN) * 60_000) {
    return say(`${next.name} ${many ? 'were' : 'was'} planned for ${clockTime(at)}. The games appear here by themselves, shortly after it starts.`);
  }
  return say(`${planned} The games appear here by themselves, so you don\u2019t need to reload.`, late);
}

/** On top of the delay on the moves: the first moves, and our own reading of them. */
const LATE_AFTER_MIN = 2;

/** After this long, a round still "due" says more about our data than about the event. */
const DUE_FOR_MS = 3 * 3_600_000;

const clockTime = (at: number) => `${new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} your time`;
const timeLabel = (at: number) => `at ${clockTime(at)}`;

/** "in 1 h 40 min, at 13:00 your time"; from the next day on, "tomorrow at 13:00 your time" or "on Monday at...". */
export function whenLabel(at: number, now: number): string {
  const day = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);
  const time = timeLabel(at);
  const days = Math.round((day(at) - day(now)) / 86_400_000);
  const min = Math.ceil((at - now) / 60_000);
  if (days === 0 || min < 360) return `in ${min >= 60 ? `${Math.floor(min / 60)} h ` : ''}${min >= 60 && min % 60 === 0 ? '' : `${min % 60} min`}`.trimEnd() + `, ${time}`;
  if (days === 1) return `tomorrow ${time}`;
  return `on ${new Date(at).toLocaleDateString('en', days < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'long' })} ${time}`;
}

/** In play: no result and a first move. The pairings arrive up to an hour before the round, already marked ongoing. */
export const inPlay = (b: Pick<RelayBoard, 'result' | 'lastMove'>) => b.result === '*' && b.lastMove !== null;

/** Decided: 2½ points and ahead. After 2-2 the match goes on, and a drawn extra game (2½ each) decides nothing. */
const decided = (m: { score: [number, number] }) => m.score[0] >= 2.5 && m.score[0] > m.score[1];
/** Every match of the round is decided. */
export const roundDecided = (boards: RelayBoard[]) => boards.length > 0 && !boards.some(inPlay) && matchScores(boards).every(decided);

/** A match's boards in the order people look for them: the games being played, then the ones about to start, then the
    finished ones, the last played first (owner, 2026-12-30). */
export function matchOrder(boards: RelayBoard[]): RelayBoard[] {
  const rank = (b: RelayBoard) => (inPlay(b) ? 0 : b.result === '*' ? 1 : 2);
  // A match of four is over at 2½ points: Lichess keeps its unplayed games, and they are never played.
  const over = matchScores(boards).filter(decided).map((m) => m.players);
  const played = boards.filter((b) => b.result !== '*' || b.lastMove !== null || !over.some((p) => p.includes(b.white.name) && p.includes(b.black.name)));
  return played.sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? b.board - a.board : a.board - b.board));
}

/** Which game of its match a board is: 1, 2, 3... */
export const matchGame = (boards: RelayBoard[], b: RelayBoard) =>
  boards.filter((o) => o.board <= b.board && [o.white.name, o.black.name].includes(b.white.name) && [o.white.name, o.black.name].includes(b.black.name)).length;

/** The score of each match in a knockout round, from its finished games; the player ahead first. */
export function matchScores(boards: RelayBoard[]): { players: [string, string]; score: [number, number]; games: number }[] {
  const matches = new Map<string, { players: [string, string]; score: [number, number]; games: number }>();
  for (const b of [...boards].sort((x, y) => x.board - y.board)) {
    const key = [b.white.name, b.black.name].sort().join('|');
    const m = matches.get(key) ?? { players: [b.white.name, b.black.name], score: [0, 0], games: 0 };
    matches.set(key, m);
    const white = b.result === '1-0' ? 1 : b.result === '0-1' ? 0 : b.result === '1/2-1/2' ? 0.5 : null;
    if (white === null) continue;
    const i = m.players[0] === b.white.name ? 0 : 1;
    m.score[i] += white;
    m.score[1 - i] += 1 - white;
    m.games++;
  }
  return [...matches.values()].map((m) => (m.score[1] > m.score[0] ? { ...m, players: [m.players[1], m.players[0]], score: [m.score[1], m.score[0]] } : m));
}

/** "1-0", "0-1", "½-½" for display; "live" while in play, "vs" before the first move. */
export function resultLabel(result: string, lastMove?: string | null): string {
  if (result === '1/2-1/2') return '½-½';
  if (result !== '*') return result;
  return lastMove === null ? 'vs' : 'live';
}

/** Centiseconds as m:ss (or h:mm:ss). */
export function clockLabel(cs: number | null): string {
  if (cs === null) return '';
  const total = Math.max(0, Math.floor(cs / 100));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export { displayName, scoreLabel } from './names';

/** "Carlsen, Magnus" as "Carlsen": the small boards on a phone. */
export function surname(pgnName: string): string {
  const i = pgnName.indexOf(",");
  return i < 0 ? pgnName : pgnName.slice(0, i).trim();
}
