import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Text } from './Text';
import { colors, radius, spacing, type ColorToken } from '@/shared/theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

const variantTokens: Record<
  ButtonVariant,
  { container: ViewStyle; pressed: ViewStyle; textColor: ColorToken }
> = {
  primary: {
    container: { backgroundColor: colors.primary },
    pressed: { backgroundColor: colors.primaryPressed },
    textColor: 'textInverse',
  },
  secondary: {
    container: { backgroundColor: colors.primaryMuted },
    pressed: { backgroundColor: colors.border },
    textColor: 'primary',
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    pressed: { backgroundColor: colors.primaryMuted },
    textColor: 'primary',
  },
};

export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = !!disabled || loading;
  const tokens = variantTokens[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      hitSlop={spacing.xs}
      style={({ pressed }) => [
        styles.base,
        tokens.container,
        pressed && tokens.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          testID="button-spinner"
          color={variant === 'primary' ? colors.textInverse : colors.primary}
        />
      ) : (
        <Text variant="button" color={tokens.textColor}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    minHeight: 48, // comfortable touch target (a11y)
  },
  disabled: {
    opacity: 0.5,
  },
});
