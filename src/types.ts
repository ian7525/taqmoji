/** UI language used to pick display names; search always covers both. */
export type Lang = 'en' | 'zh';

export interface Sticker {
  /** The emoji text that gets copied. */
  emoji: string;
  /** English search keywords; the first one is the English tooltip. */
  en: string[];
  /** Chinese search keywords; the first one is the Chinese tooltip. */
  zh: string[];
}

export interface Category {
  id: string;
  /** Icon shown on the tab. */
  icon: string;
  /** Tab label per language. */
  name: Record<Lang, string>;
  items: Sticker[];
}

/** Minimal subset of chrome.storage.local, so tests can swap in an in-memory version. */
export interface KeyValueStorage {
  get(key: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(key: string): Promise<void>;
}
