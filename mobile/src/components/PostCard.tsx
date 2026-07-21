import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import type { Post } from '../types/api';
import { timeAgo } from '../utils/timeAgo';
import { PostMedia } from './PostMedia';

type Props = {
  post: Post;
  reacted: boolean;
  reactionPending: boolean;
  onReact: (postId: number) => void;
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

const avatarColors = [colors.primary, colors.accent, '#556C8A', '#795B7D'] as const;

export function PostCard({ post, reacted, reactionPending, onReact }: Props) {
  const [expanded, setExpanded] = useState(false);
  const match = post.similarity === undefined ? null : Math.round(post.similarity * 100);
  const canExpand = post.text.length > 190;

  return (
    <View style={styles.card}>
      <View style={styles.topAccent} />
      <View style={styles.authorRow}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: avatarColors[post.author.id % avatarColors.length] },
          ]}
        >
          <Text style={styles.avatarText}>{initials(post.author.name)}</Text>
        </View>
        <View style={styles.authorCopy}>
          <Text numberOfLines={1} style={styles.name}>
            {post.author.name}
          </Text>
          <Text numberOfLines={1} style={styles.meta}>
            @{post.author.username} · {timeAgo(post.created_at)}
          </Text>
        </View>
        {match !== null ? (
          <View style={styles.matchBadge}>
            <Text style={styles.matchText}>{match}% match</Text>
          </View>
        ) : (
          <View style={styles.forYouBadge}>
            <View style={styles.forYouDot} />
            <Text style={styles.forYouText}>For you</Text>
          </View>
        )}
      </View>

      <Text numberOfLines={expanded ? undefined : 5} style={styles.body}>
        {post.text}
      </Text>
      {canExpand ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setExpanded((current) => !current)}
          style={({ pressed }) => [styles.readMoreButton, pressed && styles.pressed]}
        >
          <Text style={styles.readMoreText}>{expanded ? 'Show less' : 'Read more'}</Text>
        </Pressable>
      ) : null}

      {post.image_url ? <PostMedia uri={post.image_url} /> : null}

      <View style={styles.footer}>
        <Pressable
          accessibilityLabel={reacted ? 'Reacted to post' : 'React to post'}
          accessibilityRole="button"
          accessibilityState={{ disabled: reactionPending, selected: reacted }}
          disabled={reactionPending || reacted}
          onPress={() => onReact(post.id)}
          style={({ pressed }) => [
            styles.reactionButton,
            reacted && styles.reactionButtonActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.heart, reacted && styles.heartActive]}>
            {reacted ? '♥' : '♡'}
          </Text>
          <Text style={[styles.reactionLabel, reacted && styles.reactionLabelActive]}>
            {reactionPending ? 'Saving…' : reacted ? 'Felt' : 'Feel this'}
          </Text>
        </Pressable>
        <Text style={styles.authenticityLabel}>REAL, NOT POPULAR</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 14,
    padding: 19,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.075,
    shadowRadius: 18,
    elevation: 3,
  },
  topAccent: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    height: 3,
    left: 20,
    opacity: 0.78,
    position: 'absolute',
    top: 0,
    width: 42,
  },
  authorRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: colors.white,
    borderRadius: 22,
    borderWidth: 2,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  avatarText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  authorCopy: {
    flex: 1,
    marginLeft: 14,
    minWidth: 0,
  },
  name: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  meta: {
    color: colors.inkMuted,
    fontSize: 12,
    marginTop: 3,
  },
  matchBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    marginLeft: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  matchText: {
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: '800',
  },
  forYouBadge: {
    alignItems: 'center',
    backgroundColor: '#F1F5F2',
    borderColor: '#E2EAE6',
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  forYouDot: {
    backgroundColor: colors.primary,
    borderRadius: 3,
    height: 5,
    marginRight: 5,
    width: 5,
  },
  forYouText: {
    color: colors.inkMuted,
    fontSize: 9,
    fontWeight: '600',
  },
  body: {
    color: colors.ink,
    fontSize: 17,
    lineHeight: 26,
    marginTop: 17,
  },
  readMoreButton: {
    alignSelf: 'flex-start',
    marginTop: 7,
    paddingVertical: 3,
  },
  readMoreText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  footer: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 18,
    paddingTop: 13,
  },
  reactionButton: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    marginLeft: -7,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  reactionButtonActive: {
    backgroundColor: colors.dangerSoft,
  },
  heart: {
    color: colors.inkMuted,
    fontSize: 25,
    marginRight: 7,
  },
  heartActive: {
    color: colors.danger,
  },
  reactionLabel: {
    color: colors.inkMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  reactionLabelActive: {
    color: colors.danger,
  },
  authenticityLabel: {
    borderLeftColor: colors.border,
    borderLeftWidth: StyleSheet.hairlineWidth,
    color: colors.primary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.15,
    marginLeft: 16,
    paddingLeft: 16,
  },
  pressed: {
    opacity: 0.65,
    transform: [{ scale: 0.98 }],
  },
});
