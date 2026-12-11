/**
 * Validation constants synchronized with Supabase PostgreSQL schema and RLS policies.
 */
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX_LENGTH: 128,
  DISPLAY_NAME_MAX_LENGTH: 120,
  EMAIL_PATTERN: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  EMAIL_MAX_LENGTH: 254,
  OPTIONAL_PHONE_PATTERN: /^(\+[1-9]\d{6,14})?$/,
  REQUIRED_PHONE_PATTERN: /^\+[1-9]\d{6,14}$/,
  PHONE_MAX_LENGTH: 20,
  TITLE_MAX_LENGTH: 200,
  VARIANT_MAX_LENGTH: 40,
  IMAGE_URL_MAX_LENGTH: 1000,
  MIN_QUANTITY: 1,
  MAX_QUANTITY: 99,
} as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned.slice(0, BLUEPRINT_LIMITS.ID_MAX_LENGTH) || 'item';
}

export function clampString(raw: string | null | undefined, maxLength: number): string {
  return (raw ?? '').trim().slice(0, maxLength);
}

export function normalizeE164Phone(raw: string): string {
  const stripped = raw.trim().replace(/[\s()-]/g, '');
  if (!stripped) return '';
  if (stripped.startsWith('0') && stripped.length >= 9 && stripped.length <= 12) {
    return `+6${stripped}`;
  }
  if (!stripped.startsWith('+')) {
    return `+${stripped}`;
  }
  return stripped;
}

export function clampQuantity(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(BLUEPRINT_LIMITS.MAX_QUANTITY, Math.max(BLUEPRINT_LIMITS.MIN_QUANTITY, Math.trunc(qty)));
}

export function roundCurrency(amount: number): number {
  return Math.round((Number.isFinite(amount) && amount >= 0 ? amount : 0) * 100) / 100;
}
