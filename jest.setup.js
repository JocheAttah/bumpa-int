// Official in-memory mock — the persistence seam falls back to AsyncStorage
// in test environments (no MMKV native module under Jest).
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
