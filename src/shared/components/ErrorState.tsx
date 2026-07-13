import { StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { Text } from './Text';
import { spacing } from '@/shared/theme';

interface ErrorStateProps {
  /** User-presentable message — ApiError.message is already safe to show. */
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}

/** Full-area error view with retry. Shared by every screen that fetches. */
export function ErrorState({ message, onRetry, retrying = false }: ErrorStateProps) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text variant="title" style={styles.centered}>
        Something went wrong
      </Text>
      <Text color="textMuted" style={styles.centered}>
        {message}
      </Text>
      {onRetry ? (
        <Button label="Try again" onPress={onRetry} loading={retrying} style={styles.button} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  centered: {
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.sm,
    minWidth: 160,
  },
});
