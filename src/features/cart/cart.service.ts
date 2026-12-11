import {
  BLUEPRINT_LIMITS,
  clampQuantity,
  clampString,
  roundCurrency,
  sanitizeId,
} from '../../lib/validation';

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  unitPrice: number;
  currency: 'MYR';
  quantity: number;
  size: string;
  color: string;
  imageUrl: string;
}

const GUEST_CART_STORAGE_KEY = 'storefront_guest_cart_v1';

export function readGuestCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry.productId === 'string')
      .map((entry) => ({
        id: sanitizeId(String(entry.id ?? entry.productId)),
        productId: sanitizeId(String(entry.productId)),
        title: clampString(String(entry.title ?? ''), BLUEPRINT_LIMITS.TITLE_MAX_LENGTH) || 'Product',
        unitPrice: roundCurrency(Number(entry.unitPrice ?? 0)),
        currency: 'MYR' as const,
        quantity: clampQuantity(Number(entry.quantity ?? 1)),
        size: clampString(String(entry.size ?? ''), BLUEPRINT_LIMITS.VARIANT_MAX_LENGTH),
        color: clampString(String(entry.color ?? ''), BLUEPRINT_LIMITS.VARIANT_MAX_LENGTH),
        imageUrl: clampString(String(entry.imageUrl ?? ''), BLUEPRINT_LIMITS.IMAGE_URL_MAX_LENGTH),
      }));
  } catch {
    return [];
  }
}

export function writeGuestCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors safely.
  }
}

export function clearGuestCart(): void {
  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  } catch {
    // Ignore storage errors safely.
  }
}
