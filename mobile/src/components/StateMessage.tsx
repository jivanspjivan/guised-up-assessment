import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { radii, sizing, spacing, typography } from '../theme/tokens';

type Props = {
  title: string;
  message: string;
  variant: 'empty' | 'search' | 'error';
  actionLabel?: string;
  onAction?: () => void;
};

export const StateMessage = memo(function StateMessage({
  title,
  message,
  variant,
  actionLabel,
  onAction,
}: Props) {
  const isError = variant === 'error';

  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.illustration, isError && styles.errorIllustration]}
      >
        {isError ? (
          <>
            <View style={styles.errorRing} />
            <Text style={styles.errorMark}>!</Text>
          </>
        ) : (
          <>
            <View style={[styles.connectionDot, styles.connectionDotLeft]} />
            <View style={styles.connectionLine} />
            <View style={[styles.connectionDot, styles.connectionDotCenter]} />
            <View style={[styles.connectionLine, styles.connectionLineRight]} />
            <View style={[styles.connectionDot, styles.connectionDotRight]} />
            {variant === 'search' ? <Text style={styles.searchMark}>⌕</Text> : null}
          </>
        )}
      </View>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityLabel={`${actionLabel}. ${message}`}
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  illustration: {
    alignItems: 'center',
    backgroundColor: colors.primaryMist,
    borderColor: colors.primaryMistBorder,
    borderRadius: radii.lg,
    borderWidth: 1,
    height: 88,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
    maxWidth: 224,
  },
  errorIllustration: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerSoft,
  },
  connectionDot: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderRadius: radii.pill,
    borderWidth: 2,
    height: 18,
    position: 'absolute',
    width: 18,
  },
  connectionDotLeft: { left: 38, top: 39 },
  connectionDotCenter: { height: 26, left: 99, top: 31, width: 26 },
  connectionDotRight: { right: 38, top: 39 },
  connectionLine: {
    backgroundColor: colors.heroAccent,
    height: 2,
    left: 54,
    position: 'absolute',
    top: 47,
    width: 48,
  },
  connectionLineRight: { left: 123 },
  searchMark: {
    color: colors.primary,
    fontSize: 19,
    fontWeight: '700',
    position: 'absolute',
  },
  errorRing: {
    borderColor: colors.danger,
    borderRadius: radii.pill,
    borderWidth: 2,
    height: 40,
    width: 40,
  },
  errorMark: {
    color: colors.danger,
    fontSize: 20,
    fontWeight: '800',
    position: 'absolute',
  },
  title: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 24,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  message: {
    color: colors.inkMuted,
    fontSize: typography.subtitle,
    lineHeight: 21,
    marginTop: spacing.xs,
    maxWidth: 320,
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    justifyContent: 'center',
    marginTop: spacing.lg,
    minHeight: sizing.minimumTouchTarget,
    paddingHorizontal: spacing.lg,
  },
  buttonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.98 }],
  },
});
