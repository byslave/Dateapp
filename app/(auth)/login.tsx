import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useAuth } from '@/hooks/useAuth';
import { colors, spacing, typography } from '@/lib/theme';
import { DEMO_MODE } from '@/lib/mockData';
import { useDemo } from '@/lib/demoStore';

export default function LoginScreen() {
  const router = useRouter();
  const { onboarded } = useDemo();
  const { signInWithEmail, signInWithGoogle, isProfileComplete } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const goAfterAuth = () => {
    if (DEMO_MODE) {
      router.replace(onboarded ? '/(tabs)' : '/onboarding');
      return;
    }
    router.replace(isProfileComplete ? '/(tabs)' : '/onboarding');
  };

  const handleLogin = async () => {
    if (DEMO_MODE) {
      goAfterAuth();
      return;
    }
    setLoading(true);
    setError('');
    const { error: err } = await signInWithEmail(email, password);
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      goAfterAuth();
    }
  };

  const handleGoogle = async () => {
    if (DEMO_MODE) {
      goAfterAuth();
      return;
    }
    await signInWithGoogle();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>Date?</Text>
        <Text style={styles.tagline}>Gerçek buluşmalar, gerçek bağlantılar</Text>

        <Input
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="ornek@email.com"
        />
        <Input
          label="Şifre"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button title="Giriş Yap" onPress={handleLogin} loading={loading} />

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.orText}>veya</Text>
          <View style={styles.line} />
        </View>

        <TouchableOpacity style={styles.socialBtn} onPress={handleGoogle}>
          <Ionicons name="logo-google" size={20} color={colors.text} />
          <Text style={styles.socialText}>Google ile devam et</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.link}>
            Hesabın yok mu? <Text style={styles.linkBold}>Kayıt ol</Text>
          </Text>
        </TouchableOpacity>

        {DEMO_MODE && (
          <Text style={styles.demoHint}>Demo modu aktif — giriş yapmadan devam edebilirsin</Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  logo: {
    fontSize: 52,
    fontWeight: '800',
    color: colors.primaryDark,
    textAlign: 'center',
  },
  tagline: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.sm,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  orText: { ...typography.caption, color: colors.textMuted, marginHorizontal: spacing.md },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 9999,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  socialText: { ...typography.button, color: colors.text },
  link: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  linkBold: { color: colors.primaryDark, fontWeight: '700' },
  demoHint: {
    ...typography.caption,
    color: colors.accent,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
