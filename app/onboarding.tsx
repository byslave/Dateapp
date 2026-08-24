import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Button } from '@/components/Button';
import { DateLogo } from '@/components/DateLogo';
import { DateOfBirthInput, buildBirthDateISO, getBirthDateError } from '@/components/DateOfBirthInput';
import { HeightPicker } from '@/components/HeightPicker';
import { Input } from '@/components/Input';
import { OnboardingFooter, OnboardingHeader } from '@/components/OnboardingNav';
import { PhotoGridEditor } from '@/components/PhotoGridEditor';
import { useDemo } from '@/lib/demoStore';
import { MIN_PROFILE_PHOTOS } from '@/lib/pickPhoto';
import { HOBBIES } from '@/lib/mockData';
import {
  DATING_GOALS,
  DRINKING_OPTIONS,
  PROMPT_BANK,
  RELIGION_OPTIONS,
  SMOKING_OPTIONS,
} from '@/lib/profileOptions';
import { saveProfileToSupabase, getSupabaseUserId } from '@/lib/supabaseProfile';
import { colors, radius, spacing, typography } from '@/lib/theme';
import type { DatingGoal, Drinking, Gender, InterestedIn, ProfilePrompt, Religion, Smoking } from '@/types';
import { getAge } from '@/types';

const GENDERS: { id: Gender; label: string }[] = [
  { id: 'female', label: 'Kadın' },
  { id: 'male', label: 'Erkek' },
  { id: 'non_binary', label: 'Nonbinary' },
];

const LOOKING: { id: InterestedIn; label: string }[] = [
  { id: 'male', label: 'Erkek' },
  { id: 'female', label: 'Kadın' },
  { id: 'non_binary', label: 'Nonbinary people' },
  { id: 'everyone', label: "Herkesle date'e açığım" },
];

const TOTAL = 13;

