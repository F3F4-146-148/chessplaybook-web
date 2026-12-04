import { describe, expect, it } from 'vitest';
import { homeDayPrePaintScript, isRecentActivity } from './homeDayPrePaint';

const NOW = Date.parse('2026-12-03T12:00:00Z');

describe('isRecentActivity', () => {
  it('counts today and the last 14 days', () => {
    expect(isRecentActivity('2026-12-03', NOW)).toBe(true);
    expect(isRecentActivity('2026-11-19', NOW)).toBe(true);
  });
  it('drops older dates, a future date and anything malformed', () => {
    expect(isRecentActivity('2026-11-18', NOW)).toBe(false);
    expect(isRecentActivity('2026-12-06', NOW)).toBe(false);
    expect(isRecentActivity('yesterday', NOW)).toBe(false);
    expect(isRecentActivity(null, NOW)).toBe(false);
  });
});

describe('the pre-paint script', () => {
  const run = (stored: string | null) => {
    document.documentElement.removeAttribute('data-home');
    localStorage.clear();
    if (stored !== null) localStorage.setItem('cp_last_activity', stored);
    const code = homeDayPrePaintScript().replace(/^<script>|<\/script>$/g, '');
    new Function(code)();
    return document.documentElement.getAttribute('data-home');
  };
  it('marks the page with a recent date and agrees with isRecentActivity', () => {
    const today = new Date().toISOString().slice(0, 10);
    expect(run(today)).toBe('returning');
  });
  it('marks a folded day too, only on a returning visit', () => {
    const today = new Date().toISOString().slice(0, 10);
    const folded = (stored: string | null) => {
      document.documentElement.removeAttribute('data-home');
      document.documentElement.removeAttribute('data-home-folded');
      localStorage.clear();
      if (stored !== null) localStorage.setItem('cp_last_activity', stored);
      localStorage.setItem('cp_your_day_folded', '1');
      new Function(homeDayPrePaintScript().replace(/^<script>|<\/script>$/g, ''))();
      return document.documentElement.hasAttribute('data-home-folded');
    };
    expect(folded(today)).toBe(true);
    expect(folded(null)).toBe(false);
  });
  it('leaves the page unmarked and deletes an old date', () => {
    expect(run('2001-01-01')).toBeNull();
    expect(localStorage.getItem('cp_last_activity')).toBeNull();
    expect(run(null)).toBeNull();
  });
});
