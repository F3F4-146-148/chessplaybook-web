import { fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { SiteShell } from '@/app/SiteShell';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ChampionsList from './ChampionsList';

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
    expect(screen.getByRole('table', { name: 'Complete chronology' })).toBeVisible();
    // Twice since the merge (2026-12-09): the table's count and the gallery's.
    expect(screen.getAllByText('18 champions')).toHaveLength(2);
    expect(screen.queryByText(/Loading/)).toBeNull();
    expect(vi.mocked(fetch).mock.calls.some(([url]) => String(url).includes('players_list'))).toBe(false);
  });

  it('preserves newest-first rows while showing historical champion numbers', () => {
    renderPage();
    const rows = within(screen.getByRole('table', { name: 'Complete chronology' })).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(18);
    expect(rows[0]).toHaveTextContent('18');
    expect(rows[0]).toHaveTextContent('Gukesh Dommaraju');
    expect(rows.at(-1)).toHaveTextContent('1');
    expect(rows.at(-1)).toHaveTextContent('Wilhelm Steinitz');
  });

  it('keeps ItemList positions independent from historical champion numbers', () => {
    renderPage();
    const scripts = screen.getByTestId('seo-head').querySelectorAll('script');
    expect(scripts).toHaveLength(3); // breadcrumb, ItemList, FAQPage (2026-12-09)
    const itemList = JSON.parse(scripts[1].textContent ?? '{}');
    expect(itemList.numberOfItems).toBe(18);
    expect(itemList.itemListElement[0]).toMatchObject({ position: 1, item: { name: 'Gukesh Dommaraju' } });
    expect(itemList.itemListElement[17]).toMatchObject({ position: 18, item: { name: 'Wilhelm Steinitz' } });
  });

  it('uses one accessible internal Games destination per champion', () => {
    renderPage();
    expect(screen.getAllByRole('link', { name: /^View games by / })).toHaveLength(18);
    expect(screen.getByRole('link', { name: 'View games by Garry Kasparov' })).toHaveAttribute('href', '/champions/kasparov/games');
    expect(document.querySelector('a button, button a')).toBeNull();
  });

  it('retains native labelled table semantics and minimum-size controls', () => {
    renderPage();
    const table = screen.getByRole('table', { name: 'Complete chronology' });
    expect(table.querySelectorAll('th[scope="col"]')).toHaveLength(6);
    const peaks = screen.getAllByRole('link', { name: /^Accuracy at his peak: \d+\.\d\. See how it is measured$/ });
    expect(peaks).toHaveLength(18);
    for (const peak of peaks) {
      expect(peak).toHaveAttribute('href', '#accuracy');
      expect(peak).toHaveClass('min-h-6');
    }
    expect(screen.getByRole('link', { name: 'See all 18 champions' })).toHaveAttribute('href', '#gallery');
    expect(screen.getByRole('link', { name: 'See all 18 champions' })).toHaveClass('min-h-10');
    expect(screen.getByRole('link', { name: 'View games by Gukesh Dommaraju' })).toHaveClass('min-h-10');
  });

  it('hides only a failed flag and retains the row metadata', () => {
    const { container } = renderPage();
    const table = container.querySelector('table')!;
    const flags = table.querySelectorAll<HTMLImageElement>('img[src*="flagcdn.com"]');
    expect(flags).toHaveLength(18);
    fireEvent.error(flags[0]);
    expect(table.querySelectorAll('img[src*="flagcdn.com"]')).toHaveLength(17);
    expect(within(table as HTMLElement).getByText('Gukesh Dommaraju')).toBeVisible();
    expect(screen.getAllByText('India').length).toBeGreaterThan(0);
  });
  it('holds the gallery (was /champions) under the table, its cards as h3, and no link to /champions', () => {
    const { container } = renderPage();
    const gallery = container.querySelector('section#gallery')!;
    expect(within(gallery as HTMLElement).getByRole('heading', { level: 2, name: 'The champions' })).toBeVisible();
    expect(within(gallery as HTMLElement).getAllByRole('heading', { level: 3 })).toHaveLength(18);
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
  it('answers the six questions on the page and in FAQPage data, from one list', () => {
    renderPage();
    const faq = JSON.parse(screen.getByTestId('seo-head').querySelectorAll('script')[2].textContent ?? '{}');
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity).toHaveLength(6);
    for (const qa of faq.mainEntity) {
      expect(screen.getByText(qa.name)).toBeVisible();
      expect(screen.getByText(qa.acceptedAnswer.text)).toBeVisible();
    }
    expect(screen.queryByText(/Most title matches/)).toBeNull();
  });

});
