/**
 * The box a game is pasted or uploaded into (#761): on /game-review and in the review's "Review another game".
 * One component, so the two never drift (Fable, 2026-12-08). `idPrefix` keeps the ids unique when the landing's
 * probe and the review's are on screen in turn.
 */
import { useEffect, useRef, type ChangeEvent } from 'react';
import { BarChart3, Upload, Loader2 } from 'lucide-react';
import { useGameImport, type ImportedGame } from './useGameImport';

export function ImportBox({
  onGame, idPrefix = 'game-review', autoFocus = false, rows = 4, extra,
}: {
  onGame: (game: ImportedGame) => void;
  idPrefix?: string;
  autoFocus?: boolean;
  rows?: number;
  /** A further button beside the two (the review's Cancel). */
  extra?: React.ReactNode;
}) {
  const { input, setInput, error, loading, submit, readFile } = useGameImport(onGame);
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  /* After the frame: a panel that opens around the box (OnePanelOverlay) moves focus to its close button in its own
     effect, which runs after this one; the box is where the reader types, so it takes focus last. */
  useEffect(() => {
    if (!autoFocus) return;
    const id = requestAnimationFrame(() => areaRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [autoFocus]);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) readFile(file);
  };

  return (
    <>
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
          {loading ? 'Loading the game' : 'Review my game'}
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
