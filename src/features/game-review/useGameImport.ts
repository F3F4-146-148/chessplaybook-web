/**
 * Reading a game for the review (#761): a pasted PGN, a Lichess or Chess.com game link, a .pgn file, or a FEN.
 *
 * ONE COPY for the landing page (/game-review) and the review's "Review another game" box (/game-review/game), so
 * the two read the same inputs and say the same things when one cannot be read (Fable, 2026-12-08).
 *
 * A FEN is a position, not a game: it has no moves to review, so it opens the analysis board, as /analysis's own
 * box does. The caller decides what happens with a game (`onGame`); a link's fetch keeps the current game until
 * the new one has been read (Codex: never replace a game with a failed fetch).
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { viewLink } from '@/app/viewState';
import { makeFen } from 'chessops/fen';
import { positionFromFen } from '@/components/chess/chessLogic';
import { logGA4Event } from '@/services/analytics';
import {
  type GameMetadata, extractMetadataFromPgn, validatePgn, extractFirstGame,
  parseLichessUrl, parseChessComUrl, fetchLichessPgn, fetchChessComPgn,
} from '@/features/analysis/gameImport';

/* `lichess_user` and `chesscom_user`: picked from the player's last games by username (#897). */
/* `saved`: reopened from the player's saved games (#898). */
/* `extension`: handed in by a link (#901), the browser extension's button. */
export type ImportSource = 'pgn' | 'lichess' | 'chesscom' | 'file' | 'fen' | 'lichess_user' | 'chesscom_user' | 'saved' | 'extension';

export interface ImportedGame {
  pgn: string;
  metadata: GameMetadata;
  source: ImportSource;
  /** #898: the saved game this is (reopened from Saved games), so the move left is kept as it changes. */
  savedId?: string;
  /** #898: half-moves played to open on (the move left). */
  startPly?: number;
}

const RESULTS = new Set(['1-0', '0-1', '1/2-1/2']);

/**
 * A game handed in by a link (#901, the browser extension): a legal game WITH A RESULT, or the reason it is refused.
 * The result is the fair-play guard: a game still in play has none (`*`), and it is never reviewed (the extension
 * checks it too; this is the second guard).
 */
export type HandedRefusal = 'unreadable' | 'no_result' | 'empty';

export function readHandedGame(text: string): { game: ImportedGame } | { error: string; reason: HandedRefusal } {
  const first = extractFirstGame(text.trim());
  if (!first) return { error: 'The game did not arrive. Copy its PGN and paste it here.', reason: 'empty' };
  const valid = validatePgn(first);
  if (!valid.valid) return { error: 'We could not read that game. Copy its PGN and paste it here.', reason: 'unreadable' };
  const metadata = extractMetadataFromPgn(first);
  const ending = /(1-0|0-1|1\/2-1\/2|\*)\s*$/.exec(first)?.[1];
  if (!RESULTS.has(metadata.result ?? '') && !RESULTS.has(ending ?? '')) {
    return { error: 'That game has no result yet. A game is reviewed once it has finished.', reason: 'no_result' };
  }
  return { game: { pgn: first, metadata, source: 'extension' } };
}

/** A bare username (#897): what the paste box hands to My recent games instead of reading it as a game. */
const USERNAME = /^[A-Za-z0-9_-]{2,30}$/;

export function useGameImport(
  onGame: (game: ImportedGame) => void, onUsername?: (name: string) => void, initialError?: string | null,
) {
  const navigate = useNavigate();
  const [input, setInputState] = useState('');
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [loading, setLoading] = useState(false);

  const setInput = (value: string) => { setInputState(value); setError(null); };

  const fromPgnText = (text: string, source: ImportSource) => {
    const first = extractFirstGame(text);
    const valid = validatePgn(first);
    if (!valid.valid) {
      setError(valid.error || 'That is not a game we can read. Check the PGN and paste it again.');
      return;
    }
    logGA4Event({ name: 'game_review_submitted', params: { source } });
    onGame({ pgn: first, metadata: extractMetadataFromPgn(first), source });
  };

  const submit = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      setError('Paste a PGN or a game link first.');
      return;
    }
    setError(null);

    /* A position, not a game: the analysis board takes it (as /analysis's own box does). */
    if (!trimmed.includes('\n') && trimmed.includes('/') && !/chess\.com|lichess\.org/.test(trimmed)) {
      const position = positionFromFen(trimmed);
      if (position) {
        logGA4Event({ name: 'game_review_submitted', params: { source: 'fen' } });
        navigate(viewLink('/analysis', { fen: makeFen(position.chess.toSetup()), orientation: position.turnColor }));
        return;
      }
    }

    const lichessId = parseLichessUrl(trimmed);
    const chessCom = lichessId ? null : parseChessComUrl(trimmed);
    if (lichessId || chessCom) {
      setLoading(true);
      try {
        const pgn = lichessId
          ? await fetchLichessPgn(lichessId)
          : await fetchChessComPgn(chessCom!.id, chessCom!.type);
        fromPgnText(pgn, lichessId ? 'lichess' : 'chesscom');
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Could not load that game. Try pasting its PGN.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (onUsername && USERNAME.test(trimmed)) {
      setInputState('');
      onUsername(trimmed);
      return;
    }

    fromPgnText(trimmed, 'pgn');
  };

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result;
      if (typeof text === 'string' && text.trim()) fromPgnText(text, 'file');
      else setError('That file is empty.');
    };
    reader.readAsText(file);
  };

  /** A saved game reopened (#898): read as a pasted one, on the move left. */
  const openSaved = (saved: { id: string; pgn: string; lastPly: number }) => {
    const first = extractFirstGame(saved.pgn);
    logGA4Event({ name: 'game_review_submitted', params: { source: 'saved' } });
    onGame({ pgn: first, metadata: extractMetadataFromPgn(first), source: 'saved', savedId: saved.id, startPly: saved.lastPly });
  };

  /** A game picked from the player's last games (#897): read as a pasted one. */
  const pick = (pgn: string, site: 'lichess' | 'chesscom') => fromPgnText(pgn, site === 'lichess' ? 'lichess_user' : 'chesscom_user');

  return { input, setInput, error, loading, submit, readFile, pick, openSaved };
}
