import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
} from 'react-native';
import { colors, radius, spacing, typography } from '@/lib/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const variantStyles = {
    primary: { bg: colors.primary, text: colors.text, border: colors.primary },
    secondary: { bg: colors.secondary, text: colors.text, border: colors.secondary },
    outline: { bg: 'transparent', text: colors.text, border: colors.primary },
    danger: { bg: colors.danger, text: colors.text, border: colors.danger },
  }[variant];

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: variantStyles.bg, borderColor: variantStyles.border },
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variantStyles.text} />
      ) : (
        <Text style={[styles.text, { color: variantStyles.text }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    alignItems: 'center',
    borderWidth: 2,
  },
  text: {
    ...typography.button,
  },
  disabled: {
    opacity: 0.5,
  },
});
