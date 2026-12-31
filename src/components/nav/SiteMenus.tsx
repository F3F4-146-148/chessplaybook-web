import { BarChart3, BookOpen, BookMarked, CalendarDays, Crown, FileSearch, FileText, History, Lightbulb, Newspaper, Puzzle, Timer, Trophy, Users } from 'lucide-react';
import { TATA_STEEL_PATH, newsArticles, type NewsArticle } from '@/config/newsArticles';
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

export type TrainItemId = 'openings' | 'puzzles' | 'my_games' | 'plan' | 'rankings' | 'courses';
export type ChampionsItemId = 'champions' | 'games' | 'challenge';
export type AnalysisItemId = 'board' | 'explain';
export type SiteMenuId = 'train' | 'champions' | 'analysis';

export function trainItems(iconClass: string): NavMenuItem[] {
  return [
    { id: 'puzzles', to: '/puzzles', label: 'Puzzles', description: "Today's position, runs, your record", icon: <Puzzle className={`${iconClass} text-feature-puzzles`} aria-hidden="true" /> },
    { id: 'openings', to: '/openings', label: 'Openings', description: 'Learn a repertoire move by move', icon: <BookOpen className={`${iconClass} text-feature-openings`} aria-hidden="true" /> },
    /* #721 step one (owner, 2026-12-07): third, after Openings, no tag in the menu; the page it opens says
       "Coming soon". Its clicks are `nav_menu_clicked` {menu: train, item: courses}; GA4 needs `item` registered. */
    { id: 'courses', to: '/courses-and-books', label: 'Courses & Books', description: 'The books and courses we recommend', icon: <BookMarked className={`${iconClass} text-feature-openings`} aria-hidden="true" /> },
    { id: 'my_games', to: '/puzzles/from-games', label: 'From My Games', description: 'Puzzles made from your own games', icon: <History className={`${iconClass} text-feature-openings`} aria-hidden="true" /> },
    /* Out of the /puzzles panel (owner, 2026-12-03): it holds only this puzzle and this session. Here guests reach it too. */
    { id: 'plan', to: '/puzzles/plan', label: 'Training plan', description: 'A plan with a session each day', icon: <CalendarDays className={`${iconClass} text-feature-puzzles`} aria-hidden="true" /> },
    { id: 'rankings', to: '/leaderboard', label: 'Puzzle rankings', description: 'Where you stand among players', icon: <Trophy className={`${iconClass} text-feature-puzzles`} aria-hidden="true" /> },
  ];
}

