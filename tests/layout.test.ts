import { describe, expect, it } from 'vitest';
import { categories } from '../src/stickers';
import { cellSpan, graphemeCount } from '../src/layout';

describe('graphemeCount', () => {
  it('counts a ZWJ emoji or a variation selector as one character', () => {
    expect(graphemeCount('😵‍💫')).toBe(1);
    expect(graphemeCount('❤️')).toBe(1);
    expect(graphemeCount('ʕ•ᴥ•ʔ')).toBe(5);
  });
});

describe('cellSpan', () => {
  it('keeps single emoji and symbols in one square cell', () => {
    expect(cellSpan('😀')).toBe(1);
    expect(cellSpan('✿')).toBe(1);
  });
  it('gives kaomoji and decorations wider cells by length', () => {
    expect(cellSpan('♡ ♡')).toBe(2);
    expect(cellSpan('ʕ•ᴥ•ʔ')).toBe(4);
    expect(cellSpan('(╯°□°)╯︵ ┻━┻')).toBe(4);
    expect(cellSpan('・゜・。。・゜゜・。。・゜')).toBe(8);
  });
  it('every standard emoji category item fits one cell', () => {
    const emojiCategories = categories.filter((c) => !['kaomoji', 'deco'].includes(c.id));
    for (const c of emojiCategories) for (const i of c.items) expect(cellSpan(i.emoji), `${c.id} ${i.emoji}`).toBe(1);
  });
});
