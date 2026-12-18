/**
 * useTheme — the current light/dark theme and a function to toggle it.
 *
 * Why useSyncExternalStore: the theme lives outside React (the <html data-theme> attribute, localStorage and the
 * system setting). This hook subscribes to all three, so every component re-renders when any of them changes —
 * including when the user flips their system theme while the page is open.
 *
 * On the server (pre-rendering) the theme is unknown, so it returns `null`; the real value arrives after hydration.
 */
import { useSyncExternalStore } from 'react';

import { type Theme, THEME_CHANGE_EVENT, applyTheme, readSavedTheme, resolveTheme } from '../lib/theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Calls `onChange` whenever the system theme, our saved choice, or another tab's choice changes. */
function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener('change', onChange);
  window.addEventListener(THEME_CHANGE_EVENT, onChange); // fired by applyTheme() in this tab
  window.addEventListener('storage', onChange); // fired when another tab saves a theme
  return () => {
    media.removeEventListener('change', onChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

const getSnapshot = (): Theme => resolveTheme(readSavedTheme(), window.matchMedia(DARK_QUERY).matches);
const getServerSnapshot = (): Theme | null => null;

export function useTheme(): { theme: Theme | null; toggle: () => void } {
  const theme = useSyncExternalStore<Theme | null>(subscribe, getSnapshot, getServerSnapshot);
  const toggle = () => applyTheme(theme === 'dark' ? 'light' : 'dark');
  return { theme, toggle };
}
