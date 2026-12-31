import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  SiteMenu, analysisItems, championsItems, isAnalysisPath, isChampionsPath, isTrainPath, newsItems, trainItems,
} from './SiteMenus';

const logGA4Event = vi.fn();
vi.mock('@/services/analytics', () => ({ logGA4Event: (e: unknown) => logGA4Event(e) }));

function inRouter(ui: React.ReactElement, path = '/') {
  return render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>);
}

beforeEach(() => logGA4Event.mockClear());

describe('the five-menu header: the lists (#662 A1)', () => {
  it('Train holds puzzles first (owner, 2026-12-02), the openings trainer, Courses & Books third (#721, owner), puzzles from your games, the training plan, the rankings', () => {
    expect(trainItems('x').map((i) => [i.id, i.to])).toEqual([
      ['puzzles', '/puzzles'], ['openings', '/openings'], ['courses', '/courses-and-books'], ['my_games', '/puzzles/from-games'], ['plan', '/puzzles/plan'], ['rankings', '/leaderboard'],
    ]);
  });

  it("Champions holds the champions, Fischer's page and the Challenge", () => {
    expect(championsItems('x').map((i) => [i.id, i.to])).toEqual([
      ['champions', '/champions/list'], ['stories', '/champions/stories'], ['speed', '/champions/rapid'], ['challenge', '/champion-challenge'],
    ]);
  });

  it('Analysis holds Game review first, then the board and Explain a position (#761)', () => {
    expect(analysisItems('x').map((i) => [i.id, i.to])).toEqual([['review', '/game-review'], ['board', '/analysis'], ['explain', '/explain'], ['guides', '/guides']]);
  });

  it('every item says what it is, in one line', () => {
    for (const item of [...trainItems('x'), ...championsItems('x'), ...analysisItems('x')]) {
      expect(item.description, item.id).toBeTruthy();
    }
  });

  it.each([
    ['train', '/puzzles'], ['champions', '/champions/list'], ['analysis', '/game-review'],
  ] as const)('%s: the word goes to %s, with no icon in the row, and its links stay in the page while closed', (menu, to) => {
    const { container } = inRouter(<SiteMenu menu={menu} isActive={false} />);
    const trigger = container.querySelector('.nav-play > a') as HTMLAnchorElement;
    expect(trigger.getAttribute('href')).toBe(to);
    expect(trigger.querySelector('svg')).toBeNull();
    const list = container.querySelector('.nav-play-list') as HTMLElement;
    expect(list.hidden).toBe(true);
    expect(list.querySelectorAll('a').length).toBeGreaterThan(1);
  });

  it('shows each item\'s line in the open list', () => {
    const { container } = inRouter(<SiteMenu menu="train" isActive={false} />);
    fireEvent.keyDown(container.querySelector('.nav-play > a') as HTMLElement, { key: 'ArrowDown' });
    expect(container.querySelector('[data-play-item="puzzles"] .nav-play-desc')?.textContent).toBe("Today's position, runs, your record");
  });

  it('reports the menu, the item and the surface', () => {
    const { container } = inRouter(<SiteMenu menu="champions" isActive={false} />);
    fireEvent.keyDown(container.querySelector('.nav-play > a') as HTMLElement, { key: 'ArrowDown' });
    fireEvent.click(container.querySelector('[data-play-item="challenge"]') as HTMLElement);
    expect(logGA4Event).toHaveBeenCalledWith({ name: 'nav_menu_clicked', params: { menu: 'champions', item: 'challenge', surface: 'desktop' } });
  });
});

describe('which menu is current', () => {
  it.each(['/openings', '/puzzles', '/puzzles/from-games'])('Train on %s', (p) => expect(isTrainPath(p)).toBe(true));
  it.each(['/champions', '/champions/list', '/champions/fischer/games', '/champion-challenge', '/champion-challenge/tal'])('Champions on %s', (p) => expect(isChampionsPath(p)).toBe(true));
  it.each(['/game-review', '/game-review/game', '/analysis', '/explain', '/guides', '/guides/blunder-mistake-inaccuracy'])('Game review on %s', (p) => expect(isAnalysisPath(p)).toBe(true));
  it.each(['/', '/play', '/openings-x', '/championsx', '/news'])('none of them on %s', (p) => {
    expect(isTrainPath(p) || isChampionsPath(p) || isAnalysisPath(p)).toBe(false);
  });
});

it('orders the News menu: now, next, the big past one, all (owner, 2026-12-27)', () => {
  const items = newsItems('x');
  expect(items).toHaveLength(4);
  expect(items[0].to).toMatch(/^\/news\/world-rapid-blitz-2026\//);
  expect(items.slice(1).map((i) => i.to)).toEqual(['/tata-steel-chess-tournament', '/news/world-championship-2026-conclusion', '/news']);
});
