import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Text } from '@/shared/components';
import { colors, radius, spacing, typography } from '@/shared/theme';

interface BooksSearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
}

export function BooksSearchBar({ value, onChangeText }: BooksSearchBarProps) {
  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search titles or authors"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Search books"
        testID="books-search-input"
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={spacing.sm}
          style={styles.clear}
        >
          <Text color="textMuted">✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: typography.body.fontSize,
    color: colors.text,
  },
  clear: {
    paddingHorizontal: spacing.lg,
  },
});
