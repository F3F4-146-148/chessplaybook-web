import { useEffect, type RefObject } from 'react';
import { logGA4Event } from '@/services/analytics';

/**
 * WHAT A CHAMPION PAGE REPORTS (#654, plan section 5). An action on the page is a puzzle move, a game opened, the
 * Challenge, the bot or a games-list link; the sections reached say how far down people read.
 */

/** The path a link leads to, as GA4 keeps it: no query, a game's number written :id (so 27 games are one row). */
export function doorPath(href: string): string {
  const path = href.split(/[?#]/)[0];
  return path.replace(/\/games\/\d+$/, '/games/:id');
}

export function logChampionMove(champion: string, result: 'right' | 'wrong'): void {
  logGA4Event({ name: 'champion_puzzle_move', params: { champion, result } });
}

export function logChampionSolved(champion: string): void {
  logGA4Event({ name: 'champion_puzzle_solved', params: { champion } });
}

/**
 * Reports each `section[id]` inside `root` once per visit when it comes into view, and every press on a link that
 * leaves the page. One listener on the page, so a link added later is counted without being wired.
 */
export function useChampionPageEvents(root: RefObject<HTMLElement | null>, champion: string): void {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const id = (e.target as HTMLElement).id;
        if (!e.isIntersecting || seen.has(id)) continue;
        seen.add(id);
        io.unobserve(e.target);
        logGA4Event({ name: 'champion_section_reached', params: { champion, section: id } });
      }
    }, { threshold: 0.2 });
    el.querySelectorAll('section[id]').forEach((s) => io.observe(s));

    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.('a[href]');
      const href = a?.getAttribute('href');
      if (!href || !href.startsWith('/')) return;
      logGA4Event({ name: 'champion_door_clicked', params: { champion, to: doorPath(href) } });
    };
    el.addEventListener('click', onClick);
    return () => { io.disconnect(); el.removeEventListener('click', onClick); };
  }, [root, champion]);
}
