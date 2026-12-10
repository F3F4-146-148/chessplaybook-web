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
];
