import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type {
  FilterPreferences,
  IncomingLike,
  InterestedIn,
  Gender,
  MatchStatus,
  MatchWithProfile,
  Message,
  Profile,
  DatingGoal,
  Drinking,
  Smoking,
  Religion,
} from '@/types';
import {
  DEMO_REPLIES,
  DEMO_USER,
  INITIAL_INCOMING_LIKES,
  INITIAL_MATCHES,
  INITIAL_MESSAGES,
  MOCK_PROFILES,
  createMatchFromProfile,
} from '@/lib/mockData';
import { isMutualPreference, passesAgeFilter, sortByCompatibility } from '@/lib/matching';

interface DemoStore {
  me: Profile;
  onboarded: boolean;
  deck: Profile[];
  matches: MatchWithProfile[];
  incomingLikes: IncomingLike[];
  messages: Record<string, Message[]>;
  filters: FilterPreferences;
  completeOnboarding: (input: {
    name: string;
    birth_date: string;
    city: string;
    height_cm: number;
    dating_goal: DatingGoal | null;
    photos: string[];
    gender: Gender;
    interested_in: InterestedIn;
    interests: string[];
    bio: string;
    smoking: Smoking | null;
    drinking: Drinking | null;
    religion: Religion | null;
    prompts: { question: string; answer: string }[];
    latitude: number | null;
    longitude: number | null;
    location_permission: boolean;
  }) => void;
  updateMe: (patch: Partial<Profile>) => void;
  setFilters: (filters: FilterPreferences) => void;
  swipe: (profile: Profile, direction: 'like' | 'pass') => MatchWithProfile | null;
  sendDateRequest: (profile: Profile) => MatchWithProfile | null;
  acceptLike: (likeId: string) => MatchWithProfile | null;
  passLike: (likeId: string) => void;
  sendMessage: (matchId: string, content: string) => void;
  proposeDate: (matchId: string) => void;
  respondToDate: (matchId: string, response: 'yes' | 'no') => MatchStatus;
  confirmProximity: (matchId: string) => void;
  resetDeck: () => void;
  resetOnboarding: () => void;
}

const DemoContext = createContext<DemoStore | null>(null);

function buildDeck(me: Profile, filters: FilterPreferences, excludedIds: Set<string>): Profile[] {
  const filtered = MOCK_PROFILES.filter((p) => {
    if (excludedIds.has(p.id)) return false;
    if (!isMutualPreference({ ...me, interested_in: filters.interestedIn }, p)) return false;
    if (!passesAgeFilter(p, filters.minAge, filters.maxAge)) return false;
    if (filters.smoking !== 'any' && p.smoking !== filters.smoking) return false;
    if (filters.drinking !== 'any' && p.drinking !== filters.drinking) return false;
    return true;
  });
  return sortByCompatibility(me, filtered);
}

