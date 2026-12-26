import { describe, expect, it } from 'vitest';
import { categories } from '../src/stickers';
import { findSticker, searchStickers, stickerName } from '../src/search';

const emojis = (q: string) => searchStickers(categories, q).map((s) => s.emoji);

describe('searchStickers', () => {
  it('finds by Chinese keyword', () => {
    expect(emojis('愛心')).toContain('❤️');
    expect(emojis('珍奶')).toEqual(['🧋']);
  });
  it('finds by English keyword, case-insensitive', () => {
    expect(emojis('panda')).toEqual(['🐼']);
    expect(emojis('smile')).toContain('😀');
    expect(emojis('HEART')).toContain('💙');
  });
  it('matches the category name in either language', () => {
    expect(emojis('動物')).toContain('🐶');
    expect(emojis('animals')).toContain('🐶');
  });
  it('requires every term to match', () => {
    expect(emojis('愛心 blue')).toEqual(['💙']);
  });
  it('returns nothing for empty or unknown queries', () => {
    expect(emojis('   ')).toEqual([]);
    expect(emojis('zzqqxx')).toEqual([]);
  });
  it('returns no duplicates', () => {
    const r = emojis('o');
    expect(new Set(r).size).toBe(r.length);
  });
});

describe('findSticker / stickerName', () => {
  it('returns data for a known emoji and a bare entry for an unknown one', () => {
    const panda = findSticker(categories, '🐼');
    expect(stickerName(panda, 'en')).toBe('panda');
    expect(stickerName(panda, 'zh')).toBe('熊貓');
    expect(findSticker(categories, '🦩')).toEqual({ emoji: '🦩', en: [], zh: [] });
  });
  it('falls back to English, then to the emoji itself', () => {
    expect(stickerName({ emoji: '🦩', en: ['flamingo'], zh: [] }, 'zh')).toBe('flamingo');
    expect(stickerName({ emoji: '🦩', en: [], zh: [] }, 'zh')).toBe('🦩');
  });
});

describe('stickers data', () => {
  it('has unique ids, bilingual names, and keywords in both languages', () => {
    const ids = categories.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of categories) {
      const e = c.items.map((i) => i.emoji);
      expect(new Set(e).size, c.id).toBe(e.length);
      expect(c.name.en && c.name.zh, c.id).toBeTruthy();
      for (const i of c.items) {
        expect(i.en.length, i.emoji).toBeGreaterThan(0);
        expect(i.zh.length, i.emoji).toBeGreaterThan(0);
      }
    }
  });
});
