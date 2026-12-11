import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';
import {
  BLUEPRINT_LIMITS,
  clampQuantity,
  clampString,
  roundCurrency,
  sanitizeId,
} from '../../lib/validation';
import type { Product } from '../catalog/catalog.types';
import { getEffectivePrice } from '../catalog/catalog.utils';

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

export function subscribeToCart(
  uid: string,
  onItems: (items: CartItem[]) => void,
  onError: (error: Error) => void,
) {
  const path = `users/${uid}/cart`;
  const q = query(collection(db, 'users', uid, 'cart'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CartItem[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          productId: String(data.productId ?? docSnap.id),
          title: String(data.title ?? ''),
          unitPrice: Number(data.unitPrice ?? 0),
          currency: 'MYR',
          quantity: Number(data.quantity ?? 1),
          size: String(data.size ?? ''),
          color: String(data.color ?? ''),
          imageUrl: String(data.imageUrl ?? ''),
        };
      });
      onItems(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error('Failed to load bag.'));
      }
    },
  );
}

export async function addProductToCart(
  uid: string,
  product: Product,
  quantityToAdd = 1,
): Promise<void> {
  const itemId = sanitizeId(product.id);
  const path = `users/${uid}/cart/${itemId}`;
  const itemRef = doc(db, 'users', uid, 'cart', itemId);

  const unitPrice = roundCurrency(getEffectivePrice(product));
  const title = clampString(product.title, BLUEPRINT_LIMITS.TITLE_MAX_LENGTH) || 'Product';
  const size = clampString(product.size, BLUEPRINT_LIMITS.VARIANT_MAX_LENGTH);
  const color = clampString(product.color, BLUEPRINT_LIMITS.VARIANT_MAX_LENGTH);
  const imageUrl = clampString(product.image_link, BLUEPRINT_LIMITS.IMAGE_URL_MAX_LENGTH);
  const safeAdd = clampQuantity(quantityToAdd);

  try {
    const existingSnap = await getDoc(itemRef);
    if (existingSnap.exists()) {
      const currentQty = Number(existingSnap.data().quantity ?? 0);
      await updateDoc(itemRef, {
        title,
        unitPrice,
        quantity: clampQuantity(currentQty + safeAdd),
        size,
        color,
        imageUrl,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    await setDoc(itemRef, {
      productId: itemId,
      title,
      unitPrice,
      currency: 'MYR',
      quantity: safeAdd,
      size,
      color,
      imageUrl,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function mergeGuestCartIntoFirestore(uid: string): Promise<void> {
  const guestItems = readGuestCart();
  if (guestItems.length === 0) return;

  for (const item of guestItems) {
    const itemId = sanitizeId(item.productId);
    const path = `users/${uid}/cart/${itemId}`;
    const itemRef = doc(db, 'users', uid, 'cart', itemId);
    try {
      const snap = await getDoc(itemRef);
      if (snap.exists()) {
        const currentQty = Number(snap.data().quantity ?? 0);
        await updateDoc(itemRef, {
          quantity: clampQuantity(currentQty + item.quantity),
          unitPrice: item.unitPrice,
          title: item.title,
          size: item.size,
          color: item.color,
          imageUrl: item.imageUrl,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(itemRef, {
          productId: itemId,
          title: item.title,
          unitPrice: item.unitPrice,
          currency: 'MYR',
          quantity: clampQuantity(item.quantity),
          size: item.size,
          color: item.color,
          imageUrl: item.imageUrl,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  clearGuestCart();
}

export async function updateCartItemQuantity(
  uid: string,
  itemId: string,
  nextQuantity: number,
): Promise<void> {
  const safeId = sanitizeId(itemId);
  const path = `users/${uid}/cart/${safeId}`;
  const itemRef = doc(db, 'users', uid, 'cart', safeId);

  try {
    if (nextQuantity <= 0) {
      await deleteDoc(itemRef);
      return;
    }
    await updateDoc(itemRef, {
      quantity: clampQuantity(nextQuantity),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeCartItem(uid: string, itemId: string): Promise<void> {
  const safeId = sanitizeId(itemId);
  const path = `users/${uid}/cart/${safeId}`;
  const itemRef = doc(db, 'users', uid, 'cart', safeId);

  try {
    await deleteDoc(itemRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
