import type { KeyValueStorage } from './types';

export const RECENT_KEY = 'recent';
export const RECENT_LIMIT = 24;

/** Moves the emoji to the front, removes duplicates and caps the length (pure function). */
export function pushRecent(list: string[], emoji: string, limit = RECENT_LIMIT): string[] {
  return [emoji, ...list.filter((e) => e !== emoji)].slice(0, limit);
}

export async function loadRecent(storage: KeyValueStorage): Promise<string[]> {
  const data = await storage.get(RECENT_KEY);
  const value = data[RECENT_KEY];
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

export async function addRecent(storage: KeyValueStorage, emoji: string): Promise<string[]> {
  const next = pushRecent(await loadRecent(storage), emoji);
  await storage.set({ [RECENT_KEY]: next });
  return next;
}
