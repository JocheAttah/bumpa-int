import { memo } from 'react';
import { StyleSheet } from 'react-native';

import { Text } from './Text';
import { formatCurrency } from '@/shared/utils/currency';
import type { ColorToken, TypographyVariant } from '@/shared/theme';

type PriceSize = 'sm' | 'md' | 'lg';

interface PriceProps {
  /** Integer minor units (cents). 1299 renders as $12.99. */
  amount: number;
  currency?: string;
  size?: PriceSize;
  color?: ColorToken;
}

const variantBySize: Record<PriceSize, TypographyVariant> = {
  sm: 'bodySmall',
  md: 'body',
  lg: 'title',
};

/**
 * Single source of truth for displaying money. Memoized because it renders
 * inside every book list row.
 */
export const Price = memo(function Price({
  amount,
  currency = 'USD',
  size = 'md',
  color = 'text',
}: PriceProps) {
  const formatted = formatCurrency(amount, currency);

  return (
    <Text
      variant={variantBySize[size]}
      color={color}
      style={styles.price}
      accessibilityLabel={`Price: ${formatted}`}
    >
      {formatted}
    </Text>
  );
});

const styles = StyleSheet.create({
  price: { fontWeight: '600' },
});
