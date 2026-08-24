import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Profile } from '@/types';
import { getAge } from '@/types';
import { SMOKING_OPTIONS } from '@/lib/profileOptions';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = Math.min(SCREEN_WIDTH - spacing.lg * 2, 420);
const CARD_HEIGHT = Math.min(SCREEN_HEIGHT * 0.58, CARD_WIDTH * 1.42);
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

interface SwipeCardProps {
  profile: Profile;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onDateRequest: () => void;
  isTop: boolean;
}

export function SwipeCard({
  profile,
  onSwipeLeft,
  onSwipeRight,
  onDateRequest,
  isTop,
}: SwipeCardProps) {
  const position = React.useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-12deg', '0deg', '12deg'],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => isTop,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          Animated.spring(position, {
            toValue: { x: SCREEN_WIDTH + 100, y: gesture.dy },
            useNativeDriver: false,
          }).start(onSwipeRight);
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          Animated.spring(position, {
            toValue: { x: -SCREEN_WIDTH - 100, y: gesture.dy },
            useNativeDriver: false,
          }).start(onSwipeLeft);
        } else if (gesture.dy < -SWIPE_THRESHOLD) {
          Animated.spring(position, {
            toValue: { x: 0, y: -SCREEN_WIDTH },
            useNativeDriver: false,
          }).start(onDateRequest);
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  const photo = profile.photos[0] ?? '';
  const [photoIndex, setPhotoIndex] = React.useState(0);
  const shown = profile.photos[photoIndex] ?? photo;
  const smokingLabel = SMOKING_OPTIONS.find((s) => s.id === profile.smoking)?.label ?? null;

  const cyclePhoto = () => {
    if (profile.photos.length < 2) return;
    setPhotoIndex((i) => (i + 1) % profile.photos.length);
  };

  return (
    <Animated.View
      style={[
        styles.card,
        isTop && shadows.card,
        {
          transform: [
            { translateX: position.x },
            { translateY: position.y },
            { rotate },
          ],
          zIndex: isTop ? 1 : 0,
        },
      ]}
      {...(isTop ? panResponder.panHandlers : {})}
    >
      <TouchableOpacity activeOpacity={1} onPress={cyclePhoto} style={styles.imageWrap}>
        <Image source={{ uri: shown }} style={styles.image} resizeMode="cover" />
      </TouchableOpacity>

      <Animated.View style={[styles.stamp, styles.likeStamp, { opacity: likeOpacity }]}>
        <Text style={styles.stampText}>BEĞEN</Text>
      </Animated.View>
      <Animated.View style={[styles.stamp, styles.nopeStamp, { opacity: nopeOpacity }]}>
        <Text style={styles.stampText}>GEÇ</Text>
      </Animated.View>

      <View style={styles.info}>
        <Text style={styles.name}>
          {profile.name}, {getAge(profile.birth_date)}
        </Text>
        <Text style={styles.meta}>
          {profile.city}
          {profile.height_cm ? ` · ${profile.height_cm} cm` : ''}
          {smokingLabel ? ` · ${smokingLabel}` : ''}
        </Text>
        {profile.prompts[0] ? (
          <Text style={styles.prompt} numberOfLines={2}>
            {profile.prompts[0].question} {profile.prompts[0].answer}
          </Text>
        ) : profile.bio ? (
          <Text style={styles.bio} numberOfLines={2}>{profile.bio}</Text>
        ) : null}
        {profile.interests.length > 0 && (
          <View style={styles.tags}>
            {profile.interests.slice(0, 3).map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

export function SwipeActions({
  onPass,
  onLike,
  onDateRequest,
}: {
  onPass: () => void;
  onLike: () => void;
  onDateRequest: () => void;
}) {
  return (
    <View style={actionStyles.row}>
      <TouchableAction icon="close" color={colors.danger} onPress={onPass} size={28} />
      <TouchableOpacity style={actionStyles.dateBtn} onPress={onDateRequest}>
        <Text style={actionStyles.dateBtnText}>Date?</Text>
      </TouchableOpacity>
      <TouchableAction icon="heart" color={colors.primary} onPress={onLike} size={32} />
    </View>
  );
}

function TouchableAction({
  icon,
  color,
  onPress,
  size,
  badge,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  onPress: () => void;
  size: number;
  badge?: number;
}) {
  return (
    <TouchableOpacity style={[actionStyles.btn, { borderColor: color }]} onPress={onPress}>
      <Ionicons name={icon} size={size} color={color} />
      {badge !== undefined && (
        <View style={actionStyles.badge}>
          <Text style={actionStyles.badgeText}>{badge}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const actionStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  btn: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.soft,
  },
  dateBtn: {
    minWidth: 88,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  dateBtnText: {
    fontWeight: '800',
    fontSize: 16,
    color: colors.text,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
  },
});

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#E8D4D6',
  },
  imageWrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#E8D4D6',
  },
  image: {
    width: '100%',
    height: '100%',
    ...(Platform.OS === 'web'
      ? ({ objectFit: 'cover', objectPosition: 'center top' } as object)
      : {}),
  },
  info: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  name: {
    ...typography.heading,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  prompt: {
    ...typography.caption,
    color: colors.text,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  bio: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  tag: {
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  tagText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  stamp: {
    position: 'absolute',
    top: 50,
    padding: spacing.sm,
    borderWidth: 4,
    borderRadius: radius.sm,
  },
  likeStamp: {
    left: 30,
    borderColor: colors.success,
    transform: [{ rotate: '-20deg' }],
  },
  nopeStamp: {
    right: 30,
    borderColor: colors.danger,
    transform: [{ rotate: '20deg' }],
  },
  stampText: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
  },
});