function OptionCard({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.option, active && styles.optionActive]}>
      <Text style={[styles.optionText, active && styles.optionTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useDemo();

  const [step, setStep] = useState(0);
  const [introPhase, setIntroPhase] = useState<'form' | 'confirm'>('form');

  const [name, setName] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthError, setBirthError] = useState('');

  const [locOk, setLocOk] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const [gender, setGender] = useState<Gender | null>(null);
  const [looking, setLooking] = useState<InterestedIn | null>(null);
  const [datingGoal, setDatingGoal] = useState<DatingGoal | null>(null);
  const [heightCm, setHeightCm] = useState(175);

  const [photos, setPhotos] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [bio, setBio] = useState('');
  const [drinking, setDrinking] = useState<Drinking | null>(null);
  const [smoking, setSmoking] = useState<Smoking | null>(null);
  const [religion, setReligion] = useState<Religion | null>(null);
  const [prompts, setPrompts] = useState<ProfilePrompt[]>([]);
  const [q, setQ] = useState(PROMPT_BANK[0]);
  const [a, setA] = useState('');

  const advance = () => setStep((s) => Math.min(TOTAL - 1, s + 1));
  const next = advance;

  const back = () => {
    if (step === 3 && introPhase === 'confirm') {
      setIntroPhase('form');
      return;
    }
    if (step > 0) setStep((s) => s - 1);
  };

  const birthIso = buildBirthDateISO(birthDay, birthMonth, birthYear);
  const birthAge = birthIso ? getAge(birthIso) : null;
  const birthYearNum = parseInt(birthYear, 10);
  const showBack = step > 0;

  const grantLocation = (latitude: number, longitude: number) => {
    setCoords({ latitude, longitude });
    setLocOk(true);
    advance();
  };

  const requestLocation = async () => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => grantLocation(pos.coords.latitude, pos.coords.longitude),
          () => setLocOk(false),
          { enableHighAccuracy: false, timeout: 8000 }
        );
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocOk(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      grantLocation(pos.coords.latitude, pos.coords.longitude);
    } catch {
      setLocOk(false);
    }
  };

  const requestNotifications = async () => {
    try {
      await Notifications.requestPermissionsAsync();
    } catch {
      /* optional */
    }
    next();
  };

  const addPrompt = () => {
    if (!a.trim() || prompts.length >= 3) return;
    if (prompts.some((p) => p.question === q)) return;
    setPrompts((prev) => [...prev, { question: q, answer: a.trim() }]);
    setA('');
  };

  const submitIntroForm = () => {
    const err = getBirthDateError(birthDay, birthMonth, birthYear);
    setBirthError(err ?? '');
    if (!err && name.trim()) setIntroPhase('confirm');
  };

  const finish = async () => {
    if (!gender || !looking || !datingGoal || photos.length < MIN_PROFILE_PHOTOS || !birthIso) return;

    const profileInput = {
      name: name.trim(),
      birth_date: birthIso,
      city: 'İstanbul',
      height_cm: heightCm,
      dating_goal: datingGoal,
      photos,
      gender,
      interested_in: looking,
      interests,
      bio: bio.trim() || 'Date? kullanıcısı',
      smoking,
      drinking,
      religion,
      prompts,
      latitude: coords?.latitude ?? null,
      longitude: coords?.longitude ?? null,
      location_permission: locOk,
    };

    completeOnboarding(profileInput);

    const userId = await getSupabaseUserId();
    if (userId) await saveProfileToSupabase(userId, profileInput);

    router.replace('/(tabs)');
  };

  const fontFamily = 'Caveat_700Bold';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {step > 0 && step < TOTAL && (
          <Text style={styles.progress}>
            {step} / {TOTAL - 1}
          </Text>
        )}

        <OnboardingHeader showBack={showBack} onBack={back} />

        {step === 0 && (
          <View style={styles.splash}>
            <DateLogo fontFamily={fontFamily} />
            <Button title="Devam" onPress={next} style={{ marginTop: spacing.xxl, minWidth: 200 }} />
          </View>
        )}

        {step === 1 && (
          <>
            <Text style={styles.quoteTitle}>“Konumunuza erişebilir miyiz?”</Text>
            <Text style={styles.thinBody}>
              Yakınınızdaki potansiyeli yüksek insanları görüp onlarla buluşabilmeniz için.
            </Text>
            <Button title="Konuma izin ver" onPress={requestLocation} />
            <Button title="Konum olmadan devam et" onPress={next} variant="outline" style={{ marginTop: spacing.md }} />
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.quoteTitle}>“Beğenileri veya Date? leri kaçırmayın”</Text>
            <Text style={styles.thinBody}>İstersen bildirimleri aç — zorunlu değil.</Text>
            <Button title="Bildirimleri aç" onPress={requestNotifications} />
            <Button title="Şimdilik geç" onPress={next} variant="outline" style={{ marginTop: spacing.md }} />
          </>
        )}

        {step === 3 && introPhase === 'form' && (
          <>
            <Text style={styles.title}>Kendini tanıt bakalım</Text>
            <Input label="İsim" value={name} onChangeText={setName} placeholder="Adın" />
            <DateOfBirthInput
              day={birthDay}
              month={birthMonth}
              year={birthYear}
              onChangeDay={setBirthDay}
              onChangeMonth={setBirthMonth}
              onChangeYear={setBirthYear}
              error={birthError}
            />
            <Button
              title="Devam"
              onPress={submitIntroForm}
              disabled={!name.trim() || !birthDay || !birthMonth || !birthYear}
            />
          </>
        )}

        {step === 3 && introPhase === 'confirm' && birthAge !== null && (
          <>
            <Text style={styles.title}>Doğru mu?</Text>
            <View style={styles.confirmBox}>
              <Text style={styles.confirmMain}>
                {birthYearNum} doğumlu.{'\n'}YAŞINIZ {birthAge}
              </Text>
              <Text style={styles.confirmSub}>Doğru mu?</Text>
            </View>
            <Button title="Evet, devam" onPress={next} />
            <Button
              title="Hayır, düzelt"
              onPress={() => setIntroPhase('form')}
              variant="outline"
              style={{ marginTop: spacing.md }}
            />
          </>
        )}

        {step === 4 && (
          <>
            <Text style={styles.title}>Cinsiyetin</Text>
            <View style={styles.options}>
              {GENDERS.map((g) => (
                <OptionCard key={g.id} label={g.label} active={gender === g.id} onPress={() => setGender(g.id)} />
              ))}
            </View>
            <Button title="Devam" onPress={next} disabled={!gender} />
          </>
        )}

        {step === 5 && (
          <>
            <Text style={styles.title}>Kimlerle Date? e çıkmak istersin?</Text>
            <View style={styles.options}>
              {LOOKING.map((g) => (
                <OptionCard key={g.id} label={g.label} active={looking === g.id} onPress={() => setLooking(g.id)} />
              ))}
            </View>
            <Button title="Devam" onPress={next} disabled={!looking} />
          </>
        )}

        {step === 6 && (
          <>
            <Text style={styles.title}>Date? uygulamasında ne bulmayı umuyorsun?</Text>
            <View style={styles.options}>
              {DATING_GOALS.map((g) => (
                <OptionCard
                  key={g.id}
                  label={g.label}
                  active={datingGoal === g.id}
                  onPress={() => setDatingGoal(g.id)}
                />
              ))}
            </View>
            <Button title="Devam" onPress={next} disabled={!datingGoal} />
          </>
        )}

        {step === 7 && (
          <>
            <Text style={styles.title}>Boyun</Text>
            <Text style={styles.thinBody}>Aşağı kaydırarak seç</Text>
            <HeightPicker value={heightCm} onChange={setHeightCm} />
            <Button title="Devam" onPress={next} />
          </>
        )}

        {step === 8 && (
          <>
            <Text style={styles.title}>Fotoğraflar</Text>
            <Text style={styles.thinBody}>Yüzün net görünsün — ister şimdi ister profilden ekle</Text>
            <PhotoGridEditor photos={photos} onChange={setPhotos} />
            <Button title="Devam" onPress={next} disabled={photos.length < MIN_PROFILE_PHOTOS} />
          </>
        )}

        {step === 9 && (
          <>
            <Text style={styles.title}>Hobilerin</Text>
            <Text style={styles.thinBody}>İstersen seç — sonra profilden de ekleyebilirsin</Text>
            <View style={styles.chips}>
              {HOBBIES.map((h) => (
                <Chip
                  key={h}
                  label={h}
                  active={interests.includes(h)}
                  onPress={() =>
                    setInterests((prev) =>
                      prev.includes(h) ? prev.filter((t) => t !== h) : [...prev, h].slice(0, 8)
                    )
                  }
                />
              ))}
            </View>
            <Input label="Kısa bio (isteğe bağlı)" value={bio} onChangeText={setBio} placeholder="Kendinden bahset..." />
            <OnboardingFooter onSkip={next} onContinue={next} />
          </>
        )}

        {step === 10 && (
          <>
            <Text style={styles.title}>Biraz da yaşam tarzından konuşalım</Text>
            <Text style={styles.section}>Alkol</Text>
            <View style={styles.options}>
              {DRINKING_OPTIONS.map((o) => (
                <OptionCard
                  key={o.id}
                  label={o.label}
                  active={drinking === o.id}
                  onPress={() => setDrinking(o.id)}
                />
              ))}
            </View>
            <Text style={styles.section}>Sigara</Text>
            <View style={styles.options}>
              {SMOKING_OPTIONS.map((o) => (
                <OptionCard
                  key={o.id}
                  label={o.label}
                  active={smoking === o.id}
                  onPress={() => setSmoking(o.id)}
                />
              ))}
            </View>
            <OnboardingFooter onSkip={next} onContinue={next} />
          </>
        )}

        {step === 11 && (
          <>
            <Text style={styles.title}>Senin için önemli olan nedir?</Text>
            <Text style={styles.section}>Din</Text>
            <View style={styles.options}>
              {RELIGION_OPTIONS.map((o) => (
                <OptionCard
                  key={o.id}
                  label={o.label}
                  active={religion === o.id}
                  onPress={() => setReligion(o.id)}
                />
              ))}
            </View>
            <OnboardingFooter onSkip={next} onContinue={next} />
          </>
        )}

        {step === 12 && (
          <>
            <Text style={styles.title}>Seni anlatan sorular</Text>
            <Text style={styles.thinBody}>Date? soruları — istersen 1–3 tane cevapla</Text>
            <Text style={styles.section}>Soru seç</Text>
            <View style={styles.chips}>
              {PROMPT_BANK.filter((item) => !prompts.some((p) => p.question === item)).map((item) => (
                <Chip key={item} label={item} active={q === item} onPress={() => setQ(item)} />
              ))}
            </View>
            <Input label="Cevabın" value={a} onChangeText={setA} placeholder="Kısa ve net yaz" />
            <Button title="Soruyu ekle" onPress={addPrompt} disabled={!a.trim() || prompts.length >= 3} variant="outline" />
            {prompts.map((p) => (
              <View key={p.question} style={styles.promptCard}>
                <Text style={styles.promptQ}>{p.question}</Text>
                <Text style={styles.promptA}>{p.answer}</Text>
                <TouchableOpacity onPress={() => setPrompts((prev) => prev.filter((x) => x.question !== p.question))}>
                  <Text style={styles.remove}>Kaldır</Text>
                </TouchableOpacity>
              </View>
            ))}
            <OnboardingFooter
              skipLabel="Geç"
              continueLabel="Keşfetmeye başla"
              onSkip={finish}
              onContinue={finish}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, flexGrow: 1, paddingBottom: spacing.xxl },
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 380, paddingTop: spacing.xl },
  progress: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.sm },
  title: { ...typography.title, color: colors.text, textAlign: 'center', marginBottom: spacing.lg },
  quoteTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: 30,
  },
  thinBody: {
    fontSize: 15,
    fontWeight: '300',
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  section: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '700',
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  options: { gap: spacing.sm, marginBottom: spacing.md },
  option: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { ...typography.body, color: colors.textMuted, fontWeight: '600', textAlign: 'center' },
  optionTextActive: { color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  chipTextActive: { color: colors.text },
  confirmBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  confirmMain: { fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center', lineHeight: 34 },
  confirmSub: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm },
  promptCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  promptQ: { fontWeight: '700', color: colors.text },
  promptA: { color: colors.textMuted, marginTop: 4 },
  remove: { color: colors.danger, marginTop: 8, fontSize: 13 },
});
