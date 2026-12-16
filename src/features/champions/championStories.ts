/**
 * THE CHAMPION STORIES (#654 D6, owner 2026-12-10): every champion with a page of his own, listed on /champions/stories
 * (the menu's "Champion stories"). A new story is a row here and a path in championPages.ts. The pictures are each
 * page's own hero, so a visitor who goes on to the page already holds it.
 */
export interface ChampionStory {
  /** Key in players_list.json, as the gallery names him. */
  name: string;
  fullName: string;
  to: string;
  reign: string;
  line: string;
  pic960: string;
  pic1600: string;
  /** Where the picture sits vertically on the homepage's wide card from 768px (default 30%). */
  homePicY?: string;
  /** The homepage card's own picture, when the page's hero does not suit the card (#998: his face in the card's right part). */
  homePic960?: string;
  homePic1600?: string;
}

/**
 * Where a link to a champion goes: his story when he has one, else his games (2026-12-12: the match recaps and hub
 * linked to no champion page, so a reader never found Sindarov's or Gukesh's games).
 */
export function championHref(name: string): { to: string; label: string } {
  const story = CHAMPION_STORIES.find((s) => s.name === name);
  return story ? { to: story.to, label: `${name}'s story` } : { to: `/champions/${name.toLowerCase()}/games`, label: `${name}'s games` };
}

export const CHAMPION_STORIES: ChampionStory[] = [
  {
    name: 'Carlsen',
    fullName: 'Magnus Carlsen',
    to: '/champions/carlsen',
    reign: 'World Champion 2013 to 2023',
    line: 'A grandmaster at thirteen, winner of all five of his title matches and number one since 2011. His life, his greatest games, and puzzles from them.',
    pic960: '/assets/images/champions/carlsen-v1/hero-960.webp',
    pic1600: '/assets/images/champions/carlsen-v1/hero-1600.webp',
    homePicY: '18%',
  },
  {
    name: 'Fischer',
    fullName: 'Bobby Fischer',
    to: '/champions/fischer',
    reign: 'World Champion 1972 to 1975',
    line: 'He taught himself, beat the Soviet school on his own and won in Reykjavik. His life, his greatest games, and puzzles from them.',
    pic960: '/assets/images/champions/fischer-v1/hero-960.webp',
    pic1600: '/assets/images/champions/fischer-v1/hero-1600.webp',
  },
  {
    name: 'Sindarov',
    fullName: 'Javokhir Sindarov',
    to: '/champions/sindarov',
    reign: 'World Champion since 2026',
    line: 'A grandmaster at twelve, the youngest World Cup winner and world champion at twenty-one. His life, his greatest games, and puzzles from them.',
    pic960: '/assets/images/champions/sindarov-v1/hero-v2-960.webp',
    pic1600: '/assets/images/champions/sindarov-v1/hero-v2-1600.webp',
    // #998: the card's own: the same photo, its shelves extended to the card's width (FIDE / Michal Walusza)
    homePic960: '/assets/images/champions/sindarov-v1/home-960.webp',
    homePic1600: '/assets/images/champions/sindarov-v1/home-1600.webp',
  },
];
