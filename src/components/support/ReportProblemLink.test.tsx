import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { contactHref } from './ReportProblemLink';
import { addressParams } from '@/app/viewState';

/** The link's parameters as the contact page reads them (after `#`, SEO plan C3). */
const read = (href: string) => { const u = new URL(href, 'https://x'); return addressParams(u.search, u.hash); };

describe('contactHref (#44)', () => {
  it('chooses the topic, records the page and the door', () => {
    const url = new URL(contactHref('load_error', '/champions/carlsen/games?eco=B90'), 'https://x');
    expect(url.pathname).toBe('/contact');
    expect(read(url.href).get('topic')).toBe('problem');
    expect(read(url.href).get('from')).toBe('/champions/carlsen/games?eco=B90');
    expect(read(url.href).get('via')).toBe('load_error');
  });

  it('leaves the topic open for a general door, and never records /contact as the page', () => {
    const url = new URL(contactHref('account_menu', '/contact', null), 'https://x');
    expect(read(url.href).has('topic')).toBe(false);
    expect(read(url.href).has('from')).toBe(false);
    expect(read(url.href).get('via')).toBe('account_menu');
  });
});

describe('the app-wide error screen (#44)', () => {
  it('offers a way to tell us, as a plain link that works outside the router', () => {
    const Broken = () => { throw new Error('boom'); };
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorBoundary><Broken /></ErrorBoundary>);
    quiet.mockRestore();
    const link = screen.getByRole('link', { name: 'Tell us what happened' });
    const url = new URL(link.getAttribute('href') ?? '', 'https://x');
    expect(url.pathname).toBe('/contact');
    expect(read(url.href).get('via')).toBe('error_boundary');
    expect(read(url.href).get('topic')).toBe('problem');
  });
});
