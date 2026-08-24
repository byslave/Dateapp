import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Input } from '@/components/Input';
import { colors, spacing, typography } from '@/lib/theme';
import { getAge } from '@/types';

interface DateOfBirthInputProps {
  day: string;
  month: string;
  year: string;
  onChangeDay: (v: string) => void;
  onChangeMonth: (v: string) => void;
  onChangeYear: (v: string) => void;
  error?: string;
}

export function buildBirthDateISO(day: string, month: string, year: string): string | null {
  const d = parseInt(day, 10);
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  if (!d || !m || !y || y < 1900) return null;

  const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return null;
  }

  const age = getAge(iso);
  if (age < 18 || age > 55) return null;
  return iso;
}

export function getBirthDateError(day: string, month: string, year: string): string | null {
  if (!day || !month || !year) return 'Doğum tarihini eksiksiz gir';
  const iso = buildBirthDateISO(day, month, year);
  if (!iso) {
    const y = parseInt(year, 10);
    const m = parseInt(month, 10);
    const d = parseInt(day, 10);
    if (y && m && d) {
      const testIso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const age = getAge(testIso);
      if (age < 18) return '18 yaşından küçük olamazsın';
      if (age > 55) return '55 yaşından büyük olamazsın';
    }
    return 'Geçerli bir tarih gir';
  }
  return null;
}

export function DateOfBirthInput({
  day,
  month,
  year,
  onChangeDay,
  onChangeMonth,
  onChangeYear,
  error,
}: DateOfBirthInputProps) {
  const iso = buildBirthDateISO(day, month, year);
  const age = iso ? getAge(iso) : null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Doğum tarihi (Gün / Ay / Yıl)</Text>
      <View style={styles.row}>
        <Input
          label="Gün"
          value={day}
          onChangeText={(t) => onChangeDay(t.replace(/\D/g, '').slice(0, 2))}
          keyboardType="number-pad"
          placeholder="15"
          style={styles.field}
        />
        <Input
          label="Ay"
          value={month}
          onChangeText={(t) => onChangeMonth(t.replace(/\D/g, '').slice(0, 2))}
          keyboardType="number-pad"
          placeholder="08"
          style={styles.field}
        />
        <Input
          label="Yıl"
          value={year}
          onChangeText={(t) => onChangeYear(t.replace(/\D/g, '').slice(0, 4))}
          keyboardType="number-pad"
          placeholder="1999"
          style={[styles.field, styles.yearField]}
        />
      </View>
      {age !== null && !error ? (
        <Text style={styles.ageHint}>Yaşın: {age}</Text>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  field: { flex: 1, marginBottom: 0 },
  yearField: { flex: 1.4 },
  ageHint: { ...typography.caption, color: colors.primaryDark, marginTop: spacing.xs, fontWeight: '600' },
  error: { ...typography.caption, color: colors.danger, marginTop: spacing.xs },
});
