import { describe, expect, it } from 'vitest';
import { THEME_KEY, loadTheme, resolveTheme, saveTheme, type ThemeStore } from '../src/theme';

const memoryStore = (): ThemeStore & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};

describe('resolveTheme', () => {
  it('follows the system when nothing is saved', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
  });
  it('a saved choice overrides the system', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
  it('ignores invalid saved values', () => {
    expect(resolveTheme('purple', true)).toBe('dark');
  });
});

describe('loadTheme / saveTheme', () => {
  it('remembers the choice', () => {
    const store = memoryStore();
    expect(loadTheme(store, false)).toBe('light');
    saveTheme(store, 'dark');
    expect(store.data.get(THEME_KEY)).toBe('dark');
    expect(loadTheme(store, false)).toBe('dark');
  });
});
