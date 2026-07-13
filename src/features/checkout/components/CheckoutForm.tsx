import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormField } from './FormField';
import { selectItems, selectSubtotalMinor, useCartStore } from '@/features/cart/store';
import type { useCheckout } from '@/features/checkout/hooks/useCheckout';
import {
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvc,
  isValidEmail,
  isValidExpiry,
} from '@/features/checkout/utils/validation';
import { Button, Text } from '@/shared/components';
import { formatCurrency } from '@/shared/utils/currency';
import { colors, radius, spacing } from '@/shared/theme';

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

interface CheckoutFormProps {
  /** Owned by CheckoutScreen — success unmounts this form (see screen comment). */
  checkout: ReturnType<typeof useCheckout>;
}

export function CheckoutForm({ checkout }: CheckoutFormProps) {
  const items = useCartStore(selectItems);
  const subtotalMinor = useCartStore(selectSubtotalMinor);

  const { control, handleSubmit } = useForm<CheckoutFormValues>({
    mode: 'onTouched',
    defaultValues: { fullName: '', email: '', cardNumber: '', expiry: '', cvc: '' },
  });

  const submit = handleSubmit((values) => {
    checkout.mutate({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      cardNumber: values.cardNumber.replace(/\s/g, ''),
      amountMinor: subtotalMinor,
      currency: 'USD',
      items: items.map((item) => ({ bookId: item.book.id, quantity: item.quantity })),
    });
  });

  return (
    <View style={styles.form}>
      <FormField
        control={control}
        name="fullName"
        label="Full name"
        autoCapitalize="words"
        placeholder="Ada Lovelace"
        rules={{
          required: 'Name is required',
          minLength: { value: 2, message: 'Enter your full name' },
        }}
      />
      <FormField
        control={control}
        name="email"
        label="Email"
        placeholder="ada@example.com"
        keyboardType="email-address"
        rules={{
          required: 'Email is required',
          validate: (value: string) => isValidEmail(value) || 'Enter a valid email address',
        }}
      />
      <FormField
        control={control}
        name="cardNumber"
        label="Card number"
        placeholder="4242 4242 4242 4242"
        keyboardType="number-pad"
        maxLength={23}
        formatValue={formatCardNumber}
        rules={{
          required: 'Card number is required',
          validate: (value: string) => isValidCardNumber(value) || 'Enter a valid card number',
        }}
      />
      <View style={styles.row}>
        <View style={styles.rowItem}>
          <FormField
            control={control}
            name="expiry"
            label="Expiry"
            placeholder="MM/YY"
            keyboardType="number-pad"
            maxLength={5}
            formatValue={formatExpiry}
            rules={{
              required: 'Expiry is required',
              validate: (value: string) =>
                isValidExpiry(value) || 'Card has expired or date is invalid',
            }}
          />
        </View>
        <View style={styles.rowItem}>
          <FormField
            control={control}
            name="cvc"
            label="CVC"
            placeholder="123"
            keyboardType="number-pad"
            maxLength={4}
            secureTextEntry
            rules={{
              required: 'CVC is required',
              validate: (value: string) => isValidCvc(value) || 'Enter the 3–4 digit code',
            }}
          />
        </View>
      </View>

      {checkout.isError ? (
        <View style={styles.errorBanner} accessibilityRole="alert" testID="payment-error">
          <Text variant="bodySmall" color="danger">
            {checkout.error.message}
          </Text>
        </View>
      ) : null}

      <Button
        label={`Pay ${formatCurrency(subtotalMinor)}`}
        onPress={() => void submit()}
        loading={checkout.isPending}
      />
      <Text variant="caption" color="textMuted" style={styles.hint}>
        Demo payments: any valid card number works — try 4242 4242 4242 4242. Cards ending in 0002
        are declined.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  rowItem: {
    flex: 1,
  },
  errorBanner: {
    backgroundColor: colors.dangerMuted,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    padding: spacing.md,
  },
  hint: {
    textAlign: 'center',
  },
});
