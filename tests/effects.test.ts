import { describe, expect, it } from 'vitest';
import { EFFECTS_KEY, loadEffectsEnabled, saveEffectsEnabled } from '../src/effects';
import type { ThemeStore } from '../src/theme';

const memoryStore = (): ThemeStore & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};

describe('seasonal effects setting', () => {
  it('is on by default', () => {
    expect(loadEffectsEnabled(memoryStore())).toBe(true);
  });
  it('remembers switching off and back on', () => {
    const store = memoryStore();
    saveEffectsEnabled(store, false);
    expect(store.data.get(EFFECTS_KEY)).toBe('off');
    expect(loadEffectsEnabled(store)).toBe(false);
    saveEffectsEnabled(store, true);
    expect(loadEffectsEnabled(store)).toBe(true);
  });
  it('treats unknown saved values as on', () => {
    const store = memoryStore();
    store.setItem(EFFECTS_KEY, 'maybe');
    expect(loadEffectsEnabled(store)).toBe(true);
  });
});
