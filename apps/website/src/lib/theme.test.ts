import { describe, expect, it } from 'vitest';

import { THEME_BOOTSTRAP, THEME_KEY, resolveTheme } from './theme';

describe('resolveTheme', () => {
  it('uses the saved choice over the system setting', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('follows the system when nothing valid is saved', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
    expect(resolveTheme('purple', true)).toBe('dark');
  });
});

describe('THEME_BOOTSTRAP', () => {
  it('reads the same storage key as the app', () => {
    expect(THEME_BOOTSTRAP).toContain(`'${THEME_KEY}'`);
  });

  it('is valid JavaScript', () => {
    expect(() => new Function(THEME_BOOTSTRAP)).not.toThrow();
  });
});
