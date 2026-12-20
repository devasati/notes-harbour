import { describe, expect, it } from 'vitest';

import { SESSION_KEY } from './api/session';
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

/** Runs the start-up script against a stand-in page and storage; returns what it set on <html>. */
function runBootstrap(saved: Record<string, string>) {
  const dataset: Record<string, string> = {};
  const classes = new Set<string>();
  const document = { documentElement: { dataset, classList: { add: (name: string) => classes.add(name) } } };
  const localStorage = { getItem: (key: string) => saved[key] ?? null };
  new Function('document', 'localStorage', THEME_BOOTSTRAP)(document, localStorage);
  return { dataset, classes };
}

describe('THEME_BOOTSTRAP before the first paint', () => {
  it('applies the saved theme and marks JavaScript as on', () => {
    const { dataset, classes } = runBootstrap({ [THEME_KEY]: 'dark' });
    expect(dataset['theme']).toBe('dark');
    expect(classes.has('js')).toBe(true);
  });

  it('marks the page signed in only when the hint is set (so the header never flashes "Sign in")', () => {
    expect(runBootstrap({ [SESSION_KEY]: '1' }).dataset['session']).toBe('in');
    expect(runBootstrap({}).dataset['session']).toBeUndefined();
    expect(runBootstrap({ [SESSION_KEY]: 'yes' }).dataset['session']).toBeUndefined();
  });
});
