/**
 * Every link below the chooser is measured (owner D1; visual redesign plan C4): `home_section_click` with its
 * section, destination and position, and never `home_choice_click`, whose series must keep counting only the
 * six chooser cards.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomeSections from './HomeSections';
import { newsArticles } from '@/config/newsArticles';

const logGA4Event = vi.fn();
vi.mock('@/services/analytics', () => ({
  logGA4Event: (...args: unknown[]) => logGA4Event(...args),
}));
/* The account state needs the app's provider; a test says who the visitor is instead. */
let member = false;
vi.mock('./useIsMember', () => ({ useIsMember: () => member }));

beforeEach(() => {
  member = false;
  logGA4Event.mockClear();
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ country: 'DE' }) })));
});

const renderSections = () => render(<MemoryRouter><HomeSections /></MemoryRouter>);
const sectionEvents = () => logGA4Event.mock.calls.map(([e]) => e).filter((e) => e.name === 'home_section_click').map((e) => e.params);

describe('HomeSections: every link is measured', () => {
  it("the Premium band's Get Premium is measured as a Premium link, from the band", () => {
    renderSections();
    fireEvent.click(screen.getByRole('link', { name: 'Get Premium' }));
    expect(logGA4Event.mock.calls.map(([e]) => e)).toEqual([{ name: 'premium_link_clicked', params: { from: 'home_band' } }]);
  });

  it('a strip card at its slot, and the strip\'s "All champions" at -1', () => {
    renderSections();
    fireEvent.click(screen.getByRole('link', { name: 'Fischer' }));
    fireEvent.click(screen.getByRole('link', { name: /All champions/ }));
    expect(sectionEvents()).toEqual([
      { section: 'strip', to: '/champions/fischer/games', position: 0 },
      { section: 'strip', to: '/champions/list', position: -1 },
    ]);
  });

  it('each news article at its index, and "All news" at -1', () => {
    renderSections();
    const news = screen.getByRole('heading', { name: 'Latest news' }).closest('section')!;
    const links = within(news).getAllByRole('link');
    fireEvent.click(links[0]);                                // All news
    fireEvent.click(links[2]);                                // the second article
    expect(sectionEvents()).toEqual([
      { section: 'news', to: '/news', position: -1 },
      { section: 'news', to: newsArticles[1].href, position: 1 },
    ]);
  });

  it('never fires home_choice_click, and measures every link', () => {
    renderSections();
    const links = screen.getAllByRole('link');
    for (const a of links) fireEvent.click(a);
    const names = logGA4Event.mock.calls.map(([e]) => e.name);
    expect(names).not.toContain('home_choice_click');
    expect(names.length).toBe(links.length);
  });

  it('never downloads a hover-only colour portrait on a touch screen', () => {
    const { container } = renderSections();
    const sources = [...container.querySelectorAll('.v2-portrait picture source')];
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.getAttribute('media')).toBe('(hover: none)');
      expect(s.getAttribute('srcset')).toMatch(/^data:image\/gif/);
    }
  });
});

describe('HomeSections: a Premium member is not asked to buy', () => {
  it('shows no Premium band to a member', () => {
    member = true;
    renderSections();
    expect(screen.queryByRole('link', { name: 'Get Premium' })).toBeNull();
  });

  it('shows the band, with "No sign-up needed", to everyone else', () => {
    renderSections();
    expect(screen.getByRole('link', { name: 'Get Premium' })).toBeTruthy();
    expect(screen.getByText(/No sign-up needed/)).toBeTruthy();
  });
});
