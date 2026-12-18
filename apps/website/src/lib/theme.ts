/** Light/dark theme (ADR-0011): follows the system until the user chooses; the choice is remembered. */
export type Theme = 'light' | 'dark';
export const THEME_KEY = 'nh-theme';
/** Fired on window after the theme changes, so every theme-aware component re-reads it. */
export const THEME_CHANGE_EVENT = 'nh-theme-change';

/**
 * Runs inline in <head> before the first paint. Keep it tiny and dependency-free. It:
 *  1. applies the saved theme, so the page never flashes the wrong colours;
 *  2. adds the "js" class, so scroll animations only hide content when JavaScript can reveal it again.
 */
export const THEME_BOOTSTRAP = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark'){d.dataset.theme=t}}catch(e){}})();`;

/** The theme in use now: the user's saved choice, else the system setting. */
export function resolveTheme(saved: string | null, systemPrefersDark: boolean): Theme {
  if (saved === 'light' || saved === 'dark') return saved;
  return systemPrefersDark ? 'dark' : 'light';
}

export function readSavedTheme(): string | null {
  try {
    return window.localStorage.getItem(THEME_KEY);
  } catch {
    return null; // storage blocked (private mode): fall back to the system setting
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage blocked: the theme still applies for this page view
  }
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}
