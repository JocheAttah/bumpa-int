import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors, typography, type ColorToken, type TypographyVariant } from '@/shared/theme';

interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  color?: ColorToken;
}

/**
 * Themed replacement for React Native's Text. Constrains styling to the type
 * ramp and color tokens so screens can't drift from the design system.
 */
export function Text({ variant = 'body', color = 'text', style, ...rest }: TextProps) {
  return <RNText style={[typography[variant], { color: colors[color] }, style]} {...rest} />;
}
