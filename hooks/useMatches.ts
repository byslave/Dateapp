import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { MatchWithProfile, Profile } from '@/types';
import { resolveMatchStatus } from '@/lib/matchLogic';

export function useMatches(userId: string | undefined) {
  const [matches, setMatches] = useState<MatchWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = useCallback(async () => {
    if (!userId) return;

    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .order('matched_at', { ascending: false });

    if (error || !data) {
      setLoading(false);
      return;
    }

    const enriched: MatchWithProfile[] = await Promise.all(
      data.map(async (match) => {
        const otherId = match.user1_id === userId ? match.user2_id : match.user1_id;
        const { data: otherUser } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', otherId)
          .single();

        const status = resolveMatchStatus(match);
        return {
          ...match,
          status,
          other_user: otherUser as Profile,
        };
      })
    );

    setMatches(enriched.filter((m) => m.status === 'active' || m.status === 'completed'));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchMatches();

    if (!userId) return;

    const channel = supabase
      .channel('matches-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        () => fetchMatches()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchMatches]);

  const respondToDatePrompt = async (matchId: string, response: 'yes' | 'no') => {
    const { data, error } = await supabase.rpc('respond_to_date_prompt', {
      p_match_id: matchId,
      p_response: response,
    });
    if (!error) await fetchMatches();
    return { data, error };
  };

  const verifyProximity = async (
    matchId: string,
    lat: number,
    lon: number
  ) => {
    const { data, error } = await supabase.rpc('verify_proximity_date', {
      p_match_id: matchId,
      p_user_lat: lat,
      p_user_lon: lon,
    });
    if (!error) await fetchMatches();
    return { verified: data as boolean, error };
  };

  return { matches, loading, refresh: fetchMatches, respondToDatePrompt, verifyProximity };
}

export function useDiscoverProfiles(
  userId: string | undefined,
  profile: Profile | null,
  filters: { minAge: number; maxAge: number; maxDistanceKm: number }
) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfiles = useCallback(async () => {
    if (!userId || !profile) return;

    const { data: swiped } = await supabase
      .from('swipes')
      .select('swiped_id')
      .eq('swiper_id', userId);

    const swipedIds = swiped?.map((s) => s.swiped_id) ?? [];
    swipedIds.push(userId);

    let query = supabase
      .from('profiles')
      .select('*')
      .not('id', 'in', `(${swipedIds.join(',')})`)
      .not('photos', 'eq', '[]');

    if (profile.interested_in !== 'everyone') {
      query = query.eq('gender', profile.interested_in);
    }

    const { data, error } = await query.limit(20);

    if (!error && data) {
      setProfiles(data as Profile[]);
    }
    setLoading(false);
  }, [userId, profile, filters]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const swipe = async (swipedId: string, direction: 'like' | 'pass' | 'super_like') => {
    if (!userId) return { error: new Error('Not authenticated') };

    const { error } = await supabase.from('swipes').insert({
      swiper_id: userId,
      swiped_id: swipedId,
      direction,
    });

    if (!error) {
      setProfiles((prev) => prev.filter((p) => p.id !== swipedId));
    }

    return { error };
  };

  return { profiles, loading, swipe, refresh: fetchProfiles };
}
