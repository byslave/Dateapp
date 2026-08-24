import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SwipeCard, SwipeActions } from '@/components/SwipeCard';
import { DateBrand } from '@/components/DateBrand';
import { MatchModal } from '@/components/MatchModal';
import { useDemo } from '@/lib/demoStore';
import { colors, spacing, typography } from '@/lib/theme';
import type { Profile } from '@/types';

export default function DiscoverScreen() {
  const router = useRouter();
  const { deck, swipe, sendDateRequest, resetDeck } = useDemo();
  const [matchModal, setMatchModal] = useState<{ profile: Profile; dateSent?: boolean } | null>(null);

  const current = deck[0];
  const next = deck[1];

  const handleSwipe = (direction: 'like' | 'pass') => {
    if (!current) return;
    const match = swipe(current, direction);
    if (match) setMatchModal({ profile: current });
  };

  const handleDate = () => {
    if (!current) return;
    const match = sendDateRequest(current);
    if (match) setMatchModal({ profile: current, dateSent: true });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <DateBrand size={34} />
        <TouchableOpacity onPress={() => router.push('/(tabs)/filters')}>
          <Ionicons name="options-outline" size={26} color={colors.text} />
        </TouchableOpacity>
      </View>

      {Platform.OS === 'web' && current ? (
        <Text style={styles.webHint}>Kalp = beğen · Date? = istek listenin en üstüne gider</Text>
      ) : null}

      <View style={styles.cardStack}>
        {next && (
          <SwipeCard
            key={`next-${next.id}`}
            profile={next}
            onSwipeLeft={() => {}}
            onSwipeRight={() => {}}
            onDateRequest={() => {}}
            isTop={false}
          />
        )}
        {current ? (
          <SwipeCard
            key={current.id}
            profile={current}
            onSwipeLeft={() => handleSwipe('pass')}
            onSwipeRight={() => handleSwipe('like')}
            onDateRequest={handleDate}
            isTop
          />
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>✨</Text>
            <Text style={styles.emptyTitle}>Şimdilik bu kadar!</Text>
            <Text style={styles.emptyText}>Filtreleri gevşet veya kartları yenile</Text>
            <TouchableOpacity style={styles.resetBtn} onPress={resetDeck}>
              <Text style={styles.resetText}>Profilleri yenile</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {current && (
        <SwipeActions
          onPass={() => handleSwipe('pass')}
          onLike={() => handleSwipe('like')}
          onDateRequest={handleDate}
        />
      )}

      <MatchModal
        visible={!!matchModal}
        partnerName={matchModal?.profile.name ?? ''}
        partnerPhoto={matchModal?.profile.photos[0] ?? ''}
        dateSent={matchModal?.dateSent}
        onClose={() => setMatchModal(null)}
        onChat={() => {
          setMatchModal(null);
          router.push('/(tabs)/matches');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  webHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  cardStack: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', padding: spacing.xl },
  emptyEmoji: { fontSize: 48, marginBottom: spacing.md },
  emptyTitle: { ...typography.heading, color: colors.text },
  emptyText: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm, textAlign: 'center' },
  resetBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 999,
  },
  resetText: { ...typography.button, color: colors.text },
});
