import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from 'react-hook-form';
import { StyleSheet, TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { Text } from '@/shared/components';
import { colors, radius, spacing, typography } from '@/shared/theme';

interface FormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  rules?: RegisterOptions<T, Path<T>>;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  autoCapitalize?: 'none' | 'words';
  secureTextEntry?: boolean;
  /** Input mask applied as the user types (card spacing, expiry slash). */
  formatValue?: (raw: string) => string;
}

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  rules,
  placeholder,
  keyboardType,
  maxLength,
  autoCapitalize = 'none',
  secureTextEntry,
  formatValue,
}: FormFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <View style={styles.field}>
          <Text variant="bodySmall" style={styles.label}>
            {label}
          </Text>
          <TextInput
            value={value}
            onChangeText={(raw) => onChange(formatValue ? formatValue(raw) : raw)}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor={colors.textMuted}
            keyboardType={keyboardType}
            maxLength={maxLength}
            autoCapitalize={autoCapitalize}
            autoCorrect={false}
            secureTextEntry={secureTextEntry}
            style={[styles.input, error && styles.inputError]}
            accessibilityLabel={label}
            accessibilityHint={error?.message}
            testID={`field-${name}`}
          />
          {error?.message ? (
            <Text variant="caption" color="danger" accessibilityRole="alert">
              {error.message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  label: {
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: typography.body.fontSize,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.danger,
  },
});
