import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, NativeSyntheticEvent, NativeScrollEvent, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { colors, spacing, typography } from '@/lib/theme';

const MIN = 140;
const MAX = 220;
const ITEM_HEIGHT = 48;
const heights = Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i);

interface HeightPickerProps {
  value: number;
  onChange: (cm: number) => void;
}

export function HeightPicker({ value, onChange }: HeightPickerProps) {
  if (Platform.OS === 'web') {
    return (
      <View style={styles.webWrap}>
        <Text style={styles.label}>Boyun (cm)</Text>
        <View style={styles.webPicker}>
          <Picker
            selectedValue={value}
            onValueChange={(v) => onChange(Number(v))}
            style={styles.pickerWeb}
            itemStyle={styles.pickerItem}
          >
            {heights.map((h) => (
              <Picker.Item key={h} label={`${h} cm`} value={h} />
            ))}
          </Picker>
        </View>
      </View>
    );
  }

  return <ScrollHeightPicker value={value} onChange={onChange} />;
}

function ScrollHeightPicker({ value, onChange }: HeightPickerProps) {
  const scrollRef = useRef<ScrollView>(null);
  const index = Math.max(0, Math.min(heights.length - 1, value - MIN));

  useEffect(() => {
    const t = setTimeout(() => {
      scrollRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated: false });
    }, 50);
    return () => clearTimeout(t);
  }, []);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(heights.length - 1, i));
    onChange(heights[clamped]);
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Boyun (cm)</Text>
      <View style={styles.wheelFrame}>
        <View style={styles.highlight} pointerEvents="none" />
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onMomentumScrollEnd={onScrollEnd}
          onScrollEndDrag={onScrollEnd}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={{ height: ITEM_HEIGHT * 2 }} />
          {heights.map((h) => (
            <View key={h} style={styles.item}>
              <Text style={[styles.itemText, h === value && styles.itemTextActive]}>{h} cm</Text>
            </View>
          ))}
          <View style={{ height: ITEM_HEIGHT * 2 }} />
        </ScrollView>
      </View>
      <Text style={styles.hint}>Kaydırarak seç</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginVertical: spacing.md },
  webWrap: { marginVertical: spacing.md },
  label: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  wheelFrame: {
    height: ITEM_HEIGHT * 5,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  highlight: {
    position: 'absolute',
    top: ITEM_HEIGHT * 2,
    left: 12,
    right: 12,
    height: ITEM_HEIGHT,
    backgroundColor: colors.primary + '33',
    borderRadius: 12,
    zIndex: 1,
  },
  scrollContent: { paddingHorizontal: spacing.md },
  item: { height: ITEM_HEIGHT, justifyContent: 'center', alignItems: 'center' },
  itemText: { fontSize: 18, color: colors.textMuted },
  itemTextActive: { fontSize: 22, fontWeight: '700', color: colors.text },
  hint: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },
  webPicker: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  pickerWeb: { width: '100%', height: 180 },
  pickerItem: { fontSize: 18 },
});
