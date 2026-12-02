import { describe, expect, it } from 'vitest';
import { perMonth } from './PremiumBand';

/* The band's "a month, billed once a year" line, in Stripe's minor units (review, 2026-12-02). */
describe('perMonth', () => {
  it('JPY has no minor unit: ¥3,990 a year is about ¥333 a month, not ¥3.33', () => {
    const s = perMonth(3990, 'JPY')!;
    expect(s.replace(/[^\d.]/g, '')).toMatch(/^33[23]$/);
  });
  it('USD in cents: $25 a year is $2.08 a month', () => {
    expect(perMonth(2500, 'USD')).toMatch(/2\.08/);
  });
  it('HUF is stored in hundredths by Stripe and shown without decimals', () => {
    expect(perMonth(1_000_000, 'HUF')!.replace(/[^\d]/g, '')).toBe('833');
  });
});
