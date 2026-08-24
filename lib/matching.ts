import type { Gender, InterestedIn, Profile } from '@/types';
import { getAge } from '@/types';

export function wantsGender(want: InterestedIn, gender: Gender): boolean {
  if (want === 'everyone') return true;
  if (want === 'non_binary') return gender === 'non_binary';
  return want === gender;
}

export function isMutualPreference(me: Profile, them: Profile): boolean {
  return wantsGender(me.interested_in, them.gender) && wantsGender(them.interested_in, me.gender);
}

export function passesAgeFilter(profile: Profile, minAge: number, maxAge: number): boolean {
  const age = getAge(profile.birth_date);
  return age >= minAge && age <= maxAge;
}

/** Hobiler + arayış eşleşmesine göre keşfet sıralama puanı */
export function compatibilityScore(me: Profile, them: Profile): number {
  let score = 0;

  if (me.interests.length > 0 && them.interests.length > 0) {
    const shared = them.interests.filter((i) => me.interests.includes(i));
    score += shared.length * 12;
    if (me.interests.length >= 3 && shared.length >= 3) score += 45;
    else if (shared.length >= 2) score += 18;
  }

  if (me.dating_goal && them.dating_goal && me.dating_goal === them.dating_goal) {
    score += 40;
  }

  return score;
}

export function sortByCompatibility(me: Profile, profiles: Profile[]): Profile[] {
  return [...profiles].sort(
    (a, b) => compatibilityScore(me, b) - compatibilityScore(me, a)
  );
}
