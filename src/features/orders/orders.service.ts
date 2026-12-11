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
  guestToken: string;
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

interface StoredGuestOrderEntry {
  order: OrderRecord;
  items: OrderItemRecord[];
  idempotencyKey?: string;
}

export interface PlaceOrderParams {
  idempotencyKey: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  cartItems: CartItem[];
}

export interface PlaceOrderResult {
  orderId: string;
  guestToken: string;
  whatsappUrl: string;
}

const WHATSAPP_BUSINESS_NUMBER = '15554861783';
const GUEST_ORDERS_STORAGE_KEY = 'storefront_guest_orders_v1';
export const GUEST_ORDERS_EVENT = 'storefront:guest-orders-changed';

function emitGuestOrdersChange() {
  window.dispatchEvent(new Event(GUEST_ORDERS_EVENT));
}

export function buildWhatsAppOrderUrl(orderId: string): string {
  const message = `Hello, I would like to confirm my order.\n\nOrder ID: ${orderId}`;
  return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
}

function generateId(prefix: string, hexBytes = 10): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(hexBytes);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${prefix}${hex}`;
  }
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

function readStoredOrderEntries(): StoredGuestOrderEntry[] {
  try {
    const raw = window.localStorage.getItem(GUEST_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && entry.order && typeof entry.order.orderId === 'string')
      .map((entry) => ({
        order: {
          orderId: sanitizeId(String(entry.order.orderId)),
          guestToken: sanitizeId(String(entry.order.guestToken ?? '')),
          customerName: String(entry.order.customerName ?? ''),
          customerEmail: String(entry.order.customerEmail ?? ''),
          customerPhone: String(entry.order.customerPhone ?? ''),
          currency: 'MYR' as const,
          itemCount: Number(entry.order.itemCount ?? 0),
          subtotal: roundCurrency(Number(entry.order.subtotal ?? 0)),
          total: roundCurrency(Number(entry.order.total ?? 0)),
          orderStatus: (entry.order.orderStatus as OrderStatus) ?? 'pending',
          paymentMethod: (entry.order.paymentMethod as PaymentMethod) ?? 'cash',
          paymentStatus: String(entry.order.paymentStatus ?? 'unpaid'),
          paymentProofRef: String(entry.order.paymentProofRef ?? ''),
          fulfillmentMethod: 'pickup' as const,
          whatsappConfirmationStatus: String(
            entry.order.whatsappConfirmationStatus ?? 'awaiting_customer',
          ),
          createdAtMs: Number(entry.order.createdAtMs ?? 0),
        },
        items: Array.isArray(entry.items)
          ? entry.items.map((item: Partial<OrderItemRecord>) => ({
              id: sanitizeId(String(item.id ?? item.productId ?? '')),
              productId: sanitizeId(String(item.productId ?? item.id ?? '')),
              title: String(item.title ?? ''),
              size: String(item.size ?? ''),
              color: String(item.color ?? ''),
              imageUrl: String(item.imageUrl ?? ''),
              unitPrice: roundCurrency(Number(item.unitPrice ?? 0)),
              quantity: clampQuantity(Number(item.quantity ?? 1)),
              lineTotal: roundCurrency(Number(item.lineTotal ?? 0)),
            }))
          : [],
        idempotencyKey:
          typeof entry.idempotencyKey === 'string' ? entry.idempotencyKey : undefined,
      }));
  } catch {
    return [];
  }
}

function writeStoredOrderEntries(entries: StoredGuestOrderEntry[]): void {
  try {
    const trimmed = entries.slice(0, 50);
    window.localStorage.setItem(GUEST_ORDERS_STORAGE_KEY, JSON.stringify(trimmed));
    emitGuestOrdersChange();
  } catch {
    // Ignore storage quota errors safely.
  }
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

  const existingEntries = readStoredOrderEntries();
  if (params.idempotencyKey) {
    const duplicate = existingEntries.find(
      (entry) => entry.idempotencyKey && entry.idempotencyKey === params.idempotencyKey,
    );
    if (duplicate) {
      return {
        orderId: duplicate.order.orderId,
        guestToken: duplicate.order.guestToken,
        whatsappUrl: buildWhatsAppOrderUrl(duplicate.order.orderId),
      };
    }
  }

  // Revalidate catalog items and authoritative MYR prices against live catalog without stock limits.
  const catalog = await getProducts();
  const catalogById = new Map(catalog.map((product) => [product.id, product]));

  let itemCount = 0;
  let subtotal = 0;

  const validatedItems: OrderItemRecord[] = params.cartItems.map((entry) => {
    const freshProduct = catalogById.get(entry.productId);
    if (!freshProduct) {
      throw new Error(`Product "${entry.title}" is no longer available in the catalog.`);
    }
    const quantity = clampQuantity(entry.quantity);
    const unitPrice = roundCurrency(getEffectivePrice(freshProduct));
    const lineTotal = roundCurrency(unitPrice * quantity);
    itemCount += quantity;
    subtotal = roundCurrency(subtotal + lineTotal);

    const productId = sanitizeId(freshProduct.id);
    return {
      id: productId,
      productId,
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
  const guestToken = generateId('', 16);
  const whatsappUrl = buildWhatsAppOrderUrl(orderId);

  const order: OrderRecord = {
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
    createdAtMs: Date.now(),
  };

  writeStoredOrderEntries([
    {
      order,
      items: validatedItems,
      idempotencyKey: params.idempotencyKey,
    },
    ...existingEntries.filter((entry) => entry.order.orderId !== order.orderId),
  ]);

  return {
    orderId,
    guestToken,
    whatsappUrl,
  };
}

export function fetchLocalGuestOrders(): OrderRecord[] {
  return readStoredOrderEntries()
    .map((entry) => entry.order)
    .sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export function fetchOrderWithItems(params: {
  orderId: string;
  guestToken?: string | null;
}): { order: OrderRecord; items: OrderItemRecord[] } | null {
  const safeOrderId = sanitizeId(params.orderId);
  const safeToken = params.guestToken ? sanitizeId(params.guestToken) : null;

  const entry = readStoredOrderEntries().find((item) => item.order.orderId === safeOrderId);
  if (!entry) return null;

  if (safeToken && entry.order.guestToken && entry.order.guestToken !== safeToken) {
    return null;
  }

  return {
    order: entry.order,
    items: entry.items,
  };
}

export function cancelCustomerOrder(params: {
  orderId: string;
  guestToken?: string | null;
}): void {
  const safeOrderId = sanitizeId(params.orderId);
  const safeToken = params.guestToken ? sanitizeId(params.guestToken) : null;
  const entries = readStoredOrderEntries();

  const updated = entries.map((entry) => {
    if (entry.order.orderId !== safeOrderId) return entry;
    if (safeToken && entry.order.guestToken && entry.order.guestToken !== safeToken) {
      throw new Error('Order access code does not match.');
    }
    if (entry.order.orderStatus !== 'pending') {
      throw new Error('Only pending orders can be cancelled.');
    }
    return {
      ...entry,
      order: {
        ...entry.order,
        orderStatus: 'cancelled' as const,
      },
    };
  });

  writeStoredOrderEntries(updated);
}

export function submitOrderPaymentProof(params: {
  orderId: string;
  guestToken?: string | null;
  proofReference: string;
}): void {
  const cleanRef = clampString(params.proofReference, 500);
  if (cleanRef.length < 3) {
    throw new Error('Please enter a payment reference or transfer note (at least 3 characters).');
  }

  const safeOrderId = sanitizeId(params.orderId);
  const safeToken = params.guestToken ? sanitizeId(params.guestToken) : null;
  const entries = readStoredOrderEntries();

  let found = false;
  const updated = entries.map((entry) => {
    if (entry.order.orderId !== safeOrderId) return entry;
    if (safeToken && entry.order.guestToken && entry.order.guestToken !== safeToken) {
      throw new Error('Order access code does not match.');
    }
    found = true;
    return {
      ...entry,
      order: {
        ...entry.order,
        paymentProofRef: cleanRef,
        paymentStatus: 'proof_submitted',
      },
    };
  });

  if (!found) {
    throw new Error('Order not found in this browser.');
  }

  writeStoredOrderEntries(updated);
}
