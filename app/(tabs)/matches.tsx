import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { DatePromptModal } from '@/components/DatePromptModal';
import { useDemo } from '@/lib/demoStore';
import {
  canProposeDate,
  getDaysUntilExpiry,
  getMatchUrgencyLabel,
  hasIncomingDateProposal,
} from '@/lib/matchLogic';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import type { MatchWithProfile } from '@/types';

function notify(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n${message}`);
  else Alert.alert(title, message);
}

export default function MatchesScreen() {
  const router = useRouter();
  const { matches, respondToDate, proposeDate, confirmProximity } = useDemo();
  const [datePromptMatch, setDatePromptMatch] = useState<MatchWithProfile | null>(null);

  const handleDateResponse = (response: 'yes' | 'no') => {
    if (!datePromptMatch) return;
    respondToDate(datePromptMatch.id, response);
    setDatePromptMatch(null);
    if (response === 'yes') {
      notify('Planlandı', 'Buluşmayı kabul ettin. 7 gün içinde 50m’de buluşursanız doğrulanır.');
    } else {
      notify('Sohbet devam', 'Date? reddedildi ama 1 haftalık konuşma sürüyor.');
    }
  };

  const handlePropose = (match: MatchWithProfile) => {
    proposeDate(match.id);
    notify('Date? gönderildi', `${match.other_user.name} isteğini görüyor. Reddetse bile sohbet 1 hafta devam eder.`);
  };

  const renderMatch = ({ item }: { item: MatchWithProfile }) => {
    const urgency = getMatchUrgencyLabel(item);
    const incoming = hasIncomingDateProposal(item);
    const canSend = canProposeDate(item);

    return (
      <TouchableOpacity style={styles.card} onPress={() => router.push(`/chat/${item.id}`)}>
        <Image source={{ uri: item.other_user.photos[0] }} style={styles.avatar} />
        <View style={styles.info}>
          <Text style={styles.name}>{item.other_user.name}</Text>
          {urgency ? (
            <Text style={[styles.urgency, urgency.includes('Son') && styles.urgent]}>{urgency}</Text>
          ) : null}
          <Text style={styles.expires}>
            {item.proximity_verified_at
              ? 'Buluşma doğrulandı'
              : `${getDaysUntilExpiry(item)} gün içinde 50m’de buluşun`}
          </Text>
        </View>
        <View style={styles.actions}>
          {incoming && (
            <TouchableOpacity style={styles.dateBtn} onPress={() => setDatePromptMatch(item)}>
              <Text style={styles.dateBtnText}>Date?</Text>
            </TouchableOpacity>
          )}
          {canSend && !incoming && (
            <TouchableOpacity style={styles.dateBtn} onPress={() => handlePropose(item)}>
              <Text style={styles.dateBtnText}>Date?</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.proximityBtn} onPress={() => {
            confirmProximity(item.id);
            notify('Buluşma doğrulandı', `${item.other_user.name} ile 50m yakınlıktasınız.`);
          }}>
            <Text style={styles.proximityText}>📍</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Eşleşmeler</Text>
      <Text style={styles.subtitle}>Red sohbeti bitirmez. 7 gün / 50m kuralı geçerli.</Text>
      <FlatList
        data={matches.filter((m) => m.status !== 'expired')}
        keyExtractor={(item) => item.id}
        renderItem={renderMatch}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Henüz eşleşmen yok</Text>}
      />
      {datePromptMatch && (
        <DatePromptModal
          visible
          partnerName={datePromptMatch.other_user.name}
          daysLeft={getDaysUntilExpiry(datePromptMatch)}
          onYes={() => handleDateResponse('yes')}
          onNo={() => handleDateResponse('no')}
          onClose={() => setDatePromptMatch(null)}
        />
      )}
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
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.soft,
  },
  avatar: { width: 60, height: 60, borderRadius: radius.full, backgroundColor: colors.primary },
  info: { flex: 1, marginLeft: spacing.md },
  name: { ...typography.heading, fontSize: 18, color: colors.text },
  urgency: { ...typography.caption, color: colors.accent, marginTop: 2 },
  urgent: { color: colors.danger, fontWeight: '700' },
  expires: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  actions: { alignItems: 'center', gap: spacing.xs },
  dateBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  dateBtnText: { fontWeight: '700', color: colors.text, fontSize: 13 },
  proximityBtn: { padding: spacing.xs },
  proximityText: { fontSize: 22 },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xxl },
});