export function championsItems(iconClass: string): NavMenuItem[] {
  return [
    // One page for the champions since the merge (2026-12-09): the list, with the gallery and the questions.
    { id: 'champions', to: '/champions/list', label: 'World Champions', description: 'All 19, from Steinitz to Sindarov', icon: <Users className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
    // The champion pages (#654 D6, owner 2026-12-10): one item for all of them, so the menu does not grow with each.
    { id: 'stories', to: '/champions/stories', label: 'Champion Stories', description: 'Their lives, games and puzzles', icon: <BookOpen className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
    // The faster world titles (growth W3, owner 2026-12-12): one item for both; the rapid page links the blitz one.
    { id: 'speed', to: '/champions/rapid', label: 'Rapid & Blitz Champions', description: 'Every world title since 2012', icon: <Timer className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
    { id: 'challenge', to: '/champion-challenge', label: 'Champion Challenge', description: "Play the champion's move", icon: <Crown className={`${iconClass} text-feature-challenge`} aria-hidden="true" /> },
  ];
}

export function analysisItems(iconClass: string): NavMenuItem[] {
  return [
    /* #761 (owner, 2026-12-08): first, the reason most people come to analyse a game. */
    { id: 'review', to: '/game-review', label: 'Game review', description: 'See the mistakes in your game', icon: <FileSearch className={`${iconClass} text-feature-puzzles`} aria-hidden="true" /> },
    { id: 'board', to: '/analysis', label: 'Analysis board', description: 'Any position, with the engine', icon: <BarChart3 className={`${iconClass} text-feature-play`} aria-hidden="true" /> },
    { id: 'explain', to: '/explain', label: 'Explain a position', description: 'Why it works, in plain English', icon: <Lightbulb className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
    // #1307: last, what a review's numbers and grades mean.
    { id: 'guides', to: '/guides', label: 'Game review guides', description: 'What your accuracy and blunders mean', icon: <BookOpen className={`${iconClass} text-feature-openings`} aria-hidden="true" /> },
  ];
}

/**
 * LIVE'S LIST (owner, 2026-12-04: "on the Live menu, can we have past events? similar to the other menus"). The
 * next event first, then the finished events newest first (the match ended 10 Dec), then the events page.
 */
export function liveItems(iconClass: string, matchTo: string): NavMenuItem[] {
  return [
    // The next event first (growth W3, owner 2026-12-14), then the finished ones, newest first.
    { id: 'tata_steel_india', to: '/events/tata-steel-chess-india', label: 'Tata Steel India 2027', description: 'Kolkata, 7-10 January', icon: <Timer className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
    { id: 'rapid_blitz', to: '/world-rapid-blitz-championship', label: 'Rapid & Blitz 2026', description: 'Istanbul, 26-30 December', icon: <Timer className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
    { id: 'tata_steel', to: '/tata-steel-chess-tournament', label: 'Tata Steel 2027', description: 'Wijk aan Zee, 16-31 January', icon: <Trophy className={`${iconClass} text-feature-challenge`} aria-hidden="true" /> },
    { id: 'match', to: matchTo, label: 'World Championship 2026', description: 'Sindarov won in Geneva', icon: <Trophy className={`${iconClass} text-feature-challenge`} aria-hidden="true" /> },
    { id: 'candidates', to: '/candidates-2026', label: 'Candidates 2026', description: 'Sindarov won in Cyprus', icon: <Trophy className={`${iconClass} text-feature-challenge`} aria-hidden="true" /> },
    { id: 'world_cup', to: '/world-cup-2025', label: 'World Cup 2025', description: 'Goa, India', icon: <Trophy className={`${iconClass} text-feature-challenge`} aria-hidden="true" /> },
    { id: 'all', to: '/live-events', label: 'All events', description: 'On now, coming up and past', icon: <CalendarDays className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
  ];
}

/** The big past event, chosen by hand (owner, 2026-12-27): it stays until a bigger one replaces it. */
const BIG_PAST = '/news/world-championship-2026-conclusion';
/** Not the newest story: the next event and the big past one have places of their own, a preview gives way to the reports. */
const NOT_NOW = [BIG_PAST, TATA_STEEL_PATH, '/news/world-rapid-blitz-2026-preview'];

/**
 * NEWS'S LIST (owner, 2026-12-04, 2026-12-27): now, next, the big past one, then all the news. Now is the newest article of
 * the one list `/news` shows (`newsArticles.ts`); next is the coming event, so a reader knows what to come back for. A title
 * "Game 5: A gift from Gukesh..." reads as "Game 5" with the rest under it; the line under it is cut with an ellipsis in a
 * narrow window (`.nav-news` in index.css).
 */
export function newsItems(iconClass: string): NavMenuItem[] {
  const item = (a: NewsArticle): NavMenuItem => {
    const cut = a.title.indexOf(': ');
    const head = cut > 0 && cut <= 30 ? a.title.slice(0, cut) : a.category;
    const rest = cut > 0 && cut <= 30 ? a.title.slice(cut + 2) : a.title;
    return { id: a.href.replace(/^\/news\//, ''), to: a.href, label: head, description: rest, icon: <FileText className={`${iconClass} text-feature-explain`} aria-hidden="true" /> };
  };
  return [
    ...newsArticles.filter((a) => !NOT_NOW.includes(a.href)).slice(0, 1).map(item),
    { id: 'tata_steel', to: TATA_STEEL_PATH, label: 'Tata Steel 2027', description: 'Wijk aan Zee, 16-31 January', icon: <Trophy className={`${iconClass} text-feature-challenge`} aria-hidden="true" /> },
    ...newsArticles.filter((a) => a.href === BIG_PAST).map(item),
    { id: 'all', to: '/news', label: 'All news', description: 'Every article, newest first', icon: <Newspaper className={`${iconClass} text-feature-explain`} aria-hidden="true" /> },
  ];
}

export function logNewsMenuClick(item: NavMenuItem, surface: NavMenuSurface) {
  logGA4Event({ name: 'nav_menu_clicked', params: { menu: 'news', item: item.id === 'all' ? 'all' : 'article', surface } });
}

export function logLiveMenuClick(item: NavMenuItem, surface: NavMenuSurface) {
  logGA4Event({ name: 'nav_menu_clicked', params: { menu: 'live', item: item.id, surface } });
}

/** Train is current on the openings trainer and the puzzles pages. */
export function isTrainPath(pathname: string): boolean {
  return /^\/(openings|puzzles)(\/|$)/.test(pathname);
}

/** Champions is current on the champions pages and the Champion Challenge. */
export function isChampionsPath(pathname: string): boolean {
  return /^\/(champions|champion-challenge)(\/|$)/.test(pathname);
}

/** The Game review menu is current on its three pages: the game review, the analysis board, Explain a position. */
export function isAnalysisPath(pathname: string): boolean {
  return /^\/(game-review|analysis|explain|guides)(\/|$)/.test(pathname);
}

function clicked(menu: SiteMenuId) {
  return (item: NavMenuItem, surface: NavMenuSurface) =>
    logGA4Event({ name: 'nav_menu_clicked', params: { menu, item: item.id, surface } });
}

const MENUS = {
  /* Train goes to Puzzles, its first item (owner, 2026-12-02). */
  train: { to: '/puzzles', label: 'Train', group: 'Ways to train', items: trainItems, icon: Puzzle },
  champions: { to: '/champions/list', label: 'Champions', group: 'The World Champions', items: championsItems, icon: Users },
  /* Game review (owner, 2026-12-13): the word beginners know and want; "Analysis" read too technical. */
  analysis: { to: '/game-review', label: 'Game review', group: 'Analysis tools', items: analysisItems, icon: BarChart3 },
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
