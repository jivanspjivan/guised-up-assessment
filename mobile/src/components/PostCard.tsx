import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import type { Post } from '../types/api';
import { timeAgo } from '../utils/timeAgo';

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

export function PostCard({ post, reacted, reactionPending, onReact }: Props) {
  const match = post.similarity === undefined ? null : Math.round(post.similarity * 100);

  return (
    <View style={styles.card}>
      <View style={styles.authorRow}>
        <View style={styles.avatar}>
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
        ) : null}
      </View>

      <Text style={styles.body}>{post.text}</Text>

      {post.image_url ? (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imageMark}>◎</Text>
          <Text style={styles.imageText}>Shared a real moment</Text>
        </View>
      ) : null}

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
    padding: 18,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  authorRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 21,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  avatarText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  authorCopy: {
    flex: 1,
    marginLeft: 11,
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
  body: {
    color: colors.ink,
    fontSize: 17,
    lineHeight: 26,
    marginTop: 17,
  },
  imagePlaceholder: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 18,
    flexDirection: 'row',
    marginTop: 15,
    minHeight: 76,
    paddingHorizontal: 18,
  },
  imageMark: {
    color: colors.primary,
    fontSize: 28,
    marginRight: 11,
  },
  imageText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    fontSize: 22,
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
    color: colors.primary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.15,
  },
  pressed: {
    opacity: 0.65,
    transform: [{ scale: 0.98 }],
  },
});
