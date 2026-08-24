import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { colors, spacing, typography } from '@/lib/theme';

export function OnboardingHeader({ onBack, showBack }: { onBack: () => void; showBack: boolean }) {
  if (!showBack) return <View style={styles.headerSpacer} />;
  return (
    <TouchableOpacity style={styles.backBtn} onPress={onBack} hitSlop={12}>
      <Ionicons name="chevron-back" size={28} color={colors.text} />
      <Text style={styles.backText}>Geri</Text>
    </TouchableOpacity>
  );
}

export function OnboardingFooter({
  onSkip,
  onContinue,
  continueLabel = 'Devam et',
  skipLabel = 'Geç',
  continueDisabled = false,
  showSkip = true,
}: {
  onSkip: () => void;
  onContinue: () => void;
  continueLabel?: string;
  skipLabel?: string;
  continueDisabled?: boolean;
  showSkip?: boolean;
}) {
  return (
    <View style={styles.footer}>
      {showSkip ? (
        <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
          <Text style={styles.skipText}>{skipLabel}</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.skipBtn} />
      )}
      <Button title={continueLabel} onPress={onContinue} disabled={continueDisabled} style={styles.continueBtn} />
    </View>
  );
}

const styles = StyleSheet.create({
  headerSpacer: { height: 40 },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md, alignSelf: 'flex-start' },
  backText: { ...typography.body, color: colors.text, fontWeight: '600', marginLeft: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  skipBtn: { paddingVertical: spacing.md, paddingHorizontal: spacing.sm, minWidth: 80 },
  skipText: { ...typography.button, color: colors.textMuted },
  continueBtn: { flex: 1, maxWidth: 220 },
});
