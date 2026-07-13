import { StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { spacing } from '@/shared/theme';

interface EmptyStateProps {
  title: string;
  subtitle?: string;
}

export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text variant="title" style={styles.centered}>
        {title}
      </Text>
      {subtitle ? (
        <Text color="textMuted" style={styles.centered}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  centered: {
    textAlign: 'center',
  },
});