function seedMatchMessages(profile: Profile, extra?: string): Message[] {
  const matchId = `match-${profile.id}`;
  return [
    {
      id: `msg-${matchId}-hello`,
      match_id: matchId,
      sender_id: profile.id,
      content: extra ?? `Hey! ${profile.name} burada — bu hafta buluşalım mı?`,
      created_at: new Date().toISOString(),
    },
  ];
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Profile>(DEMO_USER);
  const [onboarded, setOnboarded] = useState(false);
  const [filters, setFiltersState] = useState<FilterPreferences>({
    minAge: 18,
    maxAge: 55,
    maxDistanceKm: 50,
    interestedIn: 'everyone',
    smoking: 'any',
    drinking: 'any',
  });
  const [matches, setMatches] = useState<MatchWithProfile[]>(INITIAL_MATCHES);
  const [incomingLikes, setIncomingLikes] = useState<IncomingLike[]>(INITIAL_INCOMING_LIKES);
  const [messages, setMessages] = useState<Record<string, Message[]>>(INITIAL_MESSAGES);
  const [deck, setDeck] = useState<Profile[]>(() =>
    buildDeck(DEMO_USER, {
      minAge: 18,
      maxAge: 55,
      maxDistanceKm: 50,
      interestedIn: 'everyone',
      smoking: 'any',
      drinking: 'any',
    }, new Set([INITIAL_MATCHES[0].other_user.id]))
  );

  const excludedIds = useCallback(() => {
    return new Set([
      ...matches.map((m) => m.other_user.id),
      ...incomingLikes.map((l) => l.profile.id),
    ]);
  }, [matches, incomingLikes]);

  const rebuildDeck = useCallback(
    (nextMe: Profile, nextFilters: FilterPreferences, extraExcluded: string[] = []) => {
      const ids = new Set([...excludedIds(), ...extraExcluded]);
      setDeck(buildDeck(nextMe, nextFilters, ids));
    },
    [excludedIds]
  );

  const addMatch = useCallback((profile: Profile, matchedDaysAgo = 0, hello?: string) => {
    const match = createMatchFromProfile(profile, matchedDaysAgo);
    setMatches((prev) => [match, ...prev.filter((m) => m.id !== match.id)]);
    setMessages((prev) => ({ ...prev, [match.id]: seedMatchMessages(profile, hello) }));
    setDeck((prev) => prev.filter((p) => p.id !== profile.id));
    return match;
  }, []);

  const completeOnboarding: DemoStore['completeOnboarding'] = useCallback((input) => {
    const nextMe: Profile = {
      ...me,
      name: input.name,
      birth_date: input.birth_date,
      city: input.city,
      height_cm: input.height_cm,
      weight_kg: null,
      dating_goal: input.dating_goal,
      photos: input.photos,
      gender: input.gender,
      interested_in: input.interested_in,
      interests: input.interests,
      bio: input.bio,
      smoking: input.smoking,
      drinking: input.drinking,
      religion: input.religion,
      prompts: input.prompts,
      latitude: input.latitude,
      longitude: input.longitude,
      location_permission: input.location_permission,
      last_location_update: input.latitude ? new Date().toISOString() : me.last_location_update,
    };
    const nextFilters = { ...filters, interestedIn: input.interested_in };
    setMe(nextMe);
    setFiltersState(nextFilters);
    setOnboarded(true);
    setIncomingLikes((prev) =>
      prev.filter((l) => isMutualPreference(nextMe, l.profile))
    );
    rebuildDeck(nextMe, nextFilters);
  }, [me, filters, rebuildDeck]);

  const updateMe = useCallback((patch: Partial<Profile>) => {
    setMe((prev) => ({ ...prev, ...patch }));
  }, []);

  const setFilters = useCallback((next: FilterPreferences) => {
    setFiltersState(next);
    rebuildDeck(me, next);
  }, [me, rebuildDeck]);

  const swipe = useCallback((profile: Profile, direction: 'like' | 'pass'): MatchWithProfile | null => {
    setDeck((prev) => prev.filter((p) => p.id !== profile.id));
    if (direction === 'pass') return null;
    return addMatch(profile);
  }, [addMatch]);

  const sendDateRequest = useCallback((profile: Profile): MatchWithProfile | null => {
    setDeck((prev) => prev.filter((p) => p.id !== profile.id));
    const match = addMatch(
      profile,
      0,
      `${profile.name} Date? isteğini en üstte gördü ve eşleşti!`
    );
    setMatches((prev) =>
      prev.map((m) =>
        m.id === match.id ? { ...m, user1_date_response: 'yes' } : m
      )
    );
    return { ...match, user1_date_response: 'yes' };
  }, [addMatch]);

  const acceptLike = useCallback((likeId: string): MatchWithProfile | null => {
    const like = incomingLikes.find((l) => l.id === likeId);
    if (!like) return null;
    setIncomingLikes((prev) => prev.filter((l) => l.id !== likeId));
    const match = addMatch(
      like.profile,
      0,
      like.isDateRequest
        ? `${like.profile.name} sana Date? göndermişti — eşleştiniz!`
        : undefined
    );
    if (like.isDateRequest) {
      setMatches((prev) =>
        prev.map((m) =>
          m.id === match.id
            ? { ...m, user2_date_response: 'yes' }
            : m
        )
      );
    }
    return match;
  }, [incomingLikes, addMatch]);

  const passLike = useCallback((likeId: string) => {
    setIncomingLikes((prev) => prev.filter((l) => l.id !== likeId));
  }, []);

  const sendMessage = useCallback((matchId: string, content: string) => {
    const mine: Message = {
      id: `msg-${Date.now()}`,
      match_id: matchId,
      sender_id: 'current-user',
      content,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => ({ ...prev, [matchId]: [...(prev[matchId] ?? []), mine] }));
    const match = matches.find((m) => m.id === matchId);
    const reply = DEMO_REPLIES[Math.floor(Math.random() * DEMO_REPLIES.length)];
    setTimeout(() => {
      const theirs: Message = {
        id: `msg-${Date.now()}-reply`,
        match_id: matchId,
        sender_id: match?.other_user.id ?? 'mock-1',
        content: reply,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => ({ ...prev, [matchId]: [...(prev[matchId] ?? []), theirs] }));
    }, 900);
  }, [matches]);

  const proposeDate = useCallback((matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, user1_date_response: 'yes' } : m))
    );
    setTimeout(() => {
      setMatches((prev) =>
        prev.map((m) =>
          m.id === matchId && m.user2_date_response === 'pending'
            ? { ...m, user2_date_response: 'yes', date_confirmed_at: new Date().toISOString() }
            : m
        )
      );
    }, 1200);
  }, []);

  const respondToDate = useCallback((matchId: string, response: 'yes' | 'no'): MatchStatus => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        const updated = { ...m, user1_date_response: response };
        if (response === 'yes') {
          updated.date_confirmed_at = new Date().toISOString();
        }
        updated.status = 'active';
        return updated;
      })
    );
    return 'active';
  }, []);

  const confirmProximity = useCallback((matchId: string) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? {
              ...m,
              proximity_verified_at: new Date().toISOString(),
              date_confirmed_at: m.date_confirmed_at ?? new Date().toISOString(),
              status: 'completed',
            }
          : m
      )
    );
  }, []);

  const resetDeck = useCallback(() => {
    rebuildDeck(me, filters);
  }, [me, filters, rebuildDeck]);

  const resetOnboarding = useCallback(() => {
    setOnboarded(false);
  }, []);

  const value = useMemo(
    () => ({
      me,
      onboarded,
      deck,
      matches,
      incomingLikes,
      messages,
      filters,
      completeOnboarding,
      updateMe,
      setFilters,
      swipe,
      sendDateRequest,
      acceptLike,
      passLike,
      sendMessage,
      proposeDate,
      respondToDate,
      confirmProximity,
      resetDeck,
      resetOnboarding,
    }),
    [
      me, onboarded, deck, matches, incomingLikes, messages, filters,
      completeOnboarding, updateMe, setFilters, swipe, sendDateRequest,
      acceptLike, passLike, sendMessage, proposeDate, respondToDate,
      confirmProximity, resetDeck, resetOnboarding,
    ]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside DemoProvider');
  return ctx;
}
