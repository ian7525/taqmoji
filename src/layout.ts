const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Number of user-visible characters (a ZWJ emoji or a flag counts as one). */
export function graphemeCount(text: string): number {
  let n = 0;
  for (const _ of segmenter.segment(text)) n++;
  return n;
}

/**
 * How many of the grid's 8 columns an item takes: a single emoji or symbol fits one
 * square cell; kaomoji and decorations get a wider cell depending on their length.
 */
export function cellSpan(text: string): 1 | 2 | 4 | 8 {
  const n = graphemeCount(text);
  if (n <= 1) return 1;
  if (n <= 4) return 2;
  if (n <= 12) return 4;
  return 8;
}
