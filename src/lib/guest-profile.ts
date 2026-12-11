import { BLUEPRINT_LIMITS, clampString, normalizeE164Phone } from './validation.ts';

export interface GuestProfile {
  displayName: string;
  email: string;
  phone: string;
}

const GUEST_PROFILE_STORAGE_KEY = 'storefront_guest_profile_v1';

export function readGuestProfile(): GuestProfile {
  try {
    const raw = window.localStorage.getItem(GUEST_PROFILE_STORAGE_KEY);
    if (!raw) {
      return { displayName: '', email: '', phone: '' };
    }
    const parsed = JSON.parse(raw) as Partial<GuestProfile> | null;
    return {
      displayName: clampString(parsed?.displayName ?? '', BLUEPRINT_LIMITS.DISPLAY_NAME_MAX_LENGTH),
      email: clampString(parsed?.email ?? '', BLUEPRINT_LIMITS.EMAIL_MAX_LENGTH),
      phone: clampString(parsed?.phone ?? '', BLUEPRINT_LIMITS.PHONE_MAX_LENGTH),
    };
  } catch {
    return { displayName: '', email: '', phone: '' };
  }
}

export function saveGuestProfile(input: GuestProfile): GuestProfile {
  const displayName = clampString(input.displayName, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX_LENGTH);
  const email = clampString(input.email, BLUEPRINT_LIMITS.EMAIL_MAX_LENGTH);
  const phone = clampString(normalizeE164Phone(input.phone), BLUEPRINT_LIMITS.PHONE_MAX_LENGTH);

  if (email && !BLUEPRINT_LIMITS.EMAIL_PATTERN.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!BLUEPRINT_LIMITS.OPTIONAL_PHONE_PATTERN.test(phone)) {
    throw new Error('WhatsApp phone number must follow E.164 format (e.g. +60123456789).');
  }

  const next: GuestProfile = { displayName, email, phone };
  try {
    window.localStorage.setItem(GUEST_PROFILE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors safely.
  }
  return next;
}

export function clearGuestProfile(): void {
  try {
    window.localStorage.removeItem(GUEST_PROFILE_STORAGE_KEY);
  } catch {
    // Ignore storage errors safely.
  }
}
