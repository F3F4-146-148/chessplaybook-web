import { beforeEach, describe, expect, it, vi } from 'vitest';

const fetchTournamentInfo = vi.fn();
vi.mock('@/services/LichessTournamentService', () => ({ lichessTournamentService: { fetchTournamentInfo } }));

const round = (name: string, finished: boolean) => ({ id: name, name, slug: name, finished, startsAt: 0, url: '' });

describe('refreshFinishedGames', () => {
  beforeEach(() => {
    vi.resetModules();
    fetchTournamentInfo.mockReset();
  });

  it("records Lichess's finished rounds, so the calendar stops calling game 8 live", async () => {
    const { refreshFinishedGames } = await import('./finishedGames');
    const { calendarState } = await import('./match');
    const afterTheDraw = new Date('2026-12-03T18:00:00Z');
    expect(calendarState(afterTheDraw).liveNow).toBe(true);

    fetchTournamentInfo.mockResolvedValue({ rounds: [round('Game 7', true), round('Game 8', true), round('Game 9', false)] });
    expect(await refreshFinishedGames()).toBe(true);
    expect(calendarState(afterTheDraw).liveNow).toBe(false);
    // Nothing new the second time: the caller does not work its state out again.
    expect(await refreshFinishedGames()).toBe(false);
  });

  it('a round not finished keeps the game live', async () => {
    const { refreshFinishedGames } = await import('./finishedGames');
    const { calendarState } = await import('./match');
    fetchTournamentInfo.mockResolvedValue({ rounds: [round('Game 8', false)] });
    expect(await refreshFinishedGames()).toBe(false);
    expect(calendarState(new Date('2026-12-03T16:00:00Z')).liveNow).toBe(true);
  });

  it('a failed read changes nothing', async () => {
    const { refreshFinishedGames } = await import('./finishedGames');
    const { calendarState } = await import('./match');
    fetchTournamentInfo.mockRejectedValue(new Error('offline'));
    expect(await refreshFinishedGames()).toBe(false);
    expect(calendarState(new Date('2026-12-03T16:00:00Z')).liveNow).toBe(true);
  });

  it('endLiveWithResult asks nothing outside the live window', async () => {
    const { endLiveWithResult } = await import('./finishedGames');
    const recheck = vi.fn();
    endLiveWithResult(false, recheck);
    await Promise.resolve();
    expect(fetchTournamentInfo).not.toHaveBeenCalled();
    expect(recheck).not.toHaveBeenCalled();
  });

  it('endLiveWithResult rechecks once the game turns finished', async () => {
    const { endLiveWithResult } = await import('./finishedGames');
    fetchTournamentInfo.mockResolvedValue({ rounds: [round('Game 8', true)] });
    const recheck = vi.fn();
    endLiveWithResult(true, recheck);
    await vi.waitFor(() => expect(recheck).toHaveBeenCalledTimes(1));
  });
});
