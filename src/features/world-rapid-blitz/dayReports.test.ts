import { newsArticles } from '@/config/newsArticles';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import routeMeta from '@/config/route-meta.json';
import { hasResponsiveVersions } from '@/components/ResponsivePhoto';
import { EVENT_DAYS, dayPath } from './days';
import { DAY_REPORTS } from './dayReports';

const meta = routeMeta as Record<string, { heading?: string; ogTitle?: string; dateModified?: string }>;

describe.each(Object.entries(DAY_REPORTS))('the report of %s', (slug, report) => {
  const day = EVENT_DAYS.find((d) => d.slug === slug)!;
  const entry = meta[`news/world-rapid-blitz-2026/${slug}`];

  it("is the page's entry in route-meta too, dated the day itself or later", () => {
    expect(entry.heading).toBe(report.heading);
    expect(entry.ogTitle).toBe(report.heading);
    expect(entry.dateModified! >= day.date).toBe(true);
  });

  // the public source copy leaves the photos out as media
  it.skipIf(!existsSync('public/assets/share'))('shows photos that exist, in every size, and are credited', () => {
    for (const p of [report.photo, ...report.sections.flatMap((s) => (s.photo ? [s.photo] : []))]) {
      expect(existsSync(`public${p.src}`), p.src).toBe(true);
      expect(hasResponsiveVersions(p.src), p.src).toBe(true);
      const credits = readFileSync(`public${p.src.replace(/[^/]+$/, 'CREDITS.md')}`, 'utf8');
      const line = credits.split('\n').find((l) => l.includes(`\`${p.src.split('/').pop()}\``));
      expect(line, p.src).toContain(p.credit);
    }
  });

  it.skipIf(!existsSync('public/assets/share'))('shows Shorts whose poster exists, with a full upload time', () => {
    for (const s of report.sections.flatMap((x) => (x.short ? [x.short] : []))) {
      expect(existsSync(`public${s.poster}`), s.poster).toBe(true);
      expect(s.uploaded).toMatch(/T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/);
    }
  });

  it('names as winners the first of each standings, with their points', () => {
    report.winners?.answers.forEach((a, i) => {
      // The blitz champion comes out of the knockout, so he is one of the first four of the Swiss, not always its winner.
      const first = report.standings[i].rows.slice(0, slug === 'blitz-day-2' ? 4 : 1).find((r) => a.startsWith(r.name))!;
      expect(first, a).toBeDefined();
      expect(a).toContain(`${first.points} points`);
    });
  });

  it('has its standings in order of points', () => {
    const value = (p: string) => parseInt(p, 10) + (p.includes('½') ? 0.5 : 0);
    for (const table of report.standings) {
      const points = table.rows.map((r) => value(r.points));
      expect(points).toEqual([...points].sort((a, b) => b - a));
    }
  });
});

/** Day 1 was published and the News page and menu did not show it (owner, 2026-12-27). */
it('lists every day reported or live in the news, newest day first', () => {
  const published = EVENT_DAYS.filter((d) => DAY_REPORTS[d.slug] ?? d.live).reverse();
  expect(newsArticles.filter((a) => a.href.startsWith('/news/world-rapid-blitz-2026/')).map((a) => [a.href, a.title]))
    .toEqual(published.map((d) => [dayPath(d.slug), (DAY_REPORTS[d.slug] ?? d.live)!.heading]));
});
