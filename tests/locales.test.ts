import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const load = (locale: string) =>
  JSON.parse(readFileSync(`public/_locales/${locale}/messages.json`, 'utf8')) as Record<string, { message: string }>;

describe('locales', () => {
  it('zh_TW translates every English message', () => {
    expect(Object.keys(load('zh_TW')).sort()).toEqual(Object.keys(load('en')).sort());
  });
  it('uiLang is a supported language code', () => {
    expect(load('en').uiLang?.message).toBe('en');
    expect(load('zh_TW').uiLang?.message).toBe('zh');
  });
});
