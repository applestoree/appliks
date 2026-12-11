import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';
import {
  BLUEPRINT_LIMITS,
  clampQuantity,
  clampString,
  normalizeE164Phone,
  roundCurrency,
  sanitizeId,
} from '../../lib/validation';
import type { CartItem } from '../cart/cart.service';
import { getProducts } from '../catalog/catalog.service';
import { getEffectivePrice } from '../catalog/catalog.utils';

export type PaymentMethod = 'cash' | 'bank_transfer' | 'duitnow_qr';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export interface OrderRecord {
  orderId: string;
  guestToken?: string;
  customerUid: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  currency: 'MYR';
  itemCount: number;
  subtotal: number;
  total: number;
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  paymentProofRef: string;
  fulfillmentMethod: 'pickup';
  whatsappConfirmationStatus: string;
  createdAtMs: number;
}

export interface OrderItemRecord {
  id: string;
  productId: string;
  title: string;
  size: string;
  color: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface StoredGuestOrderRef {
  orderId: string;
  guestToken: string;
  createdAtMs: number;
}

export interface PlaceOrderParams {
  uid: string | null;
  idempotencyKey: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  cartItems: CartItem[];
}

export interface PlaceOrderResult {
  orderId: string;
  guestToken: string | null;
  whatsappUrl: string;
}

const WHATSAPP_BUSINESS_NUMBER = '15554861783';
const GUEST_ORDERS_STORAGE_KEY = 'storefront_guest_orders_v1';

export function buildWhatsAppOrderUrl(orderId: string): string {
  const message = `Hello, I would like to confirm my order.\n\nOrder ID: ${orderId}`;
  return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function readStoredGuestOrderRefs(): StoredGuestOrderRef[] {
  try {
    const raw = window.localStorage.getItem(GUEST_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.orderId === 'string' && typeof item.guestToken === 'string')
      .map((item) => ({
        orderId: sanitizeId(String(item.orderId)),
        guestToken: sanitizeId(String(item.guestToken)),
        createdAtMs: Number(item.createdAtMs ?? 0),
      }));
  } catch {
    return [];
  }
}

export function saveStoredGuestOrderRef(ref: StoredGuestOrderRef): void {
  try {
    const existing = readStoredGuestOrderRefs().filter((item) => item.orderId !== ref.orderId);
    const next = [ref, ...existing].slice(0, 20);
    window.localStorage.setItem(GUEST_ORDERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors safely.
  }
}

function generateId(prefix: string, hexBytes = 12): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(hexBytes);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${prefix}${hex}`;
  }
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

function mapOrderDoc(
  docId: string,
  data: Record<string, unknown>,
  guestToken?: string,
): OrderRecord {
  const createdAt = data.createdAt as Timestamp | undefined;
  return {
    orderId: String(data.orderId ?? docId),
    guestToken,
    customerUid: data.customerUid ? String(data.customerUid) : null,
    customerName: String(data.customerName ?? ''),
    customerEmail: String(data.customerEmail ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    currency: 'MYR',
    itemCount: Number(data.itemCount ?? 0),
    subtotal: Number(data.subtotal ?? 0),
    total: Number(data.total ?? 0),
    orderStatus: (data.orderStatus as OrderStatus) ?? 'pending',
    paymentMethod: (data.paymentMethod as PaymentMethod) ?? 'cash',
    paymentStatus: String(data.paymentStatus ?? 'unpaid'),
    paymentProofRef: String(data.paymentProofRef ?? ''),
    fulfillmentMethod: 'pickup',
    whatsappConfirmationStatus: String(data.whatsappConfirmationStatus ?? 'awaiting_customer'),
    createdAtMs: createdAt?.toMillis?.() ?? 0,
  };
}

export async function placeValidatedOrder(params: PlaceOrderParams): Promise<PlaceOrderResult> {
  if (params.cartItems.length === 0) {
    throw new Error('Your bag is empty.');
  }

  const customerName = clampString(params.customerName, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX_LENGTH);
  const customerEmail = clampString(params.customerEmail, BLUEPRINT_LIMITS.EMAIL_MAX_LENGTH);
  const customerPhone = clampString(
    normalizeE164Phone(params.customerPhone),
    BLUEPRINT_LIMITS.PHONE_MAX_LENGTH,
  );

  if (!customerName) {
    throw new Error('Full name is required.');
  }
  if (!BLUEPRINT_LIMITS.EMAIL_PATTERN.test(customerEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!BLUEPRINT_LIMITS.REQUIRED_PHONE_PATTERN.test(customerPhone)) {
    throw new Error('WhatsApp phone number must follow E.164 format (e.g. +60123456789).');
  }

  const createOrderEndpoint = import.meta.env.VITE_CREATE_ORDER_URL as string | undefined;
  if (createOrderEndpoint) {
    const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : null;
    const response = await fetch(createOrderEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      },
      body: JSON.stringify({
        idempotencyKey: params.idempotencyKey,
        customerName,
        customerEmail,
        customerPhone,
        paymentMethod: params.paymentMethod,
        items: params.cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          size: item.size || undefined,
          color: item.color || undefined,
        })),
      }),
    });
    if (!response.ok) {
      const errBody = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(errBody.error || `Order creation failed (HTTP ${response.status}).`);
    }
    const result = (await response.json()) as {
      orderId: string;
      guestToken: string | null;
      whatsappUrl: string;
    };
    if (result.guestToken) {
      saveStoredGuestOrderRef({
        orderId: result.orderId,
        guestToken: result.guestToken,
        createdAtMs: Date.now(),
      });
    }
    return result;
  }

  // Revalidate catalog items and authoritative MYR prices directly against live Supabase catalog.
  const catalog = await getProducts();
  const catalogById = new Map(catalog.map((product) => [product.id, product]));

  let itemCount = 0;
  let subtotal = 0;

  const validatedItems = params.cartItems.map((entry) => {
    const freshProduct = catalogById.get(entry.productId);
    if (!freshProduct) {
      throw new Error(`Product "${entry.title}" is no longer available in the catalog.`);
    }
    const quantity = clampQuantity(entry.quantity);
    const unitPrice = roundCurrency(getEffectivePrice(freshProduct));
    const lineTotal = roundCurrency(unitPrice * quantity);
    itemCount += quantity;
    subtotal = roundCurrency(subtotal + lineTotal);

    return {
      cartDocId: entry.id,
      productId: sanitizeId(freshProduct.id),
      title: clampString(freshProduct.title, BLUEPRINT_LIMITS.TITLE_MAX_LENGTH) || 'Product',
      size: clampString(freshProduct.size, BLUEPRINT_LIMITS.VARIANT_MAX_LENGTH),
      color: clampString(freshProduct.color, BLUEPRINT_LIMITS.VARIANT_MAX_LENGTH),
      imageUrl: clampString(freshProduct.image_link, BLUEPRINT_LIMITS.IMAGE_URL_MAX_LENGTH),
      unitPrice,
      quantity,
      lineTotal,
    };
  });

  const orderId = generateId('ord_', 10);
  const batch = writeBatch(db);

  if (params.uid) {
    const orderPath = `orders/${orderId}`;
    const orderRef = doc(db, 'orders', orderId);

    batch.set(orderRef, {
      orderId,
      customerUid: params.uid,
      customerName,
      customerEmail,
      customerPhone,
      currency: 'MYR',
      itemCount,
      subtotal,
      total: subtotal,
      orderStatus: 'pending',
      paymentMethod: params.paymentMethod,
      paymentStatus: 'unpaid',
      paymentProofRef: '',
      fulfillmentMethod: 'pickup',
      whatsappConfirmationStatus: 'awaiting_customer',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const item of validatedItems) {
      const itemRef = doc(db, 'orders', orderId, 'items', item.productId);
      batch.set(itemRef, {
        orderId,
        customerUid: params.uid,
        productId: item.productId,
        title: item.title,
        size: item.size,
        color: item.color,
        imageUrl: item.imageUrl,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
        createdAt: serverTimestamp(),
      });
      batch.delete(doc(db, 'users', params.uid, 'cart', item.cartDocId));
    }

    try {
      await batch.commit();
      return {
        orderId,
        guestToken: null,
        whatsappUrl: buildWhatsAppOrderUrl(orderId),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, orderPath);
    }
  }

  // Guest checkout path secured by unguessable 128-bit guestToken
  const guestToken = generateId('', 16);
  const orderKey = `${orderId}__${guestToken}`;
  const guestPath = `guest_orders/${orderKey}`;
  const guestOrderRef = doc(db, 'guest_orders', orderKey);

  batch.set(guestOrderRef, {
    orderId,
    guestToken,
    customerName,
    customerEmail,
    customerPhone,
    currency: 'MYR',
    itemCount,
    subtotal,
    total: subtotal,
    orderStatus: 'pending',
    paymentMethod: params.paymentMethod,
    paymentStatus: 'unpaid',
    paymentProofRef: '',
    fulfillmentMethod: 'pickup',
    whatsappConfirmationStatus: 'awaiting_customer',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  for (const item of validatedItems) {
    const itemRef = doc(db, 'guest_orders', orderKey, 'items', item.productId);
    batch.set(itemRef, {
      orderKey,
      orderId,
      productId: item.productId,
      title: item.title,
      size: item.size,
      color: item.color,
      imageUrl: item.imageUrl,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    saveStoredGuestOrderRef({
      orderId,
      guestToken,
      createdAtMs: Date.now(),
    });
    return {
      orderId,
      guestToken,
      whatsappUrl: buildWhatsAppOrderUrl(orderId),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, guestPath);
  }
}

export function subscribeToOrders(
  uid: string,
  onOrders: (orders: OrderRecord[]) => void,
  onError: (error: Error) => void,
) {
  const path = 'orders';
  const q = query(collection(db, 'orders'), where('customerUid', '==', uid), limit(25));

  return onSnapshot(
    q,
    (snapshot) => {
      const records = snapshot.docs.map((docSnap) => mapOrderDoc(docSnap.id, docSnap.data()));
      records.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onOrders(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error('Failed to load orders.'));
      }
    },
  );
}

export async function fetchAuthorizedGuestOrders(): Promise<OrderRecord[]> {
  const refs = readStoredGuestOrderRefs();
  const loaded: OrderRecord[] = [];
  for (const ref of refs) {
    const orderKey = `${sanitizeId(ref.orderId)}__${sanitizeId(ref.guestToken)}`;
    if (orderKey.length < 40) continue;
    try {
      const snap = await getDoc(doc(db, 'guest_orders', orderKey));
      if (snap.exists()) {
        loaded.push(mapOrderDoc(ref.orderId, snap.data(), ref.guestToken));
      }
    } catch {
      // Skip invalid or inaccessible guest references.
    }
  }
  loaded.sort((a, b) => b.createdAtMs - a.createdAtMs);
  return loaded;
}

export async function fetchOrderWithItems(params: {
  orderId: string;
  uid: string | null;
  guestToken?: string | null;
}): Promise<{ order: OrderRecord; items: OrderItemRecord[] } | null> {
  const safeOrderId = sanitizeId(params.orderId);

  if (params.guestToken) {
    const safeToken = sanitizeId(params.guestToken);
    const orderKey = `${safeOrderId}__${safeToken}`;
    const path = `guest_orders/${orderKey}`;
    try {
      const snap = await getDoc(doc(db, 'guest_orders', orderKey));
      if (!snap.exists()) return null;
      const itemsSnap = await getDocs(query(collection(db, 'guest_orders', orderKey, 'items'), limit(50)));
      const items: OrderItemRecord[] = itemsSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          productId: String(data.productId ?? d.id),
          title: String(data.title ?? ''),
          size: String(data.size ?? ''),
          color: String(data.color ?? ''),
          imageUrl: String(data.imageUrl ?? ''),
          unitPrice: Number(data.unitPrice ?? 0),
          quantity: Number(data.quantity ?? 1),
          lineTotal: Number(data.lineTotal ?? 0),
        };
      });
      return {
        order: mapOrderDoc(safeOrderId, snap.data(), safeToken),
        items,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  if (!params.uid) {
    return null;
  }

  const path = `orders/${safeOrderId}`;
  try {
    const snap = await getDoc(doc(db, 'orders', safeOrderId));
    if (!snap.exists()) return null;
    const itemsSnap = await getDocs(
      query(
        collection(db, 'orders', safeOrderId, 'items'),
        where('customerUid', '==', params.uid),
        limit(50),
      ),
    );
    const items: OrderItemRecord[] = itemsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        productId: String(data.productId ?? d.id),
        title: String(data.title ?? ''),
        size: String(data.size ?? ''),
        color: String(data.color ?? ''),
        imageUrl: String(data.imageUrl ?? ''),
        unitPrice: Number(data.unitPrice ?? 0),
        quantity: Number(data.quantity ?? 1),
        lineTotal: Number(data.lineTotal ?? 0),
      };
    });
    return {
      order: mapOrderDoc(safeOrderId, snap.data()),
      items,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function cancelCustomerOrder(params: {
  orderId: string;
  guestToken?: string | null;
}): Promise<void> {
  const safeOrderId = sanitizeId(params.orderId);
  if (params.guestToken) {
    const orderKey = `${safeOrderId}__${sanitizeId(params.guestToken)}`;
    const path = `guest_orders/${orderKey}`;
    try {
      await updateDoc(doc(db, 'guest_orders', orderKey), {
        orderStatus: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const path = `orders/${safeOrderId}`;
  try {
    await updateDoc(doc(db, 'orders', safeOrderId), {
      orderStatus: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitOrderPaymentProof(params: {
  orderId: string;
  guestToken?: string | null;
  proofReference: string;
}): Promise<void> {
  const cleanRef = clampString(params.proofReference, 500);
  if (cleanRef.length < 3) {
    throw new Error('Please enter a payment reference or transfer note (at least 3 characters).');
  }

  const safeOrderId = sanitizeId(params.orderId);
  if (params.guestToken) {
    const orderKey = `${safeOrderId}__${sanitizeId(params.guestToken)}`;
    const path = `guest_orders/${orderKey}`;
    try {
      await updateDoc(doc(db, 'guest_orders', orderKey), {
        paymentProofRef: cleanRef,
        paymentStatus: 'proof_submitted',
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const path = `orders/${safeOrderId}`;
  try {
    await updateDoc(doc(db, 'orders', safeOrderId), {
      paymentProofRef: cleanRef,
      paymentStatus: 'proof_submitted',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
