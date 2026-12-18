import { describe, expect, it } from 'vitest';
import {
  FEATURES,
  PLANS,
  featuresAddedBy,
  formatPrice,
  planIncludes,
  previousPlan,
  yearlySavingPercent,
} from './plans';
import { SITE, siteUrl } from './site.config';

describe('plans data', () => {
  it('has Free, Basic and Pro with the approved prices', () => {
    expect(PLANS.map((p) => [p.id, p.price.monthly, p.price.yearly])).toEqual([
      ['free', 0, 0],
      ['basic', 599, 6000],
      ['pro', 899, 8000],
    ]);
  });

  it('gives every feature a unique key and a known plan', () => {
    const keys = FEATURES.map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const f of FEATURES) expect(PLANS.some((p) => p.id === f.minPlan)).toBe(true);
  });

  it('marks every AI feature as coming soon on Pro', () => {
    for (const f of FEATURES.filter((x) => x.key.startsWith('ai.'))) {
      expect(f.minPlan).toBe('pro');
      expect(f.comingSoon).toBe(true);
    }
  });
});

describe('plan helpers', () => {
  it('computes yearly savings', () => {
    const [free, basic, pro] = PLANS;
    expect(free && yearlySavingPercent(free)).toBe(0);
    expect(basic && yearlySavingPercent(basic)).toBe(17); // ₹7,188 → ₹6,000 saves 16.5 %
    expect(pro && yearlySavingPercent(pro)).toBe(26); // ₹10,788 → ₹8,000 saves 25.8 %
  });

  it('includes lower-plan features in higher plans', () => {
    expect(planIncludes('pro', 'pdf.board')).toBe(true);
    expect(planIncludes('basic', 'pdf.board')).toBe(true);
    expect(planIncludes('free', 'pdf.board')).toBe(false);
    expect(planIncludes('pro', 'unknown.feature')).toBe(false);
  });

  it('lists only the features a plan adds and its previous plan', () => {
    expect(featuresAddedBy('basic').map((f) => f.key)).toEqual(['subjects.unlimited', 'backup.notes', 'pdf.board']);
    expect(previousPlan('pro')?.id).toBe('basic');
    expect(previousPlan('free')).toBeUndefined();
  });

  it('formats rupees with Indian grouping', () => {
    expect(formatPrice(6000)).toBe('₹6,000');
    expect(formatPrice(899)).toBe('₹899');
  });
});

describe('site settings', () => {
  it('uses the sample domain by default and accepts an override', () => {
    expect(siteUrl()).toBe(`https://${SITE.domain}`);
    expect(siteUrl('https://staging.example.pages.dev/')).toBe('https://staging.example.pages.dev');
  });
});
