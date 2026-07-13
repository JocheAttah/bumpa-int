import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

/**
 * Persistence seam (ADR-011): MMKV when the native module is present (dev
 * builds — synchronous, encrypted-capable, ~30x faster than AsyncStorage),
 * AsyncStorage otherwise (Expo Go, web, tests). Consumers depend on the
 * zustand StateStorage contract, never on a concrete engine.
 */
function createMmkvStorage(): StateStorage | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- optional native module, resolved at runtime
    const { createMMKV } = require('react-native-mmkv') as typeof import('react-native-mmkv');
    const mmkv = createMMKV({ id: 'book-nook' });
    return {
      getItem: (key) => mmkv.getString(key) ?? null,
      setItem: (key, value) => mmkv.set(key, value),
      removeItem: (key) => {
        mmkv.remove(key);
      },
    };
  } catch {
    // native module unavailable (Expo Go / web / Jest) — fall back
    return null;
  }
}

export const appStorage: StateStorage = createMmkvStorage() ?? {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};
