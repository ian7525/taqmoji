import type { ThemeStore } from './theme';

export const EFFECTS_KEY = 'effects';

/**
 * Whether the seasonal background effects (snow, fireworks) are on. They are on unless the
 * user switched them off. Kept in localStorage, like the theme, so it is read synchronously.
 */
export function loadEffectsEnabled(store: ThemeStore): boolean {
  return store.getItem(EFFECTS_KEY) !== 'off';
}

export function saveEffectsEnabled(store: ThemeStore, enabled: boolean): void {
  store.setItem(EFFECTS_KEY, enabled ? 'on' : 'off');
}
