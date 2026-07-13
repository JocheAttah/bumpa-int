import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, spacing } from '@/shared/theme';

interface ScreenProps {
  children: React.ReactNode;
  /** Stack headers already cover the top inset, so default to bottom only. */
  edges?: readonly Edge[];
  /** Disable for screens that manage their own insets (e.g. full-bleed lists). */
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Screen({ children, edges = ['bottom'], padded = true, style }: ScreenProps) {
  return (
    <SafeAreaView edges={edges} style={styles.safeArea}>
      <View style={[styles.content, padded && styles.padded, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: spacing.lg,
  },
});
