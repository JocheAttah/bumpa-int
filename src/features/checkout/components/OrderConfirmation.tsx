import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Text } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';

interface OrderConfirmationProps {
  orderId: string;
}

export function OrderConfirmation({ orderId }: OrderConfirmationProps) {
  const router = useRouter();

  return (
    <View style={styles.container} testID="order-confirmation">
      <Ionicons name="checkmark-circle" size={64} color={colors.success} />
      <Text variant="heading" style={styles.centered}>
        Order confirmed!
      </Text>
      <Text color="textMuted" style={styles.centered}>
        Thanks for shopping at The Book Nook. Your order number is{' '}
        <Text color="text" style={styles.orderId}>
          {orderId}
        </Text>
        .
      </Text>
      <Button label="Back to books" onPress={() => router.dismissTo('/')} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  centered: {
    textAlign: 'center',
  },
  orderId: {
    fontWeight: '700',
  },
  button: {
    marginTop: spacing.md,
    minWidth: 200,
  },
});
