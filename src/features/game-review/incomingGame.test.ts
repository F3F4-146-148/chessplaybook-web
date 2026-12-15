import { afterEach, describe, expect, it, vi } from 'vitest';
import { captureIncomingGame, settleIncomingGame, takeIncomingGame } from './incomingGame';
import { readHandedGame } from './useGameImport';

const FINISHED = '[White "Anna"]\n[Black "Ben"]\n[Result "1-0"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0';
const IN_PLAY = '[White "Anna"]\n[Black "Ben"]\n[Result "*"]\n\n1. e4 e5 2. Bc4 Nc6 *';

function loc(path: string, hash: string): Location {
  return { pathname: path, search: '', hash } as Location;
}

afterEach(() => { settleIncomingGame(); vi.restoreAllMocks(); });

describe('captureIncomingGame (#901)', () => {
  it('keeps the PGN and removes the fragment from the address', () => {
    const replace = vi.spyOn(window.history, 'replaceState');
    expect(captureIncomingGame(loc('/game-review/game', `#pgn=${encodeURIComponent(FINISHED)}`))).toBe(true);
    expect(replace).toHaveBeenCalledWith(window.history.state, '', '/game-review/game');
    expect(takeIncomingGame()).toBe(FINISHED);
    /* Still there until the page settles it (React dev mode runs the initialiser twice). */
    expect(takeIncomingGame()).toBe(FINISHED);
    settleIncomingGame();
    expect(takeIncomingGame()).toBeNull();
  });

  it('leaves other pages and other fragments alone', () => {
    expect(captureIncomingGame(loc('/analysis', '#pgn=1.e4'))).toBe(false);
    expect(captureIncomingGame(loc('/game-review/game', '#move=3'))).toBe(false);
    expect(takeIncomingGame()).toBeNull();
  });

  it('keeps a broken encoding as an empty game, so the page can say so', () => {
    expect(captureIncomingGame(loc('/game-review/game', '#pgn=%E0%A4%A'))).toBe(true);
    expect(takeIncomingGame()).toBe('');
  });
});

describe('readHandedGame (#901)', () => {
  it('opens a finished game as the extension source', () => {
    const r = readHandedGame(FINISHED);
    expect('game' in r && r.game.source).toBe('extension');
    expect('game' in r && r.game.metadata.white).toBe('Anna');
  });

  it('refuses a game still in play', () => {
    const r = readHandedGame(IN_PLAY);
    expect('reason' in r && r.reason).toBe('no_result');
  });

  it('refuses an empty or unreadable game', () => {
    const a = readHandedGame('');
    expect('reason' in a && a.reason).toBe('empty');
    const b = readHandedGame('1. e4 e5 2. Ke3 Ke6 1-0');
    expect('reason' in b && b.reason).toBe('unreadable');
  });
});
