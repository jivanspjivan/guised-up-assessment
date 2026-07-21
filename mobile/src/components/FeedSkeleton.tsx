import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/tokens';

function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.avatar} />
        <View style={styles.authorLines}>
          <View style={[styles.line, styles.name]} />
          <View style={[styles.line, styles.meta]} />
        </View>
      </View>
      <View style={[styles.line, styles.bodyLong]} />
      <View style={[styles.line, styles.bodyMedium]} />
      <View style={[styles.line, styles.bodyShort]} />
      <View style={styles.divider} />
      <View style={[styles.line, styles.action]} />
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
    paddingTop: 4,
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
    marginLeft: 12,
  },
  line: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 6,
    height: 11,
  },
  name: {
    width: '42%',
  },
  meta: {
    marginTop: 7,
    width: '31%',
  },
  bodyLong: {
    height: 13,
    marginTop: 23,
    width: '96%',
  },
  bodyMedium: {
    height: 13,
    marginTop: 9,
    width: '84%',
  },
  bodyShort: {
    height: 13,
    marginTop: 9,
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
