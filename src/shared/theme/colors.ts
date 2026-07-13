/**
 * Semantic color tokens. Components reference these by meaning (text, surface,
 * primary) rather than raw hex values, so a future rebrand or dark mode is a
 * change to this file, not a codebase-wide hunt.
 */
export const colors = {
  text: '#1C1917',
  textMuted: '#78716C',
  textInverse: '#FFFFFF',
  background: '#FAF9F7',
  surface: '#FFFFFF',
  border: '#E7E5E4',
  primary: '#9A3412',
  primaryPressed: '#7C2D12',
  primaryMuted: '#FFEDD5',
  danger: '#DC2626',
  dangerMuted: '#FEE2E2',
  success: '#16A34A',
  skeleton: '#E7E5E4',
} as const;

export type ColorToken = keyof typeof colors;
