/**
 * Saved games (#898): the server's /api/saved-games, for a guest or an account (the request headers carry either).
 * Free up to 20 games, Premium unlimited: a save past the free plan's 20 answers `limit`, never throws.
 */
import env from '@/config/env';
import { getRequestHeaders } from '@/features/auth/utils/getAuthToken';

export interface SavedCollection { id: string; name: string; games: number }
export interface SavedGameSummary {
  id: string;
  collectionId: string;
  white: string | null;
  black: string | null;
  result: string | null;
  playedOn: string | null;
  event: string | null;
  source: string;
  /** Half-moves played at the move left (0: the starting position). */
  lastPly: number;
  savedAt: string;
  openedAt: string | null;
}
export interface SavedGamesList { collections: SavedCollection[]; games: SavedGameSummary[]; limit: number | null; used: number }
export type SaveSource = 'pgn' | 'file' | 'lichess' | 'chesscom' | 'lichess_user' | 'chesscom_user' | 'analysis' | 'play' | 'other';

const BASE = () => `${env.apiBaseUrl}/api/saved-games`;

async function call<T>(path: string, init: RequestInit = {}): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  try {
    const headers = { ...(await getRequestHeaders()), ...(init.body ? { 'Content-Type': 'application/json' } : {}) };
    const res = await fetch(`${BASE()}${path}`, { ...init, headers });
    const body = await res.json().catch(() => null);
    if (!res.ok) return { ok: false, status: res.status, error: body?.error ?? 'failed' };
    return { ok: true, data: (body?.data ?? {}) as T };
  } catch {
    return { ok: false, status: 0, error: 'unreachable' };
  }
}

/* The list, kept for the tab, so the Save menu and the Saved games tab do not ask twice. */
let cached: SavedGamesList | null = null;
const listeners = new Set<(list: SavedGamesList) => void>();
export function onSavedGamesChange(listener: (list: SavedGamesList) => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export async function loadSavedGames(fresh = false): Promise<SavedGamesList | null> {
  if (cached && !fresh) return cached;
  const r = await call<SavedGamesList>('');
  if (!r.ok) return null;
  cached = r.data;
  listeners.forEach((l) => l(r.data));
  return r.data;
}

export async function saveGame(body: { pgn: string; source: SaveSource; collectionId?: string; collectionName?: string; lastPly?: number }) {
  const r = await call<{ id: string; collectionId: string; existing: boolean }>('', { method: 'POST', body: JSON.stringify(body) });
  if (r.ok || (r.ok === false && r.status === 402)) void loadSavedGames(true);
  return r;
}

export async function openSavedGame(id: string) {
  return call<{ game: SavedGameSummary & { pgn: string } }>(`/${encodeURIComponent(id)}`);
}

export async function updateSavedGame(id: string, change: { lastPly?: number; collectionId?: string }) {
  const r = await call<unknown>(`/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(change) });
  if (r.ok && change.collectionId) void loadSavedGames(true);
  return r;
}

export async function deleteSavedGame(id: string) {
  const r = await call<unknown>(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (r.ok) void loadSavedGames(true);
  return r;
}

/** The collection a new save goes into: the one used last in this browser. */
const LAST_COLLECTION = 'cp_saved_collection';
export function lastCollectionId(): string | null {
  try { return localStorage.getItem(LAST_COLLECTION); } catch { return null; }
}
export function rememberCollection(id: string): void {
  try { localStorage.setItem(LAST_COLLECTION, id); } catch { /* private mode */ }
}

export async function createCollection(name: string) {
  const r = await call<{ id: string }>('/collections', { method: 'POST', body: JSON.stringify({ name }) });
  if (r.ok) void loadSavedGames(true);
  return r;
}

export async function renameCollection(id: string, name: string) {
  const r = await call<unknown>(`/collections/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ name }) });
  if (r.ok) void loadSavedGames(true);
  return r;
}

/** `withGames`: the collection's games go too (the page asks first, naming the count). */
export async function deleteCollection(id: string, withGames: boolean) {
  const r = await call<unknown>(`/collections/${encodeURIComponent(id)}?games=${withGames ? 1 : 0}`, { method: 'DELETE' });
  if (r.ok) void loadSavedGames(true);
  return r;
}
