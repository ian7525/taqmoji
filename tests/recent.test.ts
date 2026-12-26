import { describe, expect, it } from 'vitest';
import { RECENT_KEY, RECENT_LIMIT, addRecent, loadRecent, pushRecent } from '../src/recent';
import { memoryStorage } from './memoryStorage';

describe('pushRecent', () => {
  it('puts the newest first', () => {
    expect(pushRecent(['😀', '❤️'], '👍')).toEqual(['👍', '😀', '❤️']);
  });
  it('moves an existing emoji to the front instead of duplicating', () => {
    expect(pushRecent(['😀', '❤️', '👍'], '❤️')).toEqual(['❤️', '😀', '👍']);
  });
  it('caps the list length', () => {
    const full = Array.from({ length: RECENT_LIMIT }, (_, i) => String(i));
    const next = pushRecent(full, 'new');
    expect(next).toHaveLength(RECENT_LIMIT);
    expect(next[0]).toBe('new');
    expect(next).not.toContain(String(RECENT_LIMIT - 1));
  });
});

describe('loadRecent / addRecent', () => {
  it('starts empty and persists additions', async () => {
    const s = memoryStorage();
    expect(await loadRecent(s)).toEqual([]);
    await addRecent(s, '😀');
    await addRecent(s, '❤️');
    expect(await loadRecent(s)).toEqual(['❤️', '😀']);
  });
  it('ignores corrupt stored data', async () => {
    expect(await loadRecent(memoryStorage({ [RECENT_KEY]: 'oops' }))).toEqual([]);
    expect(await loadRecent(memoryStorage({ [RECENT_KEY]: ['😀', 3] }))).toEqual(['😀']);
  });
});
