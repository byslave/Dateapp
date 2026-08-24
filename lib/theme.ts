export const colors = {
  background: '#FFF9F9',
  surface: '#FFFFFF',
  primary: '#FFB5BA',
  primaryDark: '#FF9AA2',
  brand: '#E8456A',
  secondary: '#B5D8FF',
  accent: '#C9B5FF',
  text: '#4A4A4A',
  textMuted: '#8A8A8A',
  textLight: '#FFFFFF',
  border: '#F0E8E8',
  success: '#B5E8C3',
  warning: '#FFE5B5',
  danger: '#FFB5B5',
  superLike: '#B5D8FF',
  shadow: 'rgba(255, 181, 186, 0.25)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
} as const;

export const typography = {
  title: { fontSize: 28, fontWeight: '700' as const },
  heading: { fontSize: 22, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  caption: { fontSize: 13, fontWeight: '400' as const },
  button: { fontSize: 16, fontWeight: '600' as const },
};

export const shadows = {
  card: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
};
