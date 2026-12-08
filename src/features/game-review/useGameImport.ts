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
import { makeFen } from 'chessops/fen';
import { positionFromFen } from '@/components/chess/chessLogic';
import { logGA4Event } from '@/services/analytics';
import {
  type GameMetadata, extractMetadataFromPgn, validatePgn, extractFirstGame,
  parseLichessUrl, parseChessComUrl, fetchLichessPgn, fetchChessComPgn,
} from '@/features/analysis/gameImport';

export type ImportSource = 'pgn' | 'lichess' | 'chesscom' | 'file' | 'fen';

export interface ImportedGame {
  pgn: string;
  metadata: GameMetadata;
  source: ImportSource;
}

export function useGameImport(onGame: (game: ImportedGame) => void) {
  const navigate = useNavigate();
  const [input, setInputState] = useState('');
  const [error, setError] = useState<string | null>(null);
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
        const params = new URLSearchParams({ fen: makeFen(position.chess.toSetup()), orientation: position.turnColor });
        navigate(`/analysis?${params.toString()}`);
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

  return { input, setInput, error, loading, submit, readFile };
}
