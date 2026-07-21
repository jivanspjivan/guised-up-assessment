import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  loading: boolean;
};

export function SearchBar({ value, onChangeText, loading }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon} accessibilityElementsHidden>
        ⌕
      </Text>
      <TextInput
        accessibilityLabel="Search posts by meaning"
        autoCapitalize="none"
        autoCorrect
        onChangeText={onChangeText}
        placeholder="Try “funny travel stories”"
        placeholderTextColor={colors.inkMuted}
        returnKeyType="search"
        selectionColor={colors.primary}
        style={styles.input}
        value={value}
      />
      {loading ? <Text style={styles.searching}>•••</Text> : null}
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
    minHeight: 54,
    paddingHorizontal: 15,
  },
  icon: {
    color: colors.primary,
    fontSize: 27,
    marginRight: 8,
    marginTop: -3,
  },
  input: {
    color: colors.ink,
    flex: 1,
    fontSize: 15,
    paddingVertical: 13,
  },
  searching: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1,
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
