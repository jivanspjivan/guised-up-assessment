import { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../theme/colors';
import { motion, radii, sizing, spacing } from '../theme/tokens';
import { Shimmer } from './Shimmer';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  loading: boolean;
};

export function SearchBar({ value, onChangeText, loading }: Props) {
  const [focused, setFocused] = useState(false);
  const focusScale = useRef(new Animated.Value(1)).current;

  const setFocusState = (nextFocused: boolean) => {
    setFocused(nextFocused);
    Animated.timing(focusScale, {
      duration: motion.fast,
      toValue: nextFocused ? 1.006 : 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        focused && styles.containerFocused,
        { transform: [{ scale: focusScale }] },
      ]}
    >
      <View style={styles.iconWrap} accessibilityElementsHidden>
        <Text style={styles.icon}>⌕</Text>
      </View>
      <TextInput
        accessibilityLabel="Search posts by meaning"
        autoCapitalize="none"
        autoCorrect
        maxFontSizeMultiplier={1.35}
        onBlur={() => setFocusState(false)}
        onChangeText={onChangeText}
        onFocus={() => setFocusState(true)}
        placeholder="Try “funny travel stories”"
        placeholderTextColor={colors.placeholder}
        returnKeyType="search"
        selectionColor={colors.primary}
        style={styles.input}
        value={value}
      />
      {loading ? <Shimmer style={styles.loadingDot} /> : null}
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
    </Animated.View>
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
  loadingDot: {
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    height: spacing.xs,
    marginHorizontal: spacing.xs,
    width: spacing.xs,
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
