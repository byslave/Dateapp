import { useCallback, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_USER, DEMO_MODE } from '@/lib/mockData';
import type { Gender, Profile } from '@/types';

function mapProfile(row: Record<string, unknown>): Profile {
  return {
    id: row.id as string,
    name: row.name as string,
    bio: (row.bio as string) ?? null,
    birth_date: row.birth_date as string,
    gender: row.gender as Profile['gender'],
    interested_in: row.interested_in as Profile['interested_in'],
    photos: (row.photos as string[]) ?? [],
    interests: (row.interests as string[]) ?? [],
    city: (row.city as string) ?? 'İstanbul',
    height_cm: (row.height_cm as number) ?? null,
    weight_kg: (row.weight_kg as number) ?? null,
    smoking: (row.smoking as Profile['smoking']) ?? null,
    drinking: (row.drinking as Profile['drinking']) ?? null,
    religion: (row.religion as Profile['religion']) ?? null,
    dating_goal: (row.dating_goal as Profile['dating_goal']) ?? null,
    prompts: (row.prompts as Profile['prompts']) ?? [],
    latitude: (row.latitude as number) ?? null,
    longitude: (row.longitude as number) ?? null,
    last_location_update: (row.last_location_update as string) ?? null,
    location_permission: Boolean(row.location_permission),
    super_likes_remaining: (row.super_likes_remaining as number) ?? 1,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return null;
  return mapProfile(data);
}

function isProfileComplete(profile: Profile | null): boolean {
  if (!profile) return false;
  return profile.photos.length >= 2 && profile.gender !== 'other' && profile.interests.length >= 3;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(DEMO_MODE ? DEMO_USER : null);
  const [loading, setLoading] = useState(!DEMO_MODE && isSupabaseConfigured);

  const refreshProfile = useCallback(async () => {
    if (DEMO_MODE) return DEMO_USER;
    if (!user?.id) return null;
    const next = await fetchProfile(user.id);
    setProfile(next);
    return next;
  }, [user?.id]);

  useEffect(() => {
    if (DEMO_MODE || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        fetchProfile(data.session.user.id).then((p) => {
          if (mounted) setProfile(p);
          if (mounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        fetchProfile(nextSession.user.id).then((p) => setProfile(p));
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    if (DEMO_MODE) return { error: null };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    meta: { name: string; birth_date?: string; gender?: Gender }
  ) => {
    if (DEMO_MODE) return { error: null };
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: meta.name,
          birth_date: meta.birth_date ?? '2000-01-01',
          gender: meta.gender ?? 'other',
        },
      },
    });
    return { error };
  };

  const signInWithGoogle = async () => {
    if (DEMO_MODE) return { error: null };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: 'dateapp://auth/callback' },
    });
    return { error };
  };

  const signOut = async () => {
    if (DEMO_MODE) return;
    await supabase.auth.signOut();
    setProfile(null);
  };

  return {
    session: DEMO_MODE ? { user: { id: DEMO_USER.id } } : session,
    user: DEMO_MODE ? { id: DEMO_USER.id } : user,
    profile: DEMO_MODE ? DEMO_USER : profile,
    loading,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
    refreshProfile,
    isProfileComplete: DEMO_MODE ? false : isProfileComplete(profile),
    isSupabaseConfigured,
  };
}
