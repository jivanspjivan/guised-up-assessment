import { useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { PostCard } from '../components/PostCard';
import { FeedSkeleton } from '../components/FeedSkeleton';
import { SearchBar } from '../components/SearchBar';
import { Shimmer } from '../components/Shimmer';
import { StateMessage } from '../components/StateMessage';
import { useFeed } from '../hooks/useFeed';
import { colors } from '../theme/colors';
import { motion, radii, sizing, spacing, typography } from '../theme/tokens';
import type { Post } from '../types/api';

export function FeedScreen() {
  const feed = useFeed();
  const profileScale = useRef(new Animated.Value(1)).current;
  const settingsScale = useRef(new Animated.Value(1)).current;
  const screenOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(screenOpacity, {
      duration: motion.fast,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [screenOpacity]);

  const animateHeaderAction = (value: Animated.Value, toValue: number) => {
    Animated.timing(value, {
      duration: motion.fast,
      toValue,
      useNativeDriver: true,
    }).start();
  };

  const renderPost = useCallback(
    ({ item }: { item: Post }) => (
      <PostCard
        onReact={feed.reactToPost}
        post={item}
        reacted={feed.reactedPostIds.has(item.id)}
        reactionPending={feed.pendingReactionIds.has(item.id)}
      />
    ),
    [feed.pendingReactionIds, feed.reactToPost, feed.reactedPostIds],
  );

  const emptyState = () => {
    if (feed.initialLoading || feed.searchLoading) {
      return <FeedSkeleton />;
    }

    if (feed.error) {
      return (
        <StateMessage
          actionLabel="Try again"
          message={feed.error}
          onAction={feed.retry}
          title="We lost the connection"
          variant="error"
        />
      );
    }

    if (feed.isSearchMode) {
      return (
        <StateMessage
          message="Try describing the feeling, place, or story you want to find."
          title="No meaningful matches yet"
          variant="search"
        />
      );
    }

    return (
      <StateMessage
        actionLabel="Refresh"
        message="New honest moments will appear here when people share them."
        onAction={feed.refresh}
        title="Your feed is quiet"
        variant="empty"
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <Animated.View style={[styles.screen, { opacity: screenOpacity }] }>
      <FlatList
        contentContainerStyle={[
          styles.content,
          feed.posts.length === 0 && styles.emptyContent,
        ]}
        data={feed.posts}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(post) => post.id.toString()}
        ListEmptyComponent={emptyState}
        ListFooterComponent={
          feed.loadingMore ? (
            <View accessibilityLabel="Loading more posts" style={styles.footerLoader}>
              <Shimmer style={styles.footerLoadingMark} />
              <Text style={styles.footerText}>Loading more connections…</Text>
            </View>
          ) : feed.posts.length > 0 && !feed.hasMore && !feed.isSearchMode ? (
            <Text style={styles.endText}>You’re all caught up.</Text>
          ) : null
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.heroCard}>
              <Text style={styles.heroMark}>“</Text>
              <View style={styles.brandRow}>
                <View style={styles.brandCopy}>
                  <Text style={styles.eyebrow}>GUISED UP</Text>
                  <Text style={styles.title}>Real Connections</Text>
                </View>
                <View style={styles.headerActions}>
                  <Animated.View style={{ transform: [{ scale: profileScale }] }}>
                    <Pressable
                      accessibilityLabel="Open profile"
                      accessibilityRole="button"
                      onPress={() =>
                        Alert.alert(
                          'Profile',
                          'Profile details are outside this one-screen assessment.',
                        )
                      }
                      onPressIn={() => animateHeaderAction(profileScale, 0.96)}
                      onPressOut={() => animateHeaderAction(profileScale, 1)}
                      style={({ pressed }) => [
                        styles.headerAction,
                        pressed && styles.headerActionPressed,
                      ]}
                    >
                      <View style={styles.profileBadge}>
                        <Text style={styles.profileInitial}>J</Text>
                        <View style={styles.onlineDot} />
                      </View>
                    </Pressable>
                  </Animated.View>
                  <Animated.View style={{ transform: [{ scale: settingsScale }] }}>
                    <Pressable
                      accessibilityLabel="Open settings"
                      accessibilityRole="button"
                      onPress={() =>
                        Alert.alert(
                          'Settings',
                          'Account settings are outside this one-screen assessment.',
                        )
                      }
                      onPressIn={() => animateHeaderAction(settingsScale, 0.96)}
                      onPressOut={() => animateHeaderAction(settingsScale, 1)}
                      style={({ pressed }) => [
                        styles.headerAction,
                        styles.settingsButton,
                        pressed && styles.headerActionPressed,
                      ]}
                    >
                      <Text style={styles.settingsIcon}>⚙</Text>
                    </Pressable>
                  </Animated.View>
                </View>
              </View>
              <Text style={styles.subtitle}>Stories chosen for meaning, not popularity.</Text>
            </View>
            <View style={styles.searchWrap}>
              <SearchBar
                loading={feed.searchLoading}
                onChangeText={feed.setQuery}
                value={feed.query}
              />
            </View>
            {feed.resultLabel ? (
              <View style={styles.modeRow}>
                <Text style={styles.modeLabel}>SEMANTIC SEARCH</Text>
                <Text style={styles.resultCount}>{feed.resultLabel}</Text>
              </View>
            ) : (
              <View style={styles.modeRow}>
                <Text numberOfLines={1} style={styles.modeLabel}>YOUR PERSONAL FEED</Text>
                <View style={styles.noMetricsBadge}>
                  <Text numberOfLines={1} style={styles.noMetricsText}>NO POPULARITY RANKING</Text>
                </View>
              </View>
            )}
            {feed.error && feed.posts.length > 0 ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{feed.error}</Text>
                <Pressable
                  accessibilityLabel="Retry loading feed"
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={feed.retry}
                  style={({ pressed }) => pressed && styles.retryPressed}
                >
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            ) : null}
            {feed.reactionError ? (
              <View style={styles.reactionError}>
                <Text style={styles.reactionErrorText}>{feed.reactionError}</Text>
              </View>
            ) : null}
          </View>
        }
        onEndReached={feed.loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            enabled={!feed.isSearchMode}
            onRefresh={feed.refresh}
            refreshing={feed.refreshing}
            tintColor={colors.primary}
          />
        }
        renderItem={renderPost}
        showsVerticalScrollIndicator={false}
        initialNumToRender={5}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={40}
        windowSize={7}
      />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.canvas,
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  content: {
    alignSelf: 'center',
    maxWidth: 720,
    paddingBottom: 36,
    paddingHorizontal: spacing.md,
    width: '100%',
  },
  emptyContent: {
    flexGrow: 1,
  },
  header: {
    paddingBottom: spacing.xs,
    paddingTop: spacing.sm,
  },
  heroCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: 28,
    overflow: 'hidden',
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    position: 'relative',
  },
  heroMark: {
    color: colors.white,
    fontSize: 116,
    fontWeight: '700',
    opacity: 0.055,
    position: 'absolute',
    right: 14,
    top: -31,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  brandCopy: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  eyebrow: {
    color: colors.heroAccent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.3,
    marginBottom: spacing.xxs,
  },
  title: {
    color: colors.white,
    fontSize: typography.title,
    fontWeight: '800',
    letterSpacing: -1.1,
  },
  profileBadge: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderColor: colors.heroAccent,
    borderRadius: 19,
    borderWidth: 3,
    height: 38,
    justifyContent: 'center',
    position: 'relative',
    width: 38,
  },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  headerAction: {
    alignItems: 'center',
    borderRadius: 22,
    height: sizing.minimumTouchTarget,
    justifyContent: 'center',
    width: sizing.minimumTouchTarget,
  },
  headerActionPressed: {
    opacity: 0.72,
  },
  settingsButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: radii.sm,
    borderWidth: 1,
    justifyContent: 'center',
  },
  settingsIcon: {
    color: colors.heroMuted,
    fontSize: 16,
  },
  profileInitial: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  onlineDot: {
    backgroundColor: colors.online,
    borderColor: colors.primaryDark,
    borderRadius: 5,
    borderWidth: 2,
    bottom: -1,
    height: 10,
    position: 'absolute',
    right: -1,
    width: 10,
  },
  subtitle: {
    color: colors.heroMuted,
    fontSize: typography.subtitle,
    lineHeight: 19,
    marginTop: spacing.xxs,
  },
  searchWrap: {
    marginHorizontal: spacing.xs,
    marginTop: -16,
  },
  modeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    marginTop: spacing.md,
    minHeight: 24,
  },
  modeLabel: {
    color: colors.primary,
    flexShrink: 1,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.35,
    lineHeight: 14,
    marginRight: spacing.xs,
  },
  noMetricsBadge: {
    backgroundColor: colors.primaryMist,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    flexShrink: 1,
    maxWidth: '50%',
    minHeight: 22,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  noMetricsText: {
    color: colors.inkMuted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.55,
    lineHeight: 11,
  },
  resultCount: {
    color: colors.inkMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  footerLoader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  footerText: {
    color: colors.inkMuted,
    fontSize: 12,
    marginLeft: 10,
  },
  footerLoadingMark: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    height: spacing.xs,
    width: spacing.xs,
  },
  endText: {
    color: colors.inkMuted,
    fontSize: 12,
    paddingVertical: 24,
    textAlign: 'center',
  },
  errorBanner: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    padding: 12,
  },
  errorText: {
    color: colors.danger,
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  retryText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 10,
  },
  retryPressed: {
    opacity: 0.6,
  },
  reactionError: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 14,
    marginBottom: 10,
    padding: 12,
  },
  reactionErrorText: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 17,
  },
});
