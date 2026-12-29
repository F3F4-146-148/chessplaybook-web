/**
 * The box a game is pasted or uploaded into (#761): on /game-review and in the review's "Review another game".
 * One component, so the two never drift (Fable, 2026-12-08). `idPrefix` keeps the ids unique when the landing's
 * probe and the review's are on screen in turn.
 *
 * Two ways in (#897): pick one of the player's last 20 games by username, or paste or upload a game. My recent games
 * comes first and is the default (owner, 2026-12-13: he typed his username in the paste box and nothing happened);
 * a bare username typed in the paste box moves to it, filled in. /game-review always opens on My recent games (the
 * page is built into its HTML, so its first look cannot depend on this browser's storage); "Review another game"
 * opens on the way used last, with the list already shown.
 */
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { BarChart3, Upload, Loader2 } from 'lucide-react';
import { SteadyLabel } from '@/components/ui/steady-label';
import { useGameImport, type ImportedGame } from './useGameImport';
import { PlayerGamesPicker } from './PlayerGamesPicker';
import type { Player } from './playerSite';
import { SavedGamesList } from '@/features/saved-games/SavedGamesList';

type Way = 'paste' | 'mine' | 'saved';
const WAY_KEY = 'cp_import_way';
const rememberedWay = (): Way => {
  try { const w = localStorage.getItem(WAY_KEY); return w === 'paste' || w === 'saved' ? w : 'mine'; } catch { return 'mine'; }
};

export function ImportBox({
  onGame, idPrefix = 'game-review', autoFocus = false, rows = 4, extra, rememberWay = false, initialError = null, initialPlayer = null,
}: {
  onGame: (game: ImportedGame) => void;
  idPrefix?: string;
  autoFocus?: boolean;
  rows?: number;
  /** A further button beside the two (the review's Cancel). */
  extra?: React.ReactNode;
  /** Open on the way used last (the review's "Review another game"); else always My recent games. */
  rememberWay?: boolean;
  /** #901: why a game handed in by a link was refused; the box opens on Paste a game with it, the reader's way on. */
  initialError?: string | null;
  /** A player asked for on the home page (#1319): their games are shown at once. */
  initialPlayer?: Player | null;
}) {
  const [way, setWayState] = useState<Way>(() => (initialError ? 'paste' : rememberWay ? rememberedWay() : 'mine'));
  /* A username typed in the paste box: carried to My recent games (the picker is keyed on it, so it starts filled). */
  const [typedUsername, setTypedUsername] = useState<string | null>(null);
  /* The way is remembered when a game is OPENED by it, not when a tab is pressed (owner, 2026-12-13: a game picked
     on the default tab saved nothing, so an older "Paste a game" came back in Review another game). */
  const opened = (game: ImportedGame) => {
    const used: Way = game.source === 'saved' ? 'saved' : game.source === 'lichess_user' || game.source === 'chesscom_user' ? 'mine' : 'paste';
    try { localStorage.setItem(WAY_KEY, used); } catch { /* private mode */ }
    onGame(game);
  };
  const { input, setInput, error, loading, submit, readFile, pick, openSaved } = useGameImport(opened, (name) => {
    setTypedUsername(name);
    setWay('mine');
  }, initialError);
  const setWay = (w: Way) => setWayState(w);
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  /* After the frame: a panel that opens around the box (OnePanelOverlay) moves focus to its close button in its own
     effect, which runs after this one; the box is where the reader types, so it takes focus last. */
  useEffect(() => {
    if (!autoFocus || way !== 'paste') return;
    const id = requestAnimationFrame(() => areaRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [autoFocus]);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) readFile(file);
  };

  const tabs = (
    <div className="import-tabs" role="tablist" aria-label="How to bring your game">
      {([['mine', 'Recent games'], ['saved', 'Saved games'], ['paste', 'Paste a game']] as const).map(([w, label]) => (
        <button key={w} type="button" role="tab" id={`${idPrefix}-tab-${w}`} aria-selected={way === w} className={`import-tab${way === w ? ' is-on' : ''}`} onClick={() => setWay(w)}>
          {label}
        </button>
      ))}
    </div>
  );

  if (way === 'saved') {
    return (
      <>
        {tabs}
        <div id={`${idPrefix}-panel`} role="tabpanel" aria-labelledby={`${idPrefix}-tab-saved`}>
          <SavedGamesList surface="game_review" onOpen={openSaved} />
        </div>
        {extra && <div className="game-review-actions">{extra}</div>}
      </>
    );
  }

  if (way === 'mine') {
    return (
      <>
        {tabs}
        <div id={`${idPrefix}-panel`} role="tabpanel" aria-labelledby={`${idPrefix}-tab-mine`}>
          <PlayerGamesPicker key={typedUsername ?? ''} idPrefix={idPrefix} surface="game_review" autoShow={rememberWay && !typedUsername}
            autoFocus={autoFocus || !!typedUsername} initialUsername={typedUsername} initialPlayer={typedUsername ? null : initialPlayer} example={!rememberWay} onPick={(g) => pick(g.pgn, g.site)} />
        </div>
        {extra && <div className="game-review-actions">{extra}</div>}
      </>
    );
  }

  return (
    <>
      {tabs}
      <label htmlFor={`${idPrefix}-input`} className="sr-only">Paste a PGN, or a Chess.com or Lichess game link</label>
      <textarea
        ref={areaRef}
        id={`${idPrefix}-input`}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !input.includes('\n')) { e.preventDefault(); void submit(); } }}
        placeholder="Paste a PGN, or a Chess.com or Lichess game link"
        rows={rows}
        spellCheck={false}
        className="game-review-input"
        aria-describedby={error ? `${idPrefix}-error` : undefined}
      />
      <div className="game-review-actions">
        <button type="button" className="home-btn home-btn-gold" onClick={() => void submit()} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <BarChart3 className="h-4 w-4" aria-hidden />}
          <SteadyLabel all={['Loading the game', 'Review my game']}>{loading ? 'Loading the game' : 'Review my game'}</SteadyLabel>
        </button>
        <button type="button" className="home-btn home-btn-gold-line" onClick={() => fileRef.current?.click()} disabled={loading}>
          <Upload className="h-4 w-4" aria-hidden />
          Upload a PGN file
        </button>
        {extra}
        <input ref={fileRef} type="file" accept=".pgn,application/x-chess-pgn,text/plain" className="hidden" onChange={onFile} />
      </div>
      <p id={`${idPrefix}-error`} role="alert" className="game-review-error">{error ?? ''}</p>
    </>
  );
}
