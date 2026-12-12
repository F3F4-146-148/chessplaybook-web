/**
 * A champion's story as content (#654, analysis v2 sections 4-6): chapters of his life and famous games told move by
 * move. Written text (our own words, every fact from two independent sources, listed in `sources`); nothing here asks
 * the engine or the API, so a built page is the whole page.
 */
import type { BoardMarks } from '@/components/chess/MarkedBoard';

/** A game in the champion's list (/api/players/:slug/games), opened in the viewer after `ply` half-moves. */
export interface GameRef {
  /** The game's id: it opens over his games list, /champions/:slug/games?game=<id> (2026-12-10). */
  id: number;
  ply?: number;
  /** "Fischer - Spassky, Reykjavik 1972, game 6". */
  label: string;
}

export type StoryBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  /** A board in the text, the paragraphs wrapping around it; `game` opens that moment in the viewer. */
  | { kind: 'board'; marks: BoardMarks; caption: string; game?: GameRef }
  | { kind: 'quote'; text: string; who: string; source: string }
  /** A line that opens another page of the site (a recap, an article), e.g. Sindarov's Candidates chapter. */
  | { kind: 'link'; text: string; to: string }
  /**
   * A picture of the time: a photo whose licence allows it (Commons, an archive), or a drawing made from one. `credit`
   * is shown under it (author, licence, where it came from); `drawn` marks a drawing ("Drawing after a photo by ...").
   */
  | { kind: 'photo'; src: string; srcSet?: string; alt: string; caption: string; credit: string; width: number; height: number; drawn?: boolean };

export interface Source {
  label: string;
  url?: string;
}

export interface Chapter {
  slug: string;
  number: number;
  title: string;
  years: string;
  /** One line for the chapter list. */
  summary: string;
  /** The picture behind the title: an AI-generated illustration (labelled so on the page) or a photo (`artCredit`). */
  art?: string;
  /** When `art` is a photo: its credit, shown where an illustration says "AI-generated illustration" (Carlsen, D8). */
  artCredit?: string;
  blocks: StoryBlock[];
  games: GameRef[];
  /** Told games of this chapter (their slugs). */
  famous?: string[];
  sources: Source[];
  reviewed: string;
}

export interface ToldGame {
  slug: string;
  title: string;
  /** "Reykjavik 1972, game 6". */
  occasion: string;
  /** The card's players when the surname is not the last word (Wei Yi). */
  cardWho?: string;
  white: string;
  black: string;
  result: string;
  /** The game, moves only (scores are not protected); our list's index for "the whole game in the viewer". */
  pgn: string;
  game: GameRef;
  orientation: 'white' | 'black';
  /** The story before the board. */
  blocks: StoryBlock[];
  /** Our notes, by half-moves played (the position after that move): our own analysis, never a book's notes. */
  notes: Record<number, string>;
  /** The moments to jump to: half-moves played and a short name. */
  moments: Array<{ ply: number; name: string }>;
  chapter?: string;
  sources: Source[];
  reviewed: string;
}
