import { browser } from 'wxt/browser';
import type { KeyValueStorage } from './types';

/** browser.storage.local wrapped as a KeyValueStorage. */
export const localStorageArea: KeyValueStorage = {
  get: (key) => browser.storage.local.get(key),
  set: (items) => browser.storage.local.set(items),
  remove: (key) => browser.storage.local.remove(key),
};
