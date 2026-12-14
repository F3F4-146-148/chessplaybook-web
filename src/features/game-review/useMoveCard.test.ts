import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ answers: [] as unknown[], events: [] as unknown[] }));
vi.mock('./moveCardApi', () => ({ fetchMoveCard: () => Promise.resolve(calls.answers.shift()) }));
vi.mock('@/services/analytics', () => ({ logGA4Event: (e: unknown) => { calls.events.push(e); } }));
vi.mock('@/services/AnalysisService', () => ({ analysisService: { searchScore: () => Promise.resolve(null) } }));

const { useMoveCard } = await import('./useMoveCard');

const CARD = { stage: 'opening', played: [], allowed: null, better: null };
const classified = { classification: 'best', isBestMove: true, bestMove: '', evalAfter: 0 } as never;
// One moves array for every render, as the page passes one (a new array each render would restart the request).
const MOVES = ['e2e4'];
const render = () => renderHook(() => useMoveCard({ ply: 0, moves: MOVES, classified, fenAfter: 'x', enabled: true }));
const settle = async () => { await act(async () => { await vi.runAllTimersAsync(); }); };

describe('the move card asks once more when it fails (owner, 2026-12-14)', () => {
  beforeEach(() => { vi.useFakeTimers(); calls.answers.length = 0; calls.events.length = 0; vi.spyOn(console, 'warn').mockImplementation(() => {}); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it('a first failure, then the card: shown, and recorded as recovered with the first reason', async () => {
    calls.answers.push({ error: 'network' }, { card: CARD });
    const h = render();
    await settle();
    expect(h.result.current).toEqual({ status: 'ready', card: CARD });
    expect(calls.events).toEqual([{ name: 'review_card_failed', params: { kind: 'recovered', error_name: 'network' } }]);
  });

  it('two failures: the card says it could not be loaded, recorded as failed', async () => {
    calls.answers.push({ error: 'http_503' }, { error: 'http_503' });
    const h = render();
    await settle();
    expect(h.result.current).toEqual({ status: 'error' });
    expect(calls.events).toEqual([{ name: 'review_card_failed', params: { kind: 'failed', error_name: 'http_503' } }]);
  });

  it('a card at the first try records nothing', async () => {
    calls.answers.push({ card: CARD });
    const h = render();
    await settle();
    expect(h.result.current.status).toBe('ready');
    expect(calls.events).toEqual([]);
  });
});
