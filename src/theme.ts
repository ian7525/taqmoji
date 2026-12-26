export type Theme = 'light' | 'dark';

export const THEME_KEY = 'theme';

/** The saved choice wins; with no (or an invalid) saved choice, follow the system setting. */
export function resolveTheme(saved: string | null, systemDark: boolean): Theme {
  if (saved === 'light' || saved === 'dark') return saved;
  return systemDark ? 'dark' : 'light';
}

/** Minimal subset of window.localStorage, so tests can swap it out. */
export interface ThemeStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Applies the theme to the page via <html data-theme="...">. */
export function applyTheme(root: HTMLElement, theme: Theme): void {
  root.dataset.theme = theme;
}

/**
 * The choice is kept in localStorage (not chrome.storage) because it is synchronous,
 * so the theme is applied right away and the popup does not flash the wrong colors.
 */
export function loadTheme(store: ThemeStore, systemDark: boolean): Theme {
  return resolveTheme(store.getItem(THEME_KEY), systemDark);
}

export function saveTheme(store: ThemeStore, theme: Theme): void {
  store.setItem(THEME_KEY, theme);
}
