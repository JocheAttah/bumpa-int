import { StyleSheet, View } from 'react-native';

import { Button, Price, Screen, Text } from '@/shared/components';
import { spacing } from '@/shared/theme';

/**
 * Temporary design-system showcase; replaced by the books list in Phase 4.
 */
export default function HomeScreen() {
  return (
    <Screen>
      <View style={styles.content}>
        <Text variant="heading">The Book Nook</Text>
        <Text color="textMuted">Bookstore coming soon</Text>
        <Price amount={1299} size="lg" />
        <Button label="Browse books" onPress={() => undefined} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
});
