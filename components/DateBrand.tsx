import React from 'react';
import { Text, StyleSheet, TextStyle, StyleProp } from 'react-native';
import { colors } from '@/lib/theme';

interface DateBrandProps {
  size?: number;
  style?: StyleProp<TextStyle>;
}

export function DateBrand({ size = 32, style }: DateBrandProps) {
  return (
    <Text style={[styles.brand, { fontSize: size }, style]}>Date?</Text>
  );
}

const styles = StyleSheet.create({
  brand: {
    fontFamily: 'Caveat_700Bold',
    fontStyle: 'italic',
    fontWeight: '700',
    color: colors.brand,
  },
});
