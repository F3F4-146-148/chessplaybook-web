import type { Player, PlayersMap } from '@/types/chess';
import { CHAMPION_ROSTER } from '@/features/champions/championRoster';

/** One champion's gallery card: the site's own roster, bundled (prerender plan D3). */
export interface Champion {
  name: string;
  fullName: string;
  imagePath: string;
  championshipYears: string;
  biography: string;
}

export const parseChampions = (data: PlayersMap): Champion[] =>
  Object.entries(data).map(([name, info]: [string, Player]) => ({
    name,
    fullName: info.fullName,
    imagePath: info.imagePath,
    championshipYears: info.championshipYears,
    biography: info.biography,
  }));

/** The 18 cards, in the roster's order. Shared by `/champions/list` (and `/champions` until it redirects there). */
export const CHAMPION_GALLERY: Champion[] = parseChampions(CHAMPION_ROSTER);

export const galleryGridClass = 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4';
