import type { DatingGoal, Drinking, IncomingLike, Profile, MatchWithProfile, Message, Religion, Smoking } from '@/types';
import { CITIES, PROMPT_BANK } from '@/lib/profileOptions';

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function daysFromNow(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export const HOBBIES = [
  'Kahve', 'Seyahat', 'Müzik', 'Spor', 'Kitap', 'Sinema', 'Yemek', 'Sanat',
  'Yoga', 'Fotoğraf', 'Koşu', 'Dans', 'Oyun', 'Teknoloji', 'Doğa', 'Köpekler',
  'Kediler', 'Konser', 'Brunch', 'Pilates', 'Dizi', 'Tasarım', 'Deniz', 'Kamp',
];

const PROMPT_ANSWERS = [
  'Samimi sohbet, telefonlar masada değil.',
  'Önce kahve — gece hayatı 2. randevu.',
  'Geç kahvaltı + sahil yürüyüşü.',
  'Kibir ve sürekli geç kalmak.',
  'Kaliteli zaman ve küçük jestler.',
  'Kulağımda bir indie parça, elde kahve.',
  'Güven varsa plan uzar.',
  'Kısa mesaj, çabuk yüz yüze.',
  'Deniz, ama iyi bir şehir kaçamak da olur.',
  'Kadıköy / Karaköy — kalabalık ama canlı.',
];

type RawProfile = Omit<
  Profile,
  'city' | 'height_cm' | 'weight_kg' | 'smoking' | 'drinking' | 'religion' | 'prompts' | 'location_permission' | 'dating_goal'
> &
  Partial<Profile>;

function fillProfile(p: RawProfile): Profile {
  const n = p.name.length + p.name.charCodeAt(0);
  const smoking: Smoking[] = ['never', 'sometimes', 'regularly', 'trying_to_quit'];
  const drinking: Drinking[] = ['never', 'rarely', 'sometimes', 'yes'];
  const religions: Religion[] = [
    'agnostic', 'atheist', 'buddhist', 'catholic', 'christian', 'muslim', 'jewish', 'other',
  ];
  const qIndex = n % PROMPT_BANK.length;
  return {
    city: CITIES[n % CITIES.length],
    height_cm: p.gender === 'male' ? 170 + (n % 18) : 158 + (n % 16),
    weight_kg: p.gender === 'male' ? 68 + (n % 22) : 52 + (n % 18),
    smoking: smoking[n % 4],
    drinking: drinking[(n + 1) % 4],
    religion: religions[n % religions.length],
    prompts: [{ question: PROMPT_BANK[qIndex], answer: PROMPT_ANSWERS[qIndex] }],
    dating_goal: (['long_term', 'go_with_flow', 'casual', 'life_partner', 'marriage'] as DatingGoal[])[n % 5],
    location_permission: true,
    ...p,
    photos: p.photos.map((uri) => {
      if (!uri.includes('randomuser.me')) return uri;
      const bare = uri.replace(/^https?:\/\//, '');
      return `https://wsrv.nl/?url=${encodeURIComponent(bare)}&w=900&h=1350&fit=cover&a=faces`;
    }),
  };
}

export const DEMO_USER: Profile = fillProfile({
  id: 'current-user',
  name: 'Berat',
  bio: 'Date? demo kullanıcısı',
  birth_date: '1999-04-18',
  gender: 'male',
  interested_in: 'everyone',
  photos: ['https://randomuser.me/api/portraits/men/32.jpg'],
  interests: ['Kahve', 'Müzik', 'Seyahat'],
  latitude: 41.0082,
  longitude: 28.9784,
  last_location_update: new Date().toISOString(),
  super_likes_remaining: 3,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
});

const RAW_PROFILES: RawProfile[] = [
  {
    id: 'mock-1',
    name: 'Elif',
    bio: 'Kahve, kitap ve uzun yürüyüşler. Hafta sonu sahilde yürüyüş yapmayı severim ☕',
    birth_date: '1998-05-12',
    gender: 'female',
    interested_in: 'everyone',
    photos: ['https://randomuser.me/api/portraits/women/44.jpg'],
    interests: ['Kahve', 'Kitap', 'Yoga', 'Doğa'],
    latitude: 41.0082,
    longitude: 28.9784,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-2',
    name: 'Can',
    bio: 'Fotoğrafçı, gezgin, macera sever. İstanbul sokaklarını çekmeyi seviyorum.',
    birth_date: '1995-11-03',
    gender: 'male',
    interested_in: 'female',
    photos: ['https://randomuser.me/api/portraits/men/22.jpg'],
    interests: ['Seyahat', 'Fotoğraf', 'Müzik', 'Kamp'],
    latitude: 41.01,
    longitude: 28.98,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-3',
    name: 'Zeynep',
    bio: 'Sanat galerileri ve iyi yemek. En sevdiğim yer Karaköy 🎨',
    birth_date: '2000-02-28',
    gender: 'female',
    interested_in: 'male',
    photos: ['https://randomuser.me/api/portraits/women/68.jpg'],
    interests: ['Sanat', 'Yemek', 'Sinema', 'Brunch'],
    latitude: 41.005,
    longitude: 28.975,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-4',
    name: 'Deniz',
    bio: 'Pazartesi-cuma ofis, hafta sonu sahil. Köpekler ve kahve şart.',
    birth_date: '1997-08-21',
    gender: 'female',
    interested_in: 'everyone',
    photos: ['https://randomuser.me/api/portraits/women/12.jpg'],
    interests: ['Koşu', 'Kahve', 'Köpekler', 'Deniz'],
    latitude: 41.042,
    longitude: 29.007,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-5',
    name: 'Ege',
    bio: 'Gitar çalıyorum, konserlere giderim. En iyi sohbet gece 2’de olur.',
    birth_date: '1996-01-14',
    gender: 'male',
    interested_in: 'female',
    photos: ['https://randomuser.me/api/portraits/men/75.jpg'],
    interests: ['Müzik', 'Konser', 'Sinema', 'Dans'],
    latitude: 41.035,
    longitude: 28.985,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-6',
    name: 'Melis',
    bio: 'Mimar. Şehir keşfi, vintage dükkanlar ve iyi espresso.',
    birth_date: '1999-09-07',
    gender: 'female',
    interested_in: 'everyone',
    photos: ['https://randomuser.me/api/portraits/women/21.jpg'],
    interests: ['Tasarım', 'Kahve', 'Seyahat'],
    latitude: 41.018,
    longitude: 29.01,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-7',
    name: 'Kaan',
    bio: 'Spor salonu + brunch. Cuma akşamı bowling, pazar sabahı sahil.',
    birth_date: '1994-12-02',
    gender: 'male',
    interested_in: 'everyone',
    photos: ['https://randomuser.me/api/portraits/men/41.jpg'],
    interests: ['Spor', 'Yemek', 'Seyahat'],
    latitude: 41.022,
    longitude: 28.97,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-8',
    name: 'Selin',
    bio: 'Yazılım + pilates. Akşamları dizi, hafta sonu yeni mekanlar.',
    birth_date: '2001-03-19',
    gender: 'female',
    interested_in: 'everyone',
    photos: ['https://randomuser.me/api/portraits/women/33.jpg'],
    interests: ['Teknoloji', 'Pilates', 'Dizi', 'Kahve'],
    latitude: 41.028,
    longitude: 29.0,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const MOCK_PROFILES: Profile[] = RAW_PROFILES.map(fillProfile);

const RAW_LIKES: RawProfile[] = [
  {
    id: 'like-1',
    name: 'Aylin',
    bio: 'Sana Date? gönderdim — bu hafta kahve içelim mi?',
    birth_date: '1997-06-11',
    gender: 'female',
    interested_in: 'male',
    photos: ['https://randomuser.me/api/portraits/women/47.jpg'],
    interests: ['Kahve', 'Dans', 'Seyahat', 'Müzik'],
    latitude: 41.03,
    longitude: 28.99,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'like-2',
    name: 'Mert',
    bio: 'Date? — bowling veya sahil, sen seç.',
    birth_date: '1996-04-02',
    gender: 'male',
    interested_in: 'everyone',
    photos: ['https://randomuser.me/api/portraits/men/52.jpg'],
    interests: ['Spor', 'Yemek', 'Oyun'],
    latitude: 41.02,
    longitude: 28.98,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'like-3',
    name: 'Ceren',
    bio: 'Seni beğendim. Galata’da yürüyüş iyi gider.',
    birth_date: '1999-12-15',
    gender: 'female',
    interested_in: 'everyone',
    photos: ['https://randomuser.me/api/portraits/women/90.jpg'],
    interests: ['Sanat', 'Kitap', 'Kahve', 'Sinema'],
    latitude: 41.025,
    longitude: 28.974,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'like-4',
    name: 'Baran',
    bio: 'Profilin hoşuma gitti. Konserlere gider misin?',
    birth_date: '1995-07-08',
    gender: 'male',
    interested_in: 'everyone',
    photos: ['https://randomuser.me/api/portraits/men/18.jpg'],
    interests: ['Konser', 'Müzik', 'Seyahat'],
    latitude: 41.04,
    longitude: 29.0,
    last_location_update: new Date().toISOString(),
    super_likes_remaining: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const LIKE_PROFILES: Profile[] = RAW_LIKES.map(fillProfile);

export const INITIAL_INCOMING_LIKES: IncomingLike[] = [
  { id: 'in-1', profile: LIKE_PROFILES[0], isDateRequest: true, created_at: daysAgo(0.2) },
  { id: 'in-2', profile: LIKE_PROFILES[1], isDateRequest: true, created_at: daysAgo(0.5) },
  { id: 'in-3', profile: LIKE_PROFILES[2], isDateRequest: false, created_at: daysAgo(1) },
  { id: 'in-4', profile: LIKE_PROFILES[3], isDateRequest: false, created_at: daysAgo(2) },
];

export function createMatchFromProfile(profile: Profile, matchedDaysAgo = 0): MatchWithProfile {
  const matchedAt = daysAgo(matchedDaysAgo);
  return {
    id: `match-${profile.id}`,
    user1_id: DEMO_USER.id,
    user2_id: profile.id,
    matched_at: matchedAt,
    expires_at: daysFromNow(7 - matchedDaysAgo),
    date_confirmed_at: null,
    date_prompt_available_at: matchedAt,
    user1_date_response: 'pending',
    user2_date_response: 'pending',
    status: 'active',
    proximity_verified_at: null,
    other_user: profile,
  };
}

export const INITIAL_MATCHES: MatchWithProfile[] = [
  {
    ...createMatchFromProfile(MOCK_PROFILES[0], 4),
    user2_date_response: 'yes',
  },
];

export const INITIAL_MESSAGES: Record<string, Message[]> = {
  'match-mock-1': [
    {
      id: 'msg-1',
      match_id: 'match-mock-1',
      sender_id: 'mock-1',
      content: 'Merhaba! Bu hafta sonu kahve içmek ister misin?',
      created_at: daysAgo(0.04),
    },
  ],
};

export const DEMO_REPLIES = [
  'Harika, bu hafta sonu olur!',
  'Kadıköy’de bir yer biliyorum ☕',
  'Saat 16:00 nasıl?',
  'Tamam, orada buluşalım!',
];

export const DEMO_MODE = true;
