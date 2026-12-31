import { TATA_STEEL_CHESS_INDIA } from './data/tata-steel-chess-india.ts';
import type { ChessEvent } from './eventTypes';

/** Every event with a page at /events/<slug>. */
export const EVENTS: ChessEvent[] = [TATA_STEEL_CHESS_INDIA];
export const eventBySlug = (slug: string | undefined) => EVENTS.find((e) => e.slug === slug);
export const eventPath = (e: Pick<ChessEvent, 'slug'>) => `/events/${e.slug}`;
