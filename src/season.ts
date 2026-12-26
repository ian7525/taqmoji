export type Season = 'christmas' | 'newYear';

/**
 * Which seasonal decoration to show on a given day (local time):
 *   - Christmas (snow + lights):  December 1 – December 24
 *   - New Year (fireworks):       December 25 – January 31
 *   - Otherwise: none
 */
export function currentSeason(date: Date): Season | null {
  const month = date.getMonth(); // 0 = January, 11 = December
  const day = date.getDate();
  if (month === 11) return day <= 24 ? 'christmas' : 'newYear';
  if (month === 0) return 'newYear';
  return null;
}

/** The year being celebrated: late December already counts toward next year. */
export function newYearNumber(date: Date): number {
  return date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
}
