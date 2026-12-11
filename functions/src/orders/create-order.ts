import crypto from 'node:crypto';
import { onRequest } from 'firebase-functions/v2/https';
import { FieldValue } from 'firebase-admin/firestore';
import { adminAuth, adminDb } from '../firebase.js';
import { fetchAuthoritativeCatalog, resolveUnitPrice } from '../catalog/supabase-catalog.js';

interface RequestedOrderItem {
  productId: string;
  quantity: number;
  size?: string;
  color?: string;
}

interface CreateOrderBody {
  idempotencyKey?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  paymentMethod?: 'cash' | 'bank_transfer' | 'duitnow_qr';
  items?: RequestedOrderItem[];
}

const E164_REGEX = /^\+[1-9]\d{6,14}$/;
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const VALID_PAYMENT_METHODS = new Set(['cash', 'bank_transfer', 'duitnow_qr']);
const WHATSAPP_NUMBER = process.env.WHATSAPP_BUSINESS_NUMBER || '15554861783';

export const createOrder = onRequest({ cors: true }, async (request, response) => {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = (request.body ?? {}) as CreateOrderBody;
  const customerName = String(body.customerName ?? '').trim().slice(0, 120);
  const customerEmail = String(body.customerEmail ?? '').trim().slice(0, 254);
  const customerPhone = String(body.customerPhone ?? '').trim().slice(0, 20);
  const paymentMethod = body.paymentMethod;
  const requestedItems = Array.isArray(body.items) ? body.items : [];

  if (!customerName) {
    response.status(400).json({ error: 'Customer name is required.' });
    return;
  }
  if (!EMAIL_REGEX.test(customerEmail)) {
    response.status(400).json({ error: 'Valid customer email is required.' });
    return;
  }
  if (!E164_REGEX.test(customerPhone)) {
    response.status(400).json({ error: 'Valid E.164 WhatsApp phone number is required.' });
    return;
  }
  if (!paymentMethod || !VALID_PAYMENT_METHODS.has(paymentMethod)) {
    response.status(400).json({ error: 'Invalid payment method.' });
    return;
  }
  if (requestedItems.length === 0 || requestedItems.length > 50) {
    response.status(400).json({ error: 'Order must contain between 1 and 50 items.' });
    return;
  }

  let customerUid: string | null = null;
  const authHeader = request.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    try {
      const decoded = await adminAuth.verifyIdToken(authHeader.slice(7));
      customerUid = decoded.uid;
    } catch {
      response.status(401).json({ error: 'Invalid authentication token.' });
      return;
    }
  }

  const idempotencyKey = typeof body.idempotencyKey === 'string'
    ? body.idempotencyKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80)
    : '';
  if (idempotencyKey) {
    const existingKeySnap = await adminDb.collection('idempotencyKeys').doc(idempotencyKey).get();
    if (existingKeySnap.exists) {
      const existingData = existingKeySnap.data()!;
      response.status(200).json({
        orderId: existingData.orderId,
        guestToken: existingData.guestToken ?? null,
        whatsappUrl: existingData.whatsappUrl,
        deduplicated: true,
      });
      return;
    }
  }

  const catalog = await fetchAuthoritativeCatalog();
  const byId = new Map(catalog.map((product) => [product.id, product]));

  let itemCount = 0;
  let subtotal = 0;

  const validatedItems = requestedItems.map((entry) => {
    const product = byId.get(String(entry.productId ?? ''));
    if (!product) {
      throw new Error(`Unknown product ID: ${String(entry.productId ?? '')}`);
    }
    const quantity = Number(entry.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new Error(`Invalid quantity for product ${product.id}`);
    }
    if (entry.size && product.size && entry.size !== product.size) {
      throw new Error(`Invalid size variant for product ${product.id}`);
    }
    if (entry.color && product.color && entry.color !== product.color) {
      throw new Error(`Invalid color variant for product ${product.id}`);
    }
    const unitPrice = resolveUnitPrice(product);
    const lineTotal = Math.round(unitPrice * quantity * 100) / 100;
    itemCount += quantity;
    subtotal = Math.round((subtotal + lineTotal) * 100) / 100;

    return {
      productId: product.id,
      title: product.title.slice(0, 200),
      size: (entry.size ?? product.size ?? '').slice(0, 40),
      color: (entry.color ?? product.color ?? '').slice(0, 40),
      imageUrl: (product.image_link ?? '').slice(0, 1000),
      unitPrice,
      quantity,
      lineTotal,
    };
  });

  const orderId = `ord_${crypto.randomBytes(10).toString('hex')}`;
  const guestToken = customerUid ? null : crypto.randomBytes(16).toString('hex');
  const orderKey = guestToken ? `${orderId}__${guestToken}` : orderId;
  const collectionName = customerUid ? 'orders' : 'guest_orders';
  const orderRef = adminDb.collection(collectionName).doc(orderKey);

  const batch = adminDb.batch();
  const baseOrder = {
    orderId,
    customerName,
    customerEmail,
    customerPhone,
    currency: 'MYR',
    itemCount,
    subtotal,
    total: subtotal,
    orderStatus: 'pending',
    paymentMethod,
    paymentStatus: 'unpaid',
    paymentProofRef: '',
    fulfillmentMethod: 'pickup',
    whatsappConfirmationStatus: 'awaiting_customer',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  batch.set(
    orderRef,
    customerUid ? { ...baseOrder, customerUid } : { ...baseOrder, guestToken },
  );

  for (const item of validatedItems) {
    const itemRef = orderRef.collection('items').doc(item.productId);
    batch.set(
      itemRef,
      customerUid
        ? { ...item, orderId, customerUid, createdAt: FieldValue.serverTimestamp() }
        : { ...item, orderKey, orderId, createdAt: FieldValue.serverTimestamp() },
    );
  }

  const whatsappText = `Hello, I would like to confirm my order.\n\nOrder ID: ${orderId}`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`;

  if (idempotencyKey) {
    batch.set(adminDb.collection('idempotencyKeys').doc(idempotencyKey), {
      orderId,
      guestToken,
      whatsappUrl,
      createdAt: FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();

  response.status(201).json({
    orderId,
    guestToken,
    whatsappUrl,
    subtotal,
    total: subtotal,
    currency: 'MYR',
  });
});
