import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/lib/theme';

interface SliderBarProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}

export function SliderBar({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
}: SliderBarProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {value}
          {suffix}
        </Text>
      </View>
      {Platform.OS === 'web' ? (
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={webSlider}
        />
      ) : (
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${((value - min) / Math.max(1, max - min)) * 100}%` },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const webSlider: Record<string, string | number> = {
  width: '100%',
  accentColor: '#FF9AA2',
  cursor: 'pointer',
  height: 28,
};

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  label: { ...typography.body, color: colors.text },
  value: { ...typography.body, color: colors.primaryDark, fontWeight: '700' },
  track: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primaryDark,
  },
});
