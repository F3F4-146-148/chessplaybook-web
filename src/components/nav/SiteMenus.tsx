import { BarChart3, BookOpen, Crown, History, Lightbulb, Library, Puzzle, Users } from 'lucide-react';
import { NavMenu, NavMenuGroup, type NavMenuItem, type NavMenuSurface } from '@/components/nav/NavMenu';
import { logGA4Event } from '@/services/analytics';

/*
  THE FIVE-MENU HEADER (#662, plan task A1; owner, 2026-12-01).

  Eight items with icons became five words: Train, Play, Champions, Analysis and News. Play keeps its own file
  (`PlayMenu.tsx`, #308). This file holds the other three lists. How a list opens is `NavMenu.tsx` (the owner's
  rulings of 2026-11-17: hover opens it, a click on the word goes to its page, the first tap opens it on touch,
  the links stay in the page while it is closed).

  Each item carries one line saying what it is, shown in the desktop list only.
*/

export type TrainItemId = 'openings' | 'puzzles' | 'my_games';
export type ChampionsItemId = 'champions' | 'games' | 'challenge';
export type AnalysisItemId = 'board' | 'explain';
export type SiteMenuId = 'train' | 'champions' | 'analysis';

export function trainItems(iconClass: string): NavMenuItem[] {
  return [
    { id: 'puzzles', to: '/puzzles', label: 'Puzzles', description: "Today's position, runs, your record", icon: <Puzzle className={`${iconClass} text-feature-puzzles`} aria-hidden="true" /> },
    { id: 'openings', to: '/openings', label: 'Openings', description: 'Learn a repertoire move by move', icon: <BookOpen className={`${iconClass} text-feature-openings`} aria-hidden="true" /> },
    { id: 'my_games', to: '/puzzles/from-games', label: 'From My Games', description: 'Puzzles made from your own games', icon: <History className={`${iconClass} text-feature-openings`} aria-hidden="true" /> },
  ];
}

export function championsItems(iconClass: string): NavMenuItem[] {
  return [
    { id: 'champions', to: '/champions', label: 'World Champions', description: 'All 18, from Steinitz to Gukesh', icon: <Users className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
    { id: 'games', to: '/champions/list', label: 'Champion Games', description: 'Their games, move by move', icon: <Library className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
    { id: 'challenge', to: '/champion-challenge', label: 'Champion Challenge', description: "Play the champion's move", icon: <Crown className={`${iconClass} text-feature-challenge`} aria-hidden="true" /> },
  ];
}

export function analysisItems(iconClass: string): NavMenuItem[] {
  return [
    { id: 'board', to: '/analysis', label: 'Analysis board', description: 'Any position, with the engine', icon: <BarChart3 className={`${iconClass} text-feature-play`} aria-hidden="true" /> },
    { id: 'explain', to: '/explain', label: 'Explain a position', description: 'Why it works, in plain English', icon: <Lightbulb className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
  ];
}

/** Train is current on the openings trainer and the puzzles pages. */
export function isTrainPath(pathname: string): boolean {
  return /^\/(openings|puzzles)(\/|$)/.test(pathname);
}

/** Champions is current on the champions pages and the Champion Challenge. */
export function isChampionsPath(pathname: string): boolean {
  return /^\/(champions|champion-challenge)(\/|$)/.test(pathname);
}

/** Analysis is current on the analysis board and Explain a position. */
export function isAnalysisPath(pathname: string): boolean {
  return /^\/(analysis|explain)(\/|$)/.test(pathname);
}

function clicked(menu: SiteMenuId) {
  return (item: NavMenuItem, surface: NavMenuSurface) =>
    logGA4Event({ name: 'nav_menu_clicked', params: { menu, item: item.id, surface } });
}

const MENUS = {
  /* Train goes to Puzzles, its first item (owner, 2026-12-02). */
  train: { to: '/puzzles', label: 'Train', group: 'Ways to train', items: trainItems, icon: Puzzle },
  champions: { to: '/champions', label: 'Champions', group: 'The World Champions', items: championsItems, icon: Users },
  analysis: { to: '/analysis', label: 'Analysis', group: 'Analysis tools', items: analysisItems, icon: BarChart3 },
} as const;

/** A desktop row's menu: the word alone, no icon (#662). */
export function SiteMenu({ menu, isActive }: { menu: SiteMenuId; isActive: boolean }) {
  const m = MENUS[menu];
  return (
    <NavMenu
      menuId={menu}
      to={m.to}
      label={m.label}
      items={m.items('nav-play-item-icon')}
      groupLabel={m.group}
      isActive={isActive}
      resetsOn={(pathname) => pathname === m.to}
      onItemClick={clicked(menu)}
    />
  );
}

/** The phone menu's group for the same list. */
export function SiteMenuGroup({ menu, isActive, onNavigate }: { menu: SiteMenuId; isActive: boolean; onNavigate: () => void }) {
  const m = MENUS[menu];
  const Icon = m.icon;
  return (
    <NavMenuGroup
      label={m.label}
      icon={<Icon className="h-5 w-5" />}
      items={m.items('h-5 w-5 shrink-0')}
      isActive={isActive}
      onNavigate={onNavigate}
      onItemClick={clicked(menu)}
    />
  );
}
