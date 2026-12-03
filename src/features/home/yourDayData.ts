/**
 * "Your day"'s data (#662, plan HOMEPAGE_PREMIUM D3-D5): the two server reads (backend routes/homeDay.ts) turned into
 * what the column shows. `composeYourDay` is pure (tested); `loadYourDay` fetches.
 *
 * FACTS ONLY (D0 finding 6): every sentence of the greeting restates a recorded fact (puzzles counted that day, the
 * opening line and the move stopped at). A used tile says "Used · Unlimited with Premium" (owner, 2026-12-03); no
 * reset time is shown.
 */
import { Chess } from 'chessops/chess';
import { makeSan } from 'chessops/san';
import { parseUci } from 'chessops/util';
import type { DayTile, YourDayData } from './YourDay';

type Count = { limit: number; left: number } | null;

export interface AllowanceRead {
  identified: boolean;
  member?: boolean;
  exempt?: boolean;
  features?: Record<string, (Count & { started?: boolean; repertoireId?: string }) | null>;
}

export interface LastActivityRead {
  lastAt: string | null;
  puzzles: { day: string; attempted: number; solved: number; at: string | null } | null;
  opening: { repertoireId: string; status: string; resumable: boolean; line: string[]; startLine: string[]; at: string | null } | null;
  learning: { repertoireId: string; line: string[]; at: string | null } | null;
  guided: { moves: number; finished: boolean; at: string | null } | null;
  game: { result: string; color: 'white' | 'black'; at: string | null } | null;
}

export interface Repertoire { id: string; name: string; rootLine: string[] }

const DAY = 86_400_000;
const WINDOW = 14 * DAY;

