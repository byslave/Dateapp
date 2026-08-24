import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export const MIN_PROFILE_PHOTOS = 2;
export const MAX_PROFILE_PHOTOS = 8;

export async function pickPhotoFromDevice(): Promise<string | null> {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files?.[0];
        resolve(file ? URL.createObjectURL(file) : null);
      };
      input.click();
    });
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [3, 4],
    quality: 0.85,
  });
  if (result.canceled) return null;
  return result.assets[0]?.uri ?? null;
}

export function normalizePhotoSlots(photos: string[]): (string | null)[] {
  const slots: (string | null)[] = photos.slice(0, MAX_PROFILE_PHOTOS);
  while (slots.length < MAX_PROFILE_PHOTOS) slots.push(null);
  return slots;
}

export function compactPhotos(slots: (string | null)[]): string[] {
  return slots.filter((p): p is string => Boolean(p));
}
