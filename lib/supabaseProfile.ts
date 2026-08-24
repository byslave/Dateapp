import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { Profile } from '@/types';

export async function saveProfileToSupabase(userId: string, profile: Partial<Profile>) {
  if (!isSupabaseConfigured) return { error: null };

  const { error } = await supabase
    .from('profiles')
    .update({
      name: profile.name,
      bio: profile.bio,
      birth_date: profile.birth_date,
      gender: profile.gender,
      interested_in: profile.interested_in,
      photos: profile.photos,
      interests: profile.interests,
      city: profile.city,
      height_cm: profile.height_cm,
      weight_kg: profile.weight_kg,
      dating_goal: profile.dating_goal,
      smoking: profile.smoking,
      drinking: profile.drinking,
      religion: profile.religion,
      prompts: profile.prompts,
      latitude: profile.latitude,
      longitude: profile.longitude,
      location_permission: profile.location_permission,
      last_location_update: profile.last_location_update,
    })
    .eq('id', userId);

  return { error };
}

export async function getSupabaseUserId() {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}
