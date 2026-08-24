import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { colors, radius, spacing, typography } from '@/lib/theme';

interface DatePromptModalProps {
  visible: boolean;
  partnerName: string;
  daysLeft: number;
  onYes: () => void;
  onNo: () => void;
  onClose: () => void;
  loading?: boolean;
}

export function DatePromptModal({
  visible,
  partnerName,
  daysLeft,
  onYes,
  onNo,
  onClose,
  loading,
}: DatePromptModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.emoji}>💕</Text>
          <Text style={styles.title}>Date?</Text>
          <Text style={styles.subtitle}>
            {partnerName} ile buluşmak ister misin?
          </Text>
          <Text style={styles.deadline}>
            Hayır derseniz sohbet 1 hafta devam eder.
            {'\n'}Kalan süre: {daysLeft} gün. 50m’de buluşmazsanız eşleşme biter.
          </Text>

          <TouchableOpacity
            style={[styles.btn, styles.yesBtn]}
            onPress={onYes}
            disabled={loading}
          >
            <Text style={styles.btnText}>Evet, buluşalım!</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, styles.noBtn]}
            onPress={onNo}
            disabled={loading}
          >
            <Text style={[styles.btnText, styles.noBtnText]}>Şimdi değil — sohbete devam</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose}>
            <Text style={styles.later}>Daha sonra</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.primaryDark,
  },
  subtitle: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  deadline: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginVertical: spacing.lg,
    lineHeight: 20,
  },
  btn: {
    width: '100%',
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  yesBtn: {
    backgroundColor: colors.primary,
  },
  noBtn: {
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  btnText: {
    ...typography.button,
    color: colors.text,
  },
  noBtnText: {
    color: colors.textMuted,
    fontWeight: '500',
  },
  later: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
    padding: spacing.sm,
  },
});
