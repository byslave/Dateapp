import type { DatingGoal, Drinking, Religion, Smoking } from '@/types';

export const DATING_GOALS: { id: DatingGoal; label: string }[] = [
  { id: 'long_term', label: 'Uzun ilişki' },
  { id: 'life_partner', label: 'Hayat arkadaşı' },
  { id: 'go_with_flow', label: 'Akışına bakalım' },
  { id: 'casual', label: 'Sıradan bir şeyler' },
  { id: 'marriage', label: 'Evlilik' },
];

export const CITIES = [
  'İstanbul',
  'Ankara',
  'İzmir',
  'Bursa',
  'Antalya',
  'Eskişehir',
  'Muğla',
  'Trabzon',
];

export const SMOKING_OPTIONS: { id: Smoking; label: string }[] = [
  { id: 'sometimes', label: 'Bazen içerim' },
  { id: 'never', label: 'İçmem' },
  { id: 'regularly', label: 'İçerim' },
  { id: 'trying_to_quit', label: 'Bırakmaya çalışıyorum' },
];

export const DRINKING_OPTIONS: { id: Drinking; label: string }[] = [
  { id: 'yes', label: 'Evet içiyorum' },
  { id: 'sometimes', label: 'Bazen içerim' },
  { id: 'rarely', label: 'Nadiren içerim' },
  { id: 'never', label: 'İçmem' },
];

export const RELIGION_OPTIONS: { id: Religion; label: string }[] = [
  { id: 'agnostic', label: 'Agnostik' },
  { id: 'atheist', label: 'Ateist' },
  { id: 'buddhist', label: 'Budist' },
  { id: 'catholic', label: 'Katolik' },
  { id: 'christian', label: 'Kristiyan' },
  { id: 'muslim', label: 'Müslüman' },
  { id: 'jewish', label: 'Yahudi' },
  { id: 'other', label: 'Diğer' },
];

export const PROMPT_BANK = [
  'İlk buluşma beklentin nedir?',
  'İlk buluşmada kahve mi, gece hayatı mı?',
  'Pazar sabahı planın ne?',
  'Dealbreaker’ın nedir?',
  'Aşk dilin hangisi?',
  'Beni en iyi anlatan şarkı / dizi?',
  '3. randevuda ne olur?',
  'Mesaj mı, hemen yüz yüze mi?',
  'Tatilde deniz mi, şehir mi?',
  'En sevdiğin semt / kaçış noktası?',
];
