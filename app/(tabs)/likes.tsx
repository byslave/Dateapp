import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useDemo } from '@/lib/demoStore';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import { getAge } from '@/types';
import type { IncomingLike } from '@/types';

export default function LikesScreen() {
  const router = useRouter();
  const { incomingLikes, acceptLike, passLike } = useDemo();
  const sorted = [...incomingLikes].sort((a, b) => Number(b.isDateRequest) - Number(a.isDateRequest));

  const onAccept = (like: IncomingLike) => {
    const match = acceptLike(like.id);
    if (match) router.push('/(tabs)/matches');
  };

  const renderItem = ({ item }: { item: IncomingLike }) => (
    <View style={[styles.card, item.isDateRequest && styles.dateCard]}>
      {item.isDateRequest ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Date?</Text>
        </View>
      ) : null}
      <Image source={{ uri: item.profile.photos[0] }} style={styles.photo} resizeMode="cover" />
      <View style={styles.info}>
        <Text style={styles.name}>
          {item.profile.name}, {getAge(item.profile.birth_date)}
        </Text>
        <Text style={styles.bio} numberOfLines={2}>{item.profile.bio}</Text>
        <View style={styles.row}>
          <TouchableOpacity style={styles.pass} onPress={() => passLike(item.id)}>
            <Text style={styles.passText}>Geç</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.like} onPress={() => onAccept(item)}>
            <Text style={styles.likeText}>{item.isDateRequest ? 'Date? kabul' : 'Beğen'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Beğeniler</Text>
      <Text style={styles.subtitle}>Date? istekleri listenin en üstünde</Text>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Henüz beğeni yok — Keşfet’ten Date? gönder</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { ...typography.title, color: colors.primaryDark, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  subtitle: { ...typography.caption, color: colors.textMuted, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  list: { padding: spacing.lg },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.soft,
  },
  dateCard: { borderWidth: 2, borderColor: colors.primary },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 2,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: colors.text },
  photo: { width: 88, height: 110, borderRadius: radius.md, backgroundColor: colors.primary },
  info: { flex: 1, marginLeft: spacing.md, justifyContent: 'center' },
  name: { ...typography.heading, fontSize: 18, color: colors.text },
  bio: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  pass: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  passText: { fontWeight: '600', color: colors.textMuted },
  like: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  likeText: { fontWeight: '700', color: colors.text },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xxl },
});
