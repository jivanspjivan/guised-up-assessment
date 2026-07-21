import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../theme/colors';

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
        placeholderTextColor="#59645F"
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
          hitSlop={10}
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
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 50,
    paddingHorizontal: 12,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 1,
  },
  containerFocused: {
    borderColor: colors.primary,
    borderWidth: 1.5,
    shadowOpacity: 0.08,
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 13,
    height: 30,
    justifyContent: 'center',
    marginRight: 8,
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
    paddingVertical: 10,
  },
  clearButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  clearText: {
    color: colors.inkMuted,
    fontSize: 21,
    lineHeight: 23,
  },
  pressed: {
    opacity: 0.65,
  },
});
