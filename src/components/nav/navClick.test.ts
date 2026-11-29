import { describe, it, expect, vi, beforeEach } from 'vitest';

const logGA4Event = vi.fn();
vi.mock('@/services/analytics', () => ({ logGA4Event: (e: unknown) => logGA4Event(e) }));

import { markNavOpenOnly, navLinkTarget, reportNavClick } from './navClick';

const ORIGIN = window.location.origin;

function linkWithIcon(href: string): { link: HTMLAnchorElement; icon: HTMLElement } {
  const link = document.createElement('a');
  link.setAttribute('href', href);
  const icon = document.createElement('span');
  link.appendChild(icon);
  document.body.appendChild(link);
  return { link, icon };
}

/** A click as React Router's <Link> leaves it: default prevented, because it navigates without a page load. */
function routerClick(target: Element): MouseEvent {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  target.addEventListener('click', (e) => e.preventDefault(), { once: true });
  target.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  logGA4Event.mockClear();
  document.body.innerHTML = '';
});

describe('navLinkTarget', () => {
  it('returns the path of the link pressed, also from inside it, without the query', () => {
    const { link, icon } = linkWithIcon('/puzzles?mode=games');
    expect(navLinkTarget(link, ORIGIN)).toBe('/puzzles');
    expect(navLinkTarget(icon, ORIGIN)).toBe('/puzzles');
  });

  it('skips a press that is not on a link, and a link to another site', () => {
    const div = document.createElement('div');
    document.body.appendChild(div);
    expect(navLinkTarget(div, ORIGIN)).toBeNull();
    const { link } = linkWithIcon('https://www.youtube.com/@chessplaybook');
    expect(navLinkTarget(link, ORIGIN)).toBeNull();
  });
});

describe('reportNavClick', () => {
  it('logs a router link press, whose default is always prevented', () => {
    const { icon } = linkWithIcon('/openings');
    const event = routerClick(icon);
    expect(event.defaultPrevented).toBe(true);
    reportNavClick(event, '/');
    expect(logGA4Event).toHaveBeenCalledWith({ name: 'nav_link_clicked', params: { to: '/openings', from: '/' } });
  });

  it('logs nothing for a first tap that only opened a list', () => {
    const { link } = linkWithIcon('/play');
    const event = routerClick(link);
    markNavOpenOnly(event);
    reportNavClick(event, '/');
    expect(logGA4Event).not.toHaveBeenCalled();
  });
});
