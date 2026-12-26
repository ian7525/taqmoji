import type { Category, Lang, Sticker } from './types';

/** Searches every category by keyword (English and Chinese) and returns unique matches. */
export function searchStickers(categories: Category[], query: string): Sticker[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const seen = new Set<string>();
  const results: Sticker[] = [];
  for (const cat of categories) {
    for (const item of cat.items) {
      if (seen.has(item.emoji)) continue;
      const haystack = [item.emoji, cat.name.en, cat.name.zh, ...item.en, ...item.zh].join(' ').toLowerCase();
      if (terms.every((t) => haystack.includes(t))) {
        seen.add(item.emoji);
        results.push(item);
      }
    }
  }
  return results;
}

/** Looks up full data for an emoji (used to show names in the Recent tab). */
export function findSticker(categories: Category[], emoji: string): Sticker {
  for (const cat of categories) {
    const hit = cat.items.find((i) => i.emoji === emoji);
    if (hit) return hit;
  }
  return { emoji, en: [], zh: [] };
}

/** Tooltip name in the given language, falling back to English, then the emoji itself. */
export function stickerName(sticker: Sticker, lang: Lang): string {
  return sticker[lang][0] ?? sticker.en[0] ?? sticker.emoji;
}
