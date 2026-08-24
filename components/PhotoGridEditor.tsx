import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  MAX_PROFILE_PHOTOS,
  MIN_PROFILE_PHOTOS,
  compactPhotos,
  normalizePhotoSlots,
  pickPhotoFromDevice,
} from '@/lib/pickPhoto';
import { colors, radius, spacing, typography } from '@/lib/theme';

interface PhotoGridEditorProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  minRequired?: number;
  maxPhotos?: number;
}

export function PhotoGridEditor({
  photos,
  onChange,
  minRequired = MIN_PROFILE_PHOTOS,
  maxPhotos = MAX_PROFILE_PHOTOS,
}: PhotoGridEditorProps) {
  const slots = normalizePhotoSlots(photos).slice(0, maxPhotos);
  const filled = compactPhotos(slots).length;

  const setAt = async (index: number) => {
    const uri = await pickPhotoFromDevice();
    if (!uri) return;
    const next = [...slots];
    next[index] = uri;
    onChange(compactPhotos(next));
  };

  const removeAt = (index: number) => {
    const next = [...slots];
    next[index] = null;
    onChange(compactPhotos(next));
  };

  return (
    <View>
      <Text style={styles.hint}>
        En az {minRequired} zorunlu · {filled}/{maxPhotos} fotoğraf
      </Text>
      <View style={styles.grid}>
        {slots.map((uri, i) => (
          <View key={i} style={styles.cellWrap}>
            <TouchableOpacity style={styles.cell} onPress={() => setAt(i)} activeOpacity={0.85}>
              {uri ? (
                <Image source={{ uri }} style={styles.img} />
              ) : (
                <View style={styles.empty}>
                  <Ionicons name="add" size={28} color={colors.textMuted} />
                  <Text style={styles.emptyLabel}>{i + 1}</Text>
                </View>
              )}
            </TouchableOpacity>
            {uri ? (
              <TouchableOpacity style={styles.removeBtn} onPress={() => removeAt(i)}>
                <Ionicons name="close-circle" size={22} color={colors.danger} />
              </TouchableOpacity>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  cellWrap: { position: 'relative', width: '30%', minWidth: 96, maxWidth: 120 },
  cell: {
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  img: { width: '100%', height: '100%', ...(Platform.OS === 'web' ? ({ objectFit: 'cover' } as object) : {}) },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyLabel: { ...typography.caption, color: colors.textMuted, marginTop: 2, fontWeight: '600' },
  removeBtn: { position: 'absolute', top: -6, right: -6, backgroundColor: colors.surface, borderRadius: 12 },
});
