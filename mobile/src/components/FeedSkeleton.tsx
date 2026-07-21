import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/tokens';
import { Shimmer } from './Shimmer';

function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Shimmer style={styles.avatar} />
        <View style={styles.authorLines}>
          <Shimmer style={[styles.line, styles.name]} />
          <Shimmer style={[styles.line, styles.meta]} />
        </View>
      </View>
      <Shimmer style={[styles.line, styles.bodyLong]} />
      <Shimmer style={[styles.line, styles.bodyMedium]} />
      <Shimmer style={[styles.line, styles.bodyShort]} />
      <View style={styles.divider} />
      <Shimmer style={[styles.line, styles.action]} />
    </View>
  );
}

export function FeedSkeleton() {
  return (
    <View accessibilityLabel="Loading feed" style={styles.container}>
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.xxs,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  avatar: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  authorLines: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  line: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.sm,
    height: spacing.sm,
  },
  name: {
    width: '42%',
  },
  meta: {
    marginTop: spacing.xs,
    width: '31%',
  },
  bodyLong: {
    height: spacing.sm,
    marginTop: spacing.lg,
    width: '96%',
  },
  bodyMedium: {
    height: spacing.sm,
    marginTop: spacing.xs,
    width: '84%',
  },
  bodyShort: {
    height: spacing.sm,
    marginTop: spacing.xs,
    width: '52%',
  },
  divider: {
    backgroundColor: colors.border,
    height: StyleSheet.hairlineWidth,
    marginTop: 24,
  },
  action: {
    height: 12,
    marginTop: 16,
    width: '24%',
  },
});
