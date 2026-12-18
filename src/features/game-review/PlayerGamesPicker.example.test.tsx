import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { EXAMPLE_PLAYER, PlayerGamesPicker, rememberedPlayer } from './PlayerGamesPicker';
import { shouldHydrate } from '@/app/hydrateCheck.js';

const field = () => screen.getByRole('textbox') as HTMLInputElement;
const chosen = (name: string) => screen.getByRole('radio', { name }).getAttribute('aria-checked') === 'true';
const open = (props = {}) => render(<PlayerGamesPicker idPrefix="t" surface="game_review" example onPick={() => {}} {...props} />);

describe('the example player on a first visit', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ games: [] }) })));
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('is filled in on Chess.com, and one press asks for the games', async () => {
    open();
    expect(field().value).toBe(EXAMPLE_PLAYER.username);
    expect(chosen('Chess.com')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Show games' }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith(expect.stringContaining(`/chesscom/${EXAMPLE_PLAYER.username}`)));
  });

  it('is selected by a press, so typing replaces it', () => {
    open();
    fireEvent.click(field());
    expect([field().selectionStart, field().selectionEnd]).toEqual([0, EXAMPLE_PLAYER.username.length]);
  });

  it('is cleared on the other site; a typed name is kept', () => {
    open();
    fireEvent.click(screen.getByRole('radio', { name: 'Lichess' }));
    expect(field().value).toBe('');
    fireEvent.change(field(), { target: { value: 'somebody' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Chess.com' }));
    expect(field().value).toBe('somebody');
  });

  it('gives way to the visitor\'s own name on the next visit', async () => {
    const first = open();
    fireEvent.click(screen.getByRole('radio', { name: 'Lichess' }));
    fireEvent.change(field(), { target: { value: 'somebody' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show games' }));
    await waitFor(() => expect(rememberedPlayer()).toEqual({ site: 'lichess', username: 'somebody' }));
    first.unmount();
    open();
    expect(field().value).toBe('somebody');
    expect(chosen('Lichess')).toBe(true);
    expect(shouldHydrate('', 'game-review', localStorage, '')).toBe(false);
  });

  it('stays out where it was not asked for, and behind a name typed in the paste box', () => {
    open({ example: false });
    expect(field().value).toBe('');
    cleanup();
    open({ initialUsername: 'somebody' });
    expect(field().value).toBe('somebody');
  });
});
