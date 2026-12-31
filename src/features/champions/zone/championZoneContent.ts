import type { Chapter, StoryBlock, ToldGame } from './story/types';
import type { RouteMetaKey } from '@/components/SeoHead';
import type { FischerEvent } from './content/fischer/events';
import type { CareerYear, FischerOpening } from './content/fischer/numbers';

/*
  WHAT A CHAMPION'S PAGE IS MADE OF (#654, Carlsen plan B0). The page (ChampionZonePage.tsx) is the same for every
  champion; everything that names him, counts his games or tells his story is here, one object per champion
  (content/<slug>/page.ts). The types of the events and numbers keep Fischer's names: they were his page's first.
*/
export type ChampionEvent = FischerEvent;
export type ChampionOpening = FischerOpening;
export type { CareerYear };

/** A painting at two sizes: the small file on phones, the large from 1024px wide. File names without `.webp`. */
export type ArtPair = [small: string, large: string];

export interface ChampionZoneContent {
  /** The URL slug: /champions/<slug>, his games list, his puzzles and the analytics' `champion`. */
  slug: string;
  /** His page's entry in route-meta.json (title, description, canonical). */
  routeKey: RouteMetaKey;
  /** His surname as the page says it in running text ("of the points to Fischer"). */
  name: string;
  /** The heading's two parts: the first plain, the second in the accent ("Bobby" "Fischer"). */
  heading: [first: string, second: string];
  /** His full name for the structured data and the breadcrumbs. */
  fullName: string;
  /** The paintings' folder under /assets/images/champions/ and each painting's pair. */
  art: { folder: string; hero: ArtPair; match: ArtPair; games: ArtPair; versus: ArtPair };
  /** The first screen. */
  hero: {
    eyebrow: string;
    lead: string;
    record: { year: string; value: string; label: string }[];
    /** The year line: each year opens the episode it belongs to; `current` is lit. */
    rail: { year: string; chapter: string }[];
    current: string;
    /** The link under the first screen. */
    more: string;
  };
  /** What the puzzle panel says under its title. */
  puzzleIntro: string;
  essay: { title: string; reviewed: string; blocks: StoryBlock[] };
  story: { title: string; chapters: Chapter[]; told: ToldGame[] };
  /** The told games' cards: each shown after this many half-moves (else at the end). */
  cardMoment: Record<string, number>;
  /** Games with no told page: the game `id` opens over his games list at `ply`. */
  played: { who: string; id: number; ply: number; when: string; what: string; fen: string; side: 'white' | 'black' }[];
  /** The banner between the story and the games. */
  match: { eyebrow: string; score: string; text: string; story: string; gamesQuery: string };
  /** His games in the collection, as the games API counts them. */
  gamesTotal: number;
  /** The third training card (the first two are his puzzles and the Champion Challenge). */
  play: { label: string; strong: string; muted: string; to: string; foot: string };
  /** `opponent` filters his games list (a substring of the opponent's name as the PGN spells it). */
  /** `initial`: no portrait (not a champion), the ring shows his initial. */
  versus: { name: string; opponent: string; w: number; d: number; l: number; initial?: boolean }[];
  versusNote: string;
  /** The versus section's label and its line under the title, when not "Against other champions" (Sindarov: no other champion has played him much). */
  versusLabel?: string;
  career: CareerYear[];
  openings: ChampionOpening[];
  events: ChampionEvent[];
  faq: { q: string; a: string }[];
  /** schema.org Person, without its @type. */
  person: Record<string, string>;
  /** A living champion's last event, first under the hero (Sindarov D5); updated after every event he plays. */
  latest?: {
    eyebrow: string; event: string; when: string; text: string;
    /** What he plays next, in the order of the dates, then what he does not play. */
    next?: { when: string; what: string; text: string; to?: string }[];
    /** His last result, after the dates. */
    result?: string;
    link: { to: string; label: string }; updated: string;
    sources?: { label: string; href: string }[];
  };
  prev: { to: string; portrait: string; ordinal: string; name: string };
  /** None for the latest champion. */
  next?: { to: string; portrait: string; ordinal: string; name: string };
}