/** "Today", "Yesterday", "On Monday" (this week), else null: older facts are not repeated. */
export function dayWord(dayIso: string, now: Date): string | null {
  const day = Date.parse(`${dayIso.slice(0, 10)}T00:00:00Z`);
  const today = Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`);
  const ago = Math.round((today - day) / DAY);
  if (ago === 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  if (ago > 1 && ago < 7) return `On ${new Date(day).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })}`;
  return null;
}

/** The last move of `moves` (UCI from the start position) as "9.Ne5" or "9...Nf6"; null if a move does not play. */
export function lastMoveLabel(moves: string[]): string | null {
  if (moves.length === 0) return null;
  const pos = Chess.default();
  let san = '';
  for (let i = 0; i < moves.length; i++) {
    const move = parseUci(moves[i]);
    if (!move || !pos.isLegal(move)) return null;
    if (i === moves.length - 1) san = makeSan(pos, move);
    pos.play(move);
  }
  const ply = moves.length - 1;
  const number = Math.floor(ply / 2) + 1;
  return ply % 2 === 0 ? `${number}.${san}` : `${number}...${san}`;
}

function greetingTime(now: Date): string {
  const h = now.getHours();
  return h < 12 ? 'Good morning.' : h < 18 ? 'Good afternoon.' : 'Good evening.';
}

function puzzleSentence(p: NonNullable<LastActivityRead['puzzles']>, now: Date): string | null {
  const when = dayWord(p.day, now);
  if (!when || p.attempted === 0) return null;
  const n = (k: number) => `${k} ${k === 1 ? 'puzzle' : 'puzzles'}`;
  if (p.solved === 0) return `${when} you tried ${n(p.attempted)}.`;
  if (p.solved === p.attempted) return `${when} you solved ${n(p.solved)}.`;
  return `${when} you solved ${p.solved} of ${n(p.attempted)}.`;
}

const recent = (at: string | null, now: Date) => at !== null && now.getTime() - Date.parse(at) < WINDOW;

export function composeYourDay(
  allowance: AllowanceRead,
  activity: LastActivityRead | null,
  repertoires: Repertoire[],
  options: { now: Date; name?: string; premiumPrice: string | null },
): YourDayData & { member: boolean } {
  const { now } = options;
  const rep = (id: string) => repertoires.find((r) => r.id === id);
  const facts: string[] = [];
  let continueTo: YourDayData['continueTo'];

  if (activity?.puzzles) {
    const s = puzzleSentence(activity.puzzles, now);
    if (s) facts.push(s);
  }
  const opening = activity?.opening;
  if (opening && opening.resumable && recent(opening.at, now) && rep(opening.repertoireId)) {
    const r = rep(opening.repertoireId)!;
    const move = lastMoveLabel([...r.rootLine, ...opening.line]);
    facts.push(move ? `You stopped the ${r.name} at ${move}.` : `You paused your ${r.name} training.`);
    continueTo = { label: r.name, sub: move ? `You stopped at ${move}` : 'Your paused training', href: `/openings?repertoire=${encodeURIComponent(r.id)}&mode=train` };
  } else if (activity?.learning && recent(activity.learning.at, now) && rep(activity.learning.repertoireId)) {
    const r = rep(activity.learning.repertoireId)!;
    facts.push(`You were learning the ${r.name}.`);
    continueTo = { label: r.name, sub: 'The line you were learning', href: `/openings?repertoire=${encodeURIComponent(r.id)}` };
  }
  const greeting = facts.length ? `${greetingTime(now)} ${facts.slice(0, 2).join(' ')}` : `${greetingTime(now)} Welcome back.`;

  const f = allowance.features ?? {};
  const count = (key: string, label?: string) => {
    const v = f[key];
    if (!v) return null;
    if (key === 'opening_variation' && v.started) return { label, text: "Continue today's line" };
    return { label, left: v.left, limit: v.limit };
  };
  const tile = (title: string, href: string, rows: Array<ReturnType<typeof count>>): DayTile | null => {
    const kept = rows.filter((r): r is NonNullable<typeof r> => r !== null);
    return kept.length ? { title, href, rows: kept } : null;
  };
  const member = allowance.member === true;
  const tiles = member ? [] : [
    tile('Puzzles', '/puzzles', [count('puzzle')]),
    tile('Guided game', '/play', [count('guided_game')]),
    tile('Openings', '/openings', [count('opening_variation', 'New line'), count('opening_session', 'Training')]),
    tile('Explanations', '/explain', [count('puzzle_explanation', 'Puzzles'), count('explain_position', 'Positions')]),
    tile('Your games', '/analysis', [count('game_report', 'Report'), count('game_puzzles', 'Puzzles from games')]),
    tile('Champion Challenge', '/champion-challenge', [count('challenge_session')]),
  ].filter((t): t is DayTile => t !== null);

  return { member, name: options.name, greeting, continueTo, tiles, premiumPrice: options.premiumPrice ?? '' };
}

/** Both reads with the player's identity; null when either fails (the page then shows the first-visit hero). */
export async function loadYourDay(): Promise<{ allowance: AllowanceRead; activity: LastActivityRead | null; repertoires: Repertoire[] } | null> {
  const [{ default: env }, { getRequestHeaders }] = await Promise.all([
    import('@/config/env'),
    import('@/features/auth/utils/getAuthToken'),
  ]);
  const headers = await getRequestHeaders();
  const read = async <T,>(path: string): Promise<T> => {
    const res = await fetch(`${env.apiBaseUrl}${path}`, { headers });
    const json = await res.json();
    if (!res.ok || !json?.success) throw new Error(`${path}: ${res.status}`);
    return json.data as T;
  };
  try {
    const [allowance, activity] = await Promise.all([
      read<AllowanceRead>('/api/allowance'),
      read<LastActivityRead | null>('/api/me/last-activity'),
    ]);
    if (!allowance?.identified) return null;
    let repertoires: Repertoire[] = [];
    if (activity?.opening || activity?.learning) {
      const { fetchRepertoires } = await import('@/features/openings/services/openingsApi');
      repertoires = await fetchRepertoires().catch(() => []);
    }
    return { allowance, activity, repertoires };
  } catch {
    return null;
  }
}
