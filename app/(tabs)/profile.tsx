import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { PhotoGridEditor } from '@/components/PhotoGridEditor';
import { useDemo } from '@/lib/demoStore';
import { HOBBIES } from '@/lib/mockData';
import { DRINKING_OPTIONS, PROMPT_BANK, RELIGION_OPTIONS, SMOKING_OPTIONS } from '@/lib/profileOptions';
import { colors, radius, spacing, typography } from '@/lib/theme';
import type { Drinking, ProfilePrompt, Religion, Smoking } from '@/types';

export default function ProfileScreen() {
  const router = useRouter();
  const { me, updateMe, resetOnboarding } = useDemo();
  const [name, setName] = useState(me.name);
  const [bio, setBio] = useState(me.bio ?? '');
  const [birthDate, setBirthDate] = useState(me.birth_date);
  const [photos, setPhotos] = useState<string[]>(me.photos);
  const [smoking, setSmoking] = useState<Smoking | null>(me.smoking);
  const [drinking, setDrinking] = useState<Drinking | null>(me.drinking);
  const [religion, setReligion] = useState<Religion | null>(me.religion);
  const [interests, setInterests] = useState<string[]>(me.interests);
  const [prompts, setPrompts] = useState<ProfilePrompt[]>(me.prompts);
  const [q, setQ] = useState(PROMPT_BANK[0]);
  const [a, setA] = useState('');

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 8)
    );
  };

  const addPrompt = () => {
    if (!a.trim() || prompts.length >= 3) return;
    if (prompts.some((p) => p.question === q)) return;
    setPrompts((prev) => [...prev, { question: q, answer: a.trim() }]);
    setA('');
  };

  const saveProfile = () => {
    if (photos.length < 2) {
      const msg = 'En az 2 fotoğraf gerekli.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Eksik', msg);
      return;
    }
    updateMe({
      name,
      bio,
      birth_date: birthDate,
      photos,
      weight_kg: null,
      smoking,
      drinking,
      religion,
      interests,
      prompts,
    });
    if (Platform.OS === 'web') window.alert('Profilin güncellendi.');
    else Alert.alert('Kaydedildi', 'Profilin güncellendi.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Profilim</Text>

        <PhotoGridEditor photos={photos} onChange={setPhotos} />

        <Text style={styles.meta}>
          {me.city}
          {me.height_cm ? ` · ${me.height_cm} cm` : ''}
          {' · '}
          {me.gender === 'male' ? 'Erkek' : me.gender === 'female' ? 'Kadın' : 'Diğer'}
        </Text>

        <Input label="Ad" value={name} onChangeText={setName} />
        <Input
          label="Doğum tarihi (YYYY-AA-GG)"
          value={birthDate}
          onChangeText={setBirthDate}
          placeholder="1999-04-18"
        />
        <Input
          label="Bio"
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={3}
          style={{ height: 80, textAlignVertical: 'top' }}
        />

        <Text style={styles.sectionLabel}>Sigara (isteğe bağlı)</Text>
        <View style={styles.tags}>
          {SMOKING_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.tag, smoking === s.id && styles.tagActive]}
              onPress={() => setSmoking(s.id)}
            >
              <Text style={[styles.tagText, smoking === s.id && styles.tagTextActive]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Alkol (isteğe bağlı)</Text>
        <View style={styles.tags}>
          {DRINKING_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.tag, drinking === s.id && styles.tagActive]}
              onPress={() => setDrinking(s.id)}
            >
              <Text style={[styles.tagText, drinking === s.id && styles.tagTextActive]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Din (isteğe bağlı)</Text>
        <View style={styles.tags}>
          {RELIGION_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.tag, religion === s.id && styles.tagActive]}
              onPress={() => setReligion(s.id)}
            >
              <Text style={[styles.tagText, religion === s.id && styles.tagTextActive]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Hobiler</Text>
        <View style={styles.tags}>
          {HOBBIES.map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[styles.tag, interests.includes(tag) && styles.tagActive]}
              onPress={() => toggleInterest(tag)}
            >
              <Text style={[styles.tagText, interests.includes(tag) && styles.tagTextActive]}>{tag}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Profil soruları (isteğe bağlı, 1–3)</Text>
        {prompts.map((p) => (
          <View key={p.question} style={styles.promptCard}>
            <Text style={styles.promptQ}>{p.question}</Text>
            <Text style={styles.promptA}>{p.answer}</Text>
            <TouchableOpacity onPress={() => setPrompts((prev) => prev.filter((x) => x.question !== p.question))}>
              <Text style={styles.remove}>Kaldır</Text>
            </TouchableOpacity>
          </View>
        ))}
        {prompts.length < 3 && (
          <>
            <View style={styles.tags}>
              {PROMPT_BANK.filter((item) => !prompts.some((p) => p.question === item)).map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.tag, q === item && styles.tagActive]}
                  onPress={() => setQ(item)}
                >
                  <Text style={[styles.tagText, q === item && styles.tagTextActive]} numberOfLines={2}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Input label="Cevap" value={a} onChangeText={setA} />
            <Button title="Soru ekle" onPress={addPrompt} variant="outline" disabled={!a.trim()} />
          </>
        )}

        <Button title="Kaydet" onPress={saveProfile} style={{ marginTop: spacing.lg }} />
        <Button
          title="Profili baştan kur"
          onPress={() => {
            resetOnboarding();
            router.replace('/onboarding');
          }}
          variant="outline"
          style={{ marginTop: spacing.sm }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.title, color: colors.primaryDark, marginBottom: spacing.md, textAlign: 'center' },
  meta: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginVertical: spacing.md },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    maxWidth: '100%',
  },
  tagActive: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  tagText: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  tagTextActive: { color: colors.text },
  promptCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  promptQ: { fontWeight: '700', color: colors.text },
  promptA: { color: colors.textMuted, marginTop: 4 },
  remove: { color: colors.danger, marginTop: 8, fontSize: 13 },
});
