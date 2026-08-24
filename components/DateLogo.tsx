import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '@/lib/theme';

interface DateLogoProps {
  size?: 'lg' | 'md';
  fontFamily?: string | null;
}

export function DateLogo({ size = 'lg', fontFamily }: DateLogoProps) {
  const large = size === 'lg';
  return (
    <View style={styles.wrap}>
      <View style={[styles.iconBox, large ? styles.iconBoxLg : styles.iconBoxMd]}>
        <Text style={[styles.questionMark, large ? styles.questionMarkLg : styles.questionMarkMd]}>?</Text>
      </View>
      <Text
        style={[
          styles.logoText,
          large ? styles.logoTextLg : styles.logoTextMd,
          fontFamily ? { fontFamily } : styles.logoFallback,
        ]}
      >
        Date?
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  iconBox: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  iconBoxLg: { width: 72, height: 72, borderRadius: 18 },
  iconBoxMd: { width: 56, height: 56, borderRadius: 14 },
  questionMark: { color: colors.textLight, fontWeight: '700' },
  questionMarkLg: { fontSize: 40 },
  questionMarkMd: { fontSize: 32 },
  logoText: { color: colors.brand, fontStyle: 'italic' },
  logoTextLg: { fontSize: 52 },
  logoTextMd: { fontSize: 36 },
  logoFallback: { fontFamily: 'Caveat_700Bold', fontWeight: '700' },
});
