import { describe, expect, it } from 'vitest';
import { currentSeason, newYearNumber } from '../src/season';

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);

describe('currentSeason', () => {
  it('Christmas runs December 1–24', () => {
    expect(currentSeason(d(2026, 12, 1))).toBe('christmas');
    expect(currentSeason(d(2026, 12, 24))).toBe('christmas');
  });
  it('New Year runs December 25 – January 31', () => {
    expect(currentSeason(d(2026, 12, 25))).toBe('newYear');
    expect(currentSeason(d(2026, 12, 31))).toBe('newYear');
    expect(currentSeason(d(2027, 1, 1))).toBe('newYear');
    expect(currentSeason(d(2027, 1, 31))).toBe('newYear');
  });
  it('is off the rest of the year', () => {
    expect(currentSeason(d(2027, 2, 1))).toBeNull();
    expect(currentSeason(d(2026, 11, 30))).toBeNull();
    expect(currentSeason(d(2026, 7, 4))).toBeNull();
  });
});

describe('newYearNumber', () => {
  it('late December celebrates the coming year', () => {
    expect(newYearNumber(d(2026, 12, 25))).toBe(2027);
    expect(newYearNumber(d(2027, 1, 15))).toBe(2027);
  });
  it('moves on every year by itself', () => {
    expect(newYearNumber(d(2027, 12, 25))).toBe(2028);
    expect(newYearNumber(d(2028, 1, 10))).toBe(2028);
    expect(newYearNumber(d(2028, 12, 31))).toBe(2029);
  });
});
