# Date?

Tinder tarzı bir dating app — ama farkı var: **eşleştikten sonra 1 hafta içinde gerçekten buluşmanız gerekiyor**, yoksa match otomatik iptal oluyor.

## Özellikler

- **Swipe kartları** — sağa beğen, sola geç, yukarı super like
- **Eşleşme sistemi** — karşılıklı beğeni = match
- **Mesajlaşma** — match sonrası realtime chat
- **Profil** — fotoğraf, bio, ilgi alanları
- **Filtreler** — yaş aralığı, mesafe
- **Konum bazlı eşleşme** — yakındaki profiller
- **Super Like** — günlük limitli özel beğeni
- **Date? deadline sistemi** (unique):
  - Match sonrası **7 gün** içinde buluşmalısınız
  - **50m yakınlık** otomatik buluşma doğrulaması
  - **3. günden** itibaren "Date?" butonu aktif
  - İkisi de Evet → buluşma onaylandı
  - İkisi de Hayır → match iptal
  - Süre dolarsa → match expired

## Renk Şeması (Soft Pastel)

| Renk | Hex | Kullanım |
|------|-----|----------|
| Primary | `#FFB5BA` | Beğeni, CTA butonları |
| Secondary | `#B5D8FF` | Tag'ler, super like |
| Accent | `#C9B5FF` | Vurgular |
| Background | `#FFF9F9` | Ana arka plan |

## Kurulum

### 1. Node.js kur

[https://nodejs.org](https://nodejs.org) — LTS sürümünü indir.

### 2. Bağımlılıkları yükle

```bash
cd Projects/date-app
npm install
```

### 3. Supabase kur (opsiyonel — demo modu varsayılan)

1. [supabase.com](https://supabase.com) üzerinde proje oluştur
2. SQL Editor'de `supabase/migrations/001_initial_schema.sql` dosyasını çalıştır
3. Authentication → Providers → Google'ı etkinleştir
4. `.env.example` dosyasını `.env` olarak kopyala ve anahtarları doldur:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

5. `lib/mockData.ts` içinde `DEMO_MODE = false` yap

### 4. Uygulamayı başlat

```bash
npx expo start
```

Telefonunda **Expo Go** uygulamasını aç ve QR kodu tara.

## Proje Yapısı

```
app/                  → Expo Router ekranları
components/           → UI bileşenleri (SwipeCard, MatchModal, DatePromptModal)
hooks/                → useAuth, useMatches, useLocation
lib/                  → theme, supabase, matchLogic, location
supabase/migrations/  → Veritabanı şeması
types/                → TypeScript tipleri
```

## Demo Modu

Supabase bağlantısı olmadan uygulamayı test edebilirsin. `lib/mockData.ts` içinde `DEMO_MODE = true` (varsayılan). Giriş ekranında direkt "Giriş Yap"a basarak devam edebilirsin.

## Sonraki Adımlar

- [ ] Push notification entegrasyonu (Expo Notifications + Supabase Edge Function)
- [ ] Fotoğraf upload (Supabase Storage)
- [ ] Apple Sign-In
- [ ] pg_cron ile otomatik match expiry
- [ ] App Store / Play Store yayını
