import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { SliderBar } from '@/components/SliderBar';
import { useDemo } from '@/lib/demoStore';
import { DRINKING_OPTIONS, SMOKING_OPTIONS } from '@/lib/profileOptions';
import { colors, radius, spacing, typography } from '@/lib/theme';
import type { Drinking, InterestedIn, Smoking } from '@/types';

const LOOKING: { id: InterestedIn; label: string }[] = [
  { id: 'female', label: 'Kadın' },
  { id: 'male', label: 'Erkek' },
  { id: 'non_binary', label: 'Nonbinary' },
  { id: 'everyone', label: 'Herkes' },
];

export default function FiltersScreen() {
  const router = useRouter();
  const { filters, setFilters } = useDemo();
  const [minAge, setMinAge] = useState(filters.minAge);
  const [maxAge, setMaxAge] = useState(Math.min(55, filters.maxAge));
  const [maxDistance, setMaxDistance] = useState(filters.maxDistanceKm);
  const [looking, setLooking] = useState<InterestedIn>(filters.interestedIn);
  const [smoking, setSmoking] = useState<Smoking | 'any'>(filters.smoking);
  const [drinking, setDrinking] = useState<Drinking | 'any'>(filters.drinking);

  const apply = () => {
    const min = Math.min(minAge, maxAge - 1);
    const max = Math.max(maxAge, minAge + 1);
    setFilters({
      minAge: min,
      maxAge: Math.min(55, max),
      maxDistanceKm: maxDistance,
      interestedIn: looking,
      smoking,
      drinking,
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>Filtreler</Text>

        <Text style={styles.section}>Kimi görmek istiyorsun?</Text>
        <View style={styles.chips}>
          {LOOKING.map((g) => (
            <TouchableOpacity
              key={g.id}
              style={[styles.chip, looking === g.id && styles.chipOn]}
              onPress={() => setLooking(g.id)}
            >
              <Text style={[styles.chipText, looking === g.id && styles.chipTextOn]}>{g.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <SliderBar
          label="Min yaş"
          value={minAge}
          min={18}
          max={Math.min(54, maxAge - 1)}
          onChange={setMinAge}
        />
        <SliderBar
          label="Max yaş"
          value={maxAge}
          min={Math.max(19, minAge + 1)}
          max={55}
          onChange={setMaxAge}
        />
        <SliderBar
          label="Maksimum mesafe"
          value={maxDistance}
          min={1}
          max={100}
          suffix=" km"
          onChange={setMaxDistance}
        />

        <Text style={styles.section}>Sigara</Text>
        <View style={styles.chips}>
          <TouchableOpacity style={[styles.chip, smoking === 'any' && styles.chipOn]} onPress={() => setSmoking('any')}>
            <Text style={[styles.chipText, smoking === 'any' && styles.chipTextOn]}>Farketmez</Text>
          </TouchableOpacity>
          {SMOKING_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.chip, smoking === s.id && styles.chipOn]}
              onPress={() => setSmoking(s.id)}
            >
              <Text style={[styles.chipText, smoking === s.id && styles.chipTextOn]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>Alkol</Text>
        <View style={styles.chips}>
          <TouchableOpacity style={[styles.chip, drinking === 'any' && styles.chipOn]} onPress={() => setDrinking('any')}>
            <Text style={[styles.chipText, drinking === 'any' && styles.chipTextOn]}>Farketmez</Text>
          </TouchableOpacity>
          {DRINKING_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.chip, drinking === s.id && styles.chipOn]}
              onPress={() => setDrinking(s.id)}
            >
              <Text style={[styles.chipText, drinking === s.id && styles.chipTextOn]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button title="Uygula" onPress={apply} style={{ marginTop: spacing.md, marginBottom: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { ...typography.title, color: colors.primaryDark, marginBottom: spacing.lg },
  section: { ...typography.body, color: colors.text, marginBottom: spacing.sm, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  chipText: { fontWeight: '600', color: colors.textMuted },
  chipTextOn: { color: colors.text },
});
