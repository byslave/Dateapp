import type { DateResponse, Match, MatchStatus } from '@/types';

export const MATCH_DURATION_DAYS = 7;
export const PROXIMITY_THRESHOLD_METERS = 50;

export function getDaysUntilExpiry(match: Match, now = new Date()): number {
  const ms = new Date(match.expires_at).getTime() - now.getTime();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export function evaluateDateResponses(
  user1: DateResponse,
  user2: DateResponse
): 'both_yes' | 'both_no' | 'mixed' | 'pending' {
  if (user1 === 'pending' || user2 === 'pending') return 'pending';
  if (user1 === 'yes' && user2 === 'yes') return 'both_yes';
  if (user1 === 'no' && user2 === 'no') return 'both_no';
  return 'mixed';
}

export function resolveMatchStatus(match: Match, now = new Date()): MatchStatus {
  if (match.proximity_verified_at) return 'completed';
  if (now > new Date(match.expires_at)) return 'expired';
  return match.status === 'expired' || match.status === 'cancelled'
    ? match.status
    : 'active';
}

export function canProposeDate(match: Match): boolean {
  if (match.proximity_verified_at) return false;
  if (resolveMatchStatus(match) !== 'active') return false;
  return match.user1_date_response === 'pending';
}

export function hasIncomingDateProposal(match: Match): boolean {
  return (
    resolveMatchStatus(match) === 'active' &&
    !match.proximity_verified_at &&
    match.user2_date_response === 'yes' &&
    match.user1_date_response === 'pending'
  );
}

export function getMatchUrgencyLabel(match: Match, now = new Date()): string | null {
  if (match.proximity_verified_at) return 'Buluşma doğrulandı ✓';

  const agreed = evaluateDateResponses(match.user1_date_response, match.user2_date_response) === 'both_yes';
  const daysLeft = getDaysUntilExpiry(match, now);

  if (agreed) {
    return daysLeft <= 2
      ? `Planlandı — ${daysLeft} gün içinde 50m’de buluşun`
      : 'Buluşma planlandı — 50m’de doğrulanacak';
  }

  if (hasIncomingDateProposal(match)) return 'Sana Date? gönderildi';
  if (match.user1_date_response === 'yes') return 'Date? gönderildi, cevap bekleniyor';
  if (daysLeft === 0) return 'Son gün! 50m’de buluşmazsanız eşleşme biter';
  if (daysLeft <= 2) return `${daysLeft} gün kaldı — buluşmayı planla`;
  return null;
}
