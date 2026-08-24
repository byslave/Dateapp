import React from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { colors, radius, spacing, typography } from '@/lib/theme';

interface MatchModalProps {
  visible: boolean;
  partnerName: string;
  partnerPhoto: string;
  onClose: () => void;
  onChat: () => void;
  dateSent?: boolean;
}

export function MatchModal({
  visible,
  partnerName,
  partnerPhoto,
  onClose,
  onChat,
  dateSent,
}: MatchModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.title}>{dateSent ? 'Date? gönderildi' : 'Eşleştiniz!'}</Text>
          <Text style={styles.subtitle}>
            {dateSent
              ? `${partnerName} isteğini beğenilerinin en üstünde gördü — 1 hafta içinde 50m’de buluşmazsanız eşleşme biter.`
              : `${partnerName} ile eşleştin — 1 hafta içinde gerçekten buluşmanız lazım (50m).`}
          </Text>
          <Image source={{ uri: partnerPhoto }} style={styles.photo} />
          <TouchableOpacity style={styles.chatBtn} onPress={onChat}>
            <Text style={styles.chatBtnText}>Mesaj Gönder</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.skip}>Kaydırmaya devam et</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 181, 186, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  content: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
  },
  title: {
    ...typography.title,
    color: colors.primaryDark,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: radius.full,
    marginBottom: spacing.lg,
  },
  chatBtn: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    width: '100%',
    alignItems: 'center',
  },
  chatBtnText: {
    ...typography.button,
    color: colors.text,
  },
  skip: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
});
