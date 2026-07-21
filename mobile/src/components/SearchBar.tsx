import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../theme/colors';
import { radii, sizing, spacing } from '../theme/tokens';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  loading: boolean;
};

export function SearchBar({ value, onChangeText, loading }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, focused && styles.containerFocused]}>
      <View style={styles.iconWrap} accessibilityElementsHidden>
        <Text style={styles.icon}>⌕</Text>
      </View>
      <TextInput
        accessibilityLabel="Search posts by meaning"
        autoCapitalize="none"
        autoCorrect
        onBlur={() => setFocused(false)}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        placeholder="Try “funny travel stories”"
        placeholderTextColor={colors.placeholder}
        returnKeyType="search"
        selectionColor={colors.primary}
        style={styles.input}
        value={value}
      />
      {loading ? <ActivityIndicator color={colors.primary} size="small" /> : null}
      {value.length > 0 && !loading ? (
        <Pressable
          accessibilityLabel="Clear search"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => onChangeText('')}
          style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
        >
          <Text style={styles.clearText}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    height: sizing.searchHeight,
    paddingHorizontal: spacing.sm,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.025,
    shadowRadius: 8,
    elevation: 1,
  },
  containerFocused: {
    borderColor: colors.primary,
    borderWidth: 1.5,
    shadowOpacity: 0.05,
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    height: 30,
    justifyContent: 'center',
    marginRight: spacing.xs,
    width: 30,
  },
  icon: {
    color: colors.primary,
    fontSize: 19,
    marginTop: -2,
  },
  input: {
    color: colors.ink,
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  clearButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  clearText: {
    color: colors.inkMuted,
    fontSize: 21,
    lineHeight: 23,
  },
  pressed: {
    opacity: 0.55,
    transform: [{ scale: 0.96 }],
  },
});
