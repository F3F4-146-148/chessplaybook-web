import { fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { SiteShell } from '@/app/SiteShell';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ChampionsList, { CHAMPIONS_FAQ } from './ChampionsList';
import { CHAMPION_GALLERY } from '@/features/champions/championGallery';
import { TITLE_WINS } from '@/features/champions/titleWins';

vi.mock('@/components/Navigation', () => ({ Navigation: () => <nav>Navigation</nav> }));
vi.mock('@/components/Footer', () => ({ Footer: () => <footer>Footer</footer> }));
vi.mock('@/components/SeoHead', () => ({ default: ({ children }: { children?: React.ReactNode }) => <div data-testid="seo-head">{children}</div> }));

function renderPage() {
  /*
    RENDERED INSIDE THE SHELL, because that is where the page lives (#55). The
    nav, the page frame and the footer belong to `SiteShell` now; a page test
    that mounted the page alone would assert a nav the page no longer owns.
  */
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}><MemoryRouter><SiteShell><ChampionsList /></SiteShell></MemoryRouter></QueryClientProvider>);
}

beforeEach(() => vi.stubGlobal('fetch', vi.fn(() => new Promise(() => undefined))));
afterEach(() => vi.unstubAllGlobals());

/* The list is the site's own roster, bundled (prerender plan D3): rendered at once, in the build and the browser. */
describe('ChampionsList visual, data and SEO contract', () => {
  it('renders the whole chronology on the first render, with no request for it', () => {
    renderPage();
    expect(screen.getByRole('table', { name: 'All 19 World Chess Champions by year' })).toBeVisible();
    expect(screen.queryByText(/Loading/)).toBeNull();
    expect(vi.mocked(fetch).mock.calls.some(([url]) => String(url).includes('players_list'))).toBe(false);
  });

  it('preserves newest-first rows while showing historical champion numbers', () => {
    renderPage();
    const rows = within(screen.getByRole('table', { name: 'All 19 World Chess Champions by year' })).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(19);
    expect(rows[0]).toHaveTextContent('19');
    expect(rows[0]).toHaveTextContent('Javokhir Sindarov');
    expect(rows.at(-1)).toHaveTextContent('1');
    expect(rows.at(-1)).toHaveTextContent('Wilhelm Steinitz');
  });

  it('keeps ItemList positions independent from historical champion numbers', () => {
    renderPage();
    const scripts = screen.getByTestId('seo-head').querySelectorAll('script');
    expect(scripts).toHaveLength(3); // breadcrumb, ItemList, FAQPage (2026-12-09)
    const itemList = JSON.parse(scripts[1].textContent ?? '{}');
    expect(itemList.numberOfItems).toBe(19);
    expect(itemList.itemListElement[0]).toMatchObject({ position: 1, item: { name: 'Javokhir Sindarov' } });
    expect(itemList.itemListElement[18]).toMatchObject({ position: 19, item: { name: 'Wilhelm Steinitz' } });
  });

  it('uses one accessible internal Games destination per champion', () => {
    renderPage();
    expect(screen.getAllByRole('link', { name: /^View games by / })).toHaveLength(19);
    expect(screen.getByRole('link', { name: 'View games by Garry Kasparov' })).toHaveAttribute('href', '/champions/kasparov/games');
    expect(document.querySelector('a button, button a')).toBeNull();
  });

  it('retains native labelled table semantics and minimum-size controls', () => {
    renderPage();
    const table = screen.getByRole('table', { name: 'All 19 World Chess Champions by year' });
    expect(table.querySelectorAll('th[scope="col"]')).toHaveLength(6);
    expect(screen.getByRole('link', { name: 'See all 19 champions' })).toHaveAttribute('href', '#gallery');
    expect(screen.getByRole('link', { name: 'See all 19 champions' })).toHaveClass('min-h-10');
    expect(screen.getByRole('link', { name: 'View games by Gukesh Dommaraju' })).toHaveClass('min-h-10');
  });

  it('hides only a failed flag and retains the row metadata', () => {
    const { container } = renderPage();
    const table = container.querySelector('table')!;
    const flags = table.querySelectorAll<HTMLImageElement>('img[src*="flagcdn.com"]');
    expect(flags).toHaveLength(19);
    fireEvent.error(flags[0]);
    expect(table.querySelectorAll('img[src*="flagcdn.com"]')).toHaveLength(18);
    expect(within(table as HTMLElement).getByText('Javokhir Sindarov')).toBeVisible();
    expect(screen.getAllByText('Uzbekistan').length).toBeGreaterThan(0);
  });
  it('holds the gallery (was /champions) under the table, its cards as h3, and no link to /champions', () => {
    const { container } = renderPage();
    const gallery = container.querySelector('section#gallery')!;
    expect(within(gallery as HTMLElement).getByRole('heading', { level: 2, name: 'The 19 champions and their games' })).toBeVisible();
    expect(within(gallery as HTMLElement).getAllByRole('heading', { level: 3 })).toHaveLength(19);
    expect(within(gallery as HTMLElement).getByRole('img', { name: 'Bobby Fischer' })).toBeInTheDocument();
    const table = container.querySelector('table')!;
    expect(table.compareDocumentPosition(gallery) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector('main a[href="/champions"]')).toBeNull();
  });

  it('points Fischer and Carlsen at their own pages in the ItemList and has a two-level breadcrumb', () => {
    renderPage();
    const [breadcrumb, itemList] = [...screen.getByTestId('seo-head').querySelectorAll('script')].map((x) => JSON.parse(x.textContent ?? '{}'));
    expect(breadcrumb.itemListElement).toHaveLength(2);
    expect(breadcrumb.itemListElement[1]).toMatchObject({ name: 'World Chess Champions', item: 'https://www.chessplaybook.com/champions/list' });
    const fischer = itemList.itemListElement.find((x: { item: { name: string } }) => x.item.name === 'Bobby Fischer');
    expect(fischer.item.url).toBe('https://www.chessplaybook.com/champions/fischer');
    const carlsen = itemList.itemListElement.find((x: { item: { name: string } }) => x.item.name === 'Magnus Carlsen');
    expect(carlsen.item.url).toBe('https://www.chessplaybook.com/champions/carlsen');
    const tal = itemList.itemListElement.find((x: { item: { name: string } }) => x.item.name === 'Mikhail Tal');
    expect(tal.item.url).toBe('https://www.chessplaybook.com/champions/tal/games');
  });
  it('answers the questions on the page and in FAQPage data, from one list', () => {
    renderPage();
    const faq = JSON.parse(screen.getByTestId('seo-head').querySelectorAll('script')[2].textContent ?? '{}');
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity).toHaveLength(9);
    for (const qa of faq.mainEntity) {
      expect(screen.getByRole('heading', { level: 3, name: qa.name })).toBeVisible();
      expect(screen.getByText(qa.acceptedAnswer.text)).toBeVisible();
    }
    expect(screen.queryByText(/Most title matches/)).toBeNull();
  });

  /* The page answers before it describes itself (owner, 2026-12-29). The champion comes from the roster, so a new title without
     new first lines fails here. */
  it('opens with the champion of today, then the list, then the questions', () => {
    const { container } = renderPage();
    const first = container.querySelector('main p')!;
    const today = CHAMPION_GALLERY[0].fullName;
    expect(first.textContent!.startsWith(`${today} of `)).toBe(true);
    expect(screen.getByText(CHAMPIONS_FAQ[0].a)).toHaveTextContent(today);
    const table = screen.getByRole('table', { name: 'All 19 World Chess Champions by year' });
    expect(first.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(table.compareDocumentPosition(container.querySelector('#questions')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('says how every champion won the title', () => {
    expect(Object.keys(TITLE_WINS).sort()).toEqual(CHAMPION_GALLERY.map((c) => c.name).sort());
  });

});
