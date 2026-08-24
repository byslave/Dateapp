export type Gender = 'male' | 'female' | 'non_binary' | 'other';
export type InterestedIn = 'male' | 'female' | 'non_binary' | 'everyone';
export type DatingGoal =
  | 'long_term'
  | 'life_partner'
  | 'go_with_flow'
  | 'casual'
  | 'marriage';
export type SwipeDirection = 'like' | 'pass' | 'date_request';
export type MatchStatus = 'active' | 'completed' | 'expired' | 'cancelled';
export type DateResponse = 'pending' | 'yes' | 'no';

export type Smoking = 'sometimes' | 'never' | 'regularly' | 'trying_to_quit';
export type Drinking = 'yes' | 'sometimes' | 'rarely' | 'never';
export type Religion =
  | 'agnostic'
  | 'atheist'
  | 'buddhist'
  | 'catholic'
  | 'christian'
  | 'muslim'
  | 'jewish'
  | 'other';

export interface ProfilePrompt {
  question: string;
  answer: string;
}

export interface Profile {
  id: string;
  name: string;
  bio: string | null;
  birth_date: string;
  gender: Gender;
  interested_in: InterestedIn;
  photos: string[];
  interests: string[];
  city: string;
  height_cm: number | null;
  weight_kg: number | null;
  dating_goal: DatingGoal | null;
  smoking: Smoking | null;
  drinking: Drinking | null;
  religion: Religion | null;
  prompts: ProfilePrompt[];
  latitude: number | null;
  longitude: number | null;
  last_location_update: string | null;
  location_permission: boolean;
  super_likes_remaining: number;
  created_at: string;
  updated_at: string;
}

export interface Swipe {
  id: string;
  swiper_id: string;
  swiped_id: string;
  direction: SwipeDirection;
  created_at: string;
}

export interface Match {
  id: string;
  user1_id: string;
  user2_id: string;
  matched_at: string;
  expires_at: string;
  date_confirmed_at: string | null;
  date_prompt_available_at: string;
  user1_date_response: DateResponse;
  user2_date_response: DateResponse;
  status: MatchStatus;
  proximity_verified_at: string | null;
}

export interface MatchWithProfile extends Match {
  other_user: Profile;
  unread_count?: number;
  last_message?: string | null;
}

export interface IncomingLike {
  id: string;
  profile: Profile;
  isDateRequest: boolean;
  created_at: string;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'match' | 'message' | 'date_prompt' | 'date_expiring' | 'match_expired';
  title: string;
  body: string;
  data: Record<string, unknown>;
  read: boolean;
  created_at: string;
}

export interface FilterPreferences {
  minAge: number;
  maxAge: number;
  maxDistanceKm: number;
  interestedIn: InterestedIn;
  smoking: Smoking | 'any';
  drinking: Drinking | 'any';
}

export function getAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}
