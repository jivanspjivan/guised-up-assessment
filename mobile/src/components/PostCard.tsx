import { memo, useRef, useState } from 'react';
import {
  Animated,
  LayoutAnimation,
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  type TextLayoutEventData,
  View,
} from 'react-native';

import { colors } from '../theme/colors';
import { motion, radii, sizing, spacing, typography } from '../theme/tokens';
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

export const PostCard = memo(function PostCard({ post, reacted, reactionPending, onReact }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [textMeasured, setTextMeasured] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const reactionScale = useRef(new Animated.Value(1)).current;
  const match = post.similarity === undefined ? null : Math.round(post.similarity * 100);

  const animateReaction = (toValue: number) => {
    Animated.timing(reactionScale, {
      duration: motion.fast,
      toValue,
      useNativeDriver: true,
    }).start();
  };

  const measurePostText = (event: NativeSyntheticEvent<TextLayoutEventData>) => {
    if (!textMeasured) {
      setCanExpand(event.nativeEvent.lines.length > 5);
      setTextMeasured(true);
    }
  };

  const toggleExpanded = () => {
    LayoutAnimation.configureNext({
      duration: motion.fast,
      update: { type: LayoutAnimation.Types.easeInEaseOut },
    });
    setExpanded((current) => !current);
  };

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

      <Text
        numberOfLines={textMeasured && !expanded ? 5 : undefined}
        onTextLayout={measurePostText}
        style={styles.body}
      >
        {post.text}
      </Text>
      {canExpand ? (
        <Pressable
          accessibilityLabel={expanded ? 'Show less post text' : 'Read more post text'}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={toggleExpanded}
          style={({ pressed }) => [styles.readMoreButton, pressed && styles.pressed]}
        >
          <Text style={styles.readMoreText}>{expanded ? 'Show less' : 'Read more'}</Text>
          <Text accessibilityElementsHidden style={styles.readMoreChevron}>
            {expanded ? '⌃' : '⌄'}
          </Text>
        </Pressable>
      ) : null}

      {post.image_url ? <PostMedia uri={post.image_url} /> : null}

      <View style={styles.footer}>
        <Animated.View style={{ transform: [{ scale: reactionScale }] }}>
          <Pressable
            accessibilityLabel={reacted ? 'Reacted to post' : 'React to post'}
            accessibilityRole="button"
            accessibilityState={{ disabled: reactionPending, selected: reacted }}
            disabled={reactionPending || reacted}
            onPress={() => onReact(post.id)}
            onPressIn={() => animateReaction(0.95)}
            onPressOut={() => animateReaction(1)}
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
        </Animated.View>
        <View accessibilityLabel="Real, not popular" style={styles.authenticityBadge}>
          <Text numberOfLines={1} style={styles.authenticityLabel}>REAL, NOT POPULAR</Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 1,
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
    marginLeft: spacing.sm,
    minWidth: 0,
  },
  name: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  meta: {
    color: colors.inkMuted,
    fontSize: 12,
    lineHeight: 16,
    marginTop: spacing.xxs,
  },
  matchBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    marginLeft: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
  },
  matchText: {
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: '800',
  },
  forYouBadge: {
    alignItems: 'center',
    backgroundColor: colors.primaryMist,
    borderColor: colors.primaryMistBorder,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginLeft: spacing.xs,
    minHeight: 20,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  forYouDot: {
    backgroundColor: colors.primary,
    borderRadius: 3,
    height: 4,
    marginRight: 4,
    width: 4,
  },
  forYouText: {
    color: colors.inkMuted,
    fontSize: 9,
    fontWeight: '500',
  },
  body: {
    color: colors.ink,
    fontSize: typography.body,
    lineHeight: 24,
    marginTop: spacing.xs,
  },
  readMoreButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: -8,
    marginTop: -4,
    minHeight: sizing.minimumTouchTarget,
  },
  readMoreText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  readMoreChevron: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 16,
    marginLeft: spacing.xxs,
    marginTop: -2,
  },
  footer: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: spacing.sm,
    minHeight: 48,
    paddingTop: spacing.xs,
  },
  reactionButton: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    marginLeft: -8,
    minHeight: sizing.minimumTouchTarget,
    paddingHorizontal: spacing.xs,
  },
  reactionButtonActive: {
    backgroundColor: colors.dangerSoft,
  },
  heart: {
    color: colors.inkMuted,
    fontSize: 27,
    lineHeight: 28,
    marginRight: spacing.xs,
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
  authenticityBadge: {
    alignItems: 'center',
    backgroundColor: colors.primaryMist,
    borderRadius: radii.sm,
    flexShrink: 1,
    marginLeft: spacing.sm,
    minHeight: 24,
    paddingHorizontal: spacing.xs,
    justifyContent: 'center',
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
