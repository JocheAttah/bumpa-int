import type { RefObject } from 'react';
import type { View } from 'react-native';

export interface WindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Promise wrapper over measureInWindow; null when unmounted or zero-sized. */
export function measureViewInWindow(ref: RefObject<View | null>): Promise<WindowRect | null> {
  return new Promise((resolve) => {
    const node = ref.current;
    if (!node) {
      resolve(null);
      return;
    }
    node.measureInWindow((x, y, width, height) => {
      resolve(width > 0 && height > 0 ? { x, y, width, height } : null);
    });
  });
}
