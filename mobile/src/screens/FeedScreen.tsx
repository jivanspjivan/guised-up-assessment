import { useCallback } from 'react';
import {
  ActivityIndicator,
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
import { StateMessage } from '../components/StateMessage';
import { useFeed } from '../hooks/useFeed';
import { colors } from '../theme/colors';
import type { Post } from '../types/api';

export function FeedScreen() {
  const feed = useFeed();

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
      if (feed.initialLoading && !feed.isSearchMode) {
        return <FeedSkeleton />;
      }

      return (
        <View style={styles.loadingState}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.loadingText}>
            {feed.isSearchMode ? 'Finding meaningful matches…' : 'Building your real feed…'}
          </Text>
        </View>
      );
    }

    if (feed.error) {
      return (
        <StateMessage
          actionLabel="Try again"
          message={feed.error}
          onAction={feed.retry}
          symbol="!"
          title="We lost the connection"
        />
      );
    }

    if (feed.isSearchMode) {
      return (
        <StateMessage
          message="Try describing the feeling, place, or story you want to find."
          symbol="⌕"
          title="No meaningful matches yet"
        />
      );
    }

    return (
      <StateMessage
        actionLabel="Refresh"
        message="New honest moments will appear here when people share them."
        onAction={feed.refresh}
        symbol="○"
        title="Your feed is quiet"
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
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
            <View style={styles.footerLoader}>
              <ActivityIndicator color={colors.primary} />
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
                  <View style={styles.profileBadge}>
                    <Text style={styles.profileInitial}>J</Text>
                    <View style={styles.onlineDot} />
                  </View>
                  <Pressable
                    accessibilityLabel="Open settings"
                    accessibilityRole="button"
                    onPress={() =>
                      Alert.alert(
                        'Settings',
                        'Account settings are outside this one-screen assessment.',
                      )
                    }
                    style={({ pressed }) => [
                      styles.settingsButton,
                      pressed && styles.settingsPressed,
                    ]}
                  >
                    <Text style={styles.settingsIcon}>⚙</Text>
                  </Pressable>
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
                <Text style={styles.modeLabel}>YOUR PERSONAL FEED</Text>
                <View style={styles.noMetricsBadge}>
                  <Text style={styles.noMetricsText}>NO POPULARITY RANKING</Text>
                </View>
              </View>
            )}
            {feed.error && feed.posts.length > 0 ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{feed.error}</Text>
                <Text onPress={feed.retry} style={styles.retryText}>
                  Retry
                </Text>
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
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.canvas,
    flex: 1,
  },
  content: {
    alignSelf: 'center',
    maxWidth: 720,
    paddingBottom: 36,
    paddingHorizontal: 18,
    width: '100%',
  },
  emptyContent: {
    flexGrow: 1,
  },
  header: {
    paddingBottom: 8,
    paddingTop: 12,
  },
  heroCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: 28,
    overflow: 'hidden',
    paddingBottom: 34,
    paddingHorizontal: 22,
    paddingTop: 22,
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
    paddingRight: 12,
  },
  eyebrow: {
    color: '#A9D4C5',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.3,
    marginBottom: 5,
  },
  title: {
    color: colors.white,
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: -1.1,
  },
  profileBadge: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderColor: '#A9D4C5',
    borderRadius: 20,
    borderWidth: 3,
    height: 40,
    justifyContent: 'center',
    position: 'relative',
    width: 40,
  },
  headerActions: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
  },
  settingsButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 17,
    borderWidth: 1,
    height: 34,
    justifyContent: 'center',
    marginTop: 7,
    width: 34,
  },
  settingsIcon: {
    color: '#D7E8E2',
    fontSize: 16,
  },
  settingsPressed: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    transform: [{ scale: 0.96 }],
  },
  profileInitial: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  onlineDot: {
    backgroundColor: '#7CD8A7',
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
    color: '#D7E8E2',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 10,
  },
  searchWrap: {
    marginHorizontal: 13,
    marginTop: -18,
  },
  modeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 9,
    marginTop: 19,
    minHeight: 26,
    paddingHorizontal: 2,
  },
  modeLabel: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.35,
    marginRight: 12,
  },
  noMetricsBadge: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    flexShrink: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  noMetricsText: {
    color: colors.inkMuted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.55,
  },
  resultCount: {
    color: colors.inkMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 70,
  },
  loadingText: {
    color: colors.inkMuted,
    fontSize: 14,
    marginTop: 15,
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
