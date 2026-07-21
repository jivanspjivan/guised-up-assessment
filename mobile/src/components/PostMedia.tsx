import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/tokens';
import { Shimmer } from './Shimmer';

type Props = {
  uri: string;
};

export function PostMedia({ uri }: Props) {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <View style={[styles.frame, styles.fallback]}>
        <View style={styles.fallbackMark}>
          <Text style={styles.fallbackIcon}>◎</Text>
        </View>
        <View style={styles.fallbackCopy}>
          <Text style={styles.fallbackTitle}>A real moment was shared</Text>
          <Text style={styles.fallbackText}>The image could not be loaded.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.frame}>
      <Image
        accessibilityLabel="Post image"
        onError={() => {
          setFailed(true);
          setLoading(false);
        }}
        onLoadEnd={() => setLoading(false)}
        resizeMode="cover"
        source={{ uri }}
        style={styles.image}
      />
      {loading ? (
        <Shimmer style={styles.loader} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    aspectRatio: 1.55,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    marginTop: spacing.md,
    overflow: 'hidden',
    width: '100%',
  },
  image: {
    height: '100%',
    width: '100%',
  },
  loader: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  fallback: {
    alignItems: 'center',
    aspectRatio: undefined,
    flexDirection: 'row',
    minHeight: 92,
    paddingHorizontal: spacing.md,
  },
  fallbackMark: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  fallbackIcon: {
    color: colors.primary,
    fontSize: 23,
  },
  fallbackCopy: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  fallbackTitle: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
  fallbackText: {
    color: colors.inkMuted,
    fontSize: 11,
    marginTop: spacing.xxs,
  },
});
