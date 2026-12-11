import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BLUEPRINT_LIMITS,
  clampQuantity,
  clampString,
  roundCurrency,
  sanitizeId,
} from '../../lib/validation';
import type { Product } from '../catalog/catalog.types';
import { getEffectivePrice } from '../catalog/catalog.utils';
import {
  clearGuestCart,
  readGuestCart,
  writeGuestCart,
  type CartItem,
} from './cart.service';

const GUEST_CART_EVENT = 'storefront:guest-cart-changed';

function emitGuestCartChange() {
  window.dispatchEvent(new Event(GUEST_CART_EVENT));
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => readGuestCart());

  useEffect(() => {
    const handleSync = () => setItems(readGuestCart());
    window.addEventListener(GUEST_CART_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(GUEST_CART_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const addItem = useCallback(async (product: Product, quantity = 1) => {
    const itemId = sanitizeId(product.id);
    const current = readGuestCart();
    const existingIndex = current.findIndex((entry) => entry.id === itemId);
    const unitPrice = roundCurrency(getEffectivePrice(product));
    const title = clampString(product.title, BLUEPRINT_LIMITS.TITLE_MAX_LENGTH) || 'Product';
    const size = clampString(product.size, BLUEPRINT_LIMITS.VARIANT_MAX_LENGTH);
    const color = clampString(product.color, BLUEPRINT_LIMITS.VARIANT_MAX_LENGTH);
    const imageUrl = clampString(product.image_link, BLUEPRINT_LIMITS.IMAGE_URL_MAX_LENGTH);
    const safeAdd = clampQuantity(quantity);

    if (existingIndex >= 0) {
      current[existingIndex] = {
        ...current[existingIndex],
        title,
        unitPrice,
        quantity: clampQuantity(current[existingIndex].quantity + safeAdd),
        size,
        color,
        imageUrl,
      };
    } else {
      current.push({
        id: itemId,
        productId: itemId,
        title,
        unitPrice,
        currency: 'MYR',
        quantity: safeAdd,
        size,
        color,
        imageUrl,
      });
    }
    writeGuestCart(current);
    setItems(current);
    emitGuestCartChange();
  }, []);

  const setQuantity = useCallback(async (itemId: string, quantity: number) => {
    const safeId = sanitizeId(itemId);
    const current = readGuestCart();
    const next =
      quantity <= 0
        ? current.filter((item) => item.id !== safeId)
        : current.map((item) =>
            item.id === safeId ? { ...item, quantity: clampQuantity(quantity) } : item,
          );
    writeGuestCart(next);
    setItems(next);
    emitGuestCartChange();
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    const safeId = sanitizeId(itemId);
    const next = readGuestCart().filter((item) => item.id !== safeId);
    writeGuestCart(next);
    setItems(next);
    emitGuestCartChange();
  }, []);

  const clearLocalGuestCart = useCallback(() => {
    clearGuestCart();
    setItems([]);
    emitGuestCartChange();
  }, []);

  const subtotal = useMemo(
    () => roundCurrency(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)),
    [items],
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  return {
    items,
    loading: false,
    error: null as string | null,
    subtotal,
    itemCount,
    addItem,
    setQuantity,
    removeItem,
    clearLocalGuestCart,
  };
}
