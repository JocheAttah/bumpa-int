import type { TextStyle } from 'react-native';

/**
 * Type ramp. System fonts (SF Pro / Roboto) keep bundle size at zero and match
 * platform conventions; the ramp gives consistent hierarchy across screens.
 */
export const typography = {
  heading: { fontSize: 28, fontWeight: '700', lineHeight: 34, letterSpacing: -0.4 },
  title: { fontSize: 20, fontWeight: '600', lineHeight: 26 },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 22 },
  bodySmall: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
  button: { fontSize: 16, fontWeight: '600', lineHeight: 20 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
