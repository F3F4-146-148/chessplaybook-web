import { create } from 'zustand';

/**
 * Game state store for Play vs Computer.
 * Manages board position, move history, clock, and game lifecycle.
 *
 * Convention:
 * - Store files live in features/{name}/stores/
 * - One store per major state domain (game, settings, etc.)
 * - Use selectors to avoid unnecessary re-renders:
 *     const fen = usePlayGameStore(s => s.fen);
 * - Actions are defined inside the store, not as separate functions
 */

export type GameStatus = 'idle' | 'playing' | 'ended';
export type GameResult = 'white' | 'black' | 'draw' | null;

interface PlayGameState {
  // State
  fen: string;
  moves: string[];
  status: GameStatus;
  result: GameResult;
  playerColor: 'white' | 'black';
  isPlayerTurn: boolean;
  /**
   * How many games have started, in the same update as the status: Resign and play again ends a game and starts the
   * next in one press, so the status stays "playing" and only this count says a new game began (#857 follow-up).
   */
  started: number;

  // Actions
  startGame: (playerColor: 'white' | 'black') => void;
  makeMove: (move: string, newFen: string) => void;
  endGame: (result: GameResult) => void;
  /** #428 B2: take back the last `plies` moves; `fen` is the position they leave (the hook replays it). */
  takeBack: (plies: number, fen: string) => void;
  reset: () => void;
}

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const usePlayGameStore = create<PlayGameState>()((set) => ({
  fen: INITIAL_FEN,
  moves: [],
  status: 'idle',
  result: null,
  playerColor: 'white',
  isPlayerTurn: true,
  started: 0,

  startGame: (playerColor) => set((state) => ({
    fen: INITIAL_FEN,
    moves: [],
    status: 'playing',
    result: null,
    playerColor,
    isPlayerTurn: playerColor === 'white',
    started: state.started + 1,
  })),

  makeMove: (move, newFen) => set((state) => ({
    fen: newFen,
    moves: [...state.moves, move],
    isPlayerTurn: !state.isPlayerTurn,
  })),

  endGame: (result) => set({
    status: 'ended',
    result,
  }),

  takeBack: (plies, fen) => set((state) => ({
    fen,
    moves: state.moves.slice(0, Math.max(0, state.moves.length - plies)),
    isPlayerTurn: plies % 2 === 1 ? !state.isPlayerTurn : state.isPlayerTurn,
  })),

  reset: () => set({
    fen: INITIAL_FEN,
    moves: [],
    status: 'idle',
    result: null,
    isPlayerTurn: true,
  }),
}));
