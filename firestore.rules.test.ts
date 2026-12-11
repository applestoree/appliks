/**
 * Adversarial Security Rules Specification Tests ("Dirty Dozen")
 *
 * Run against Firebase Firestore Emulator with @firebase/rules-unit-testing when verifying locally.
 * Every case below is designed to fail with PERMISSION_DENIED under firestore.rules.
 */

export interface DirtyDozenCase {
  id: string;
  description: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    description: 'Identity spoofing: create another user profile',
    collectionPath: 'users/victim_uid',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      uid: 'victim_uid',
      displayName: 'Attacker',
      email: 'attacker@example.com',
      phone: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'Email spoofing: write without email_verified == true',
    collectionPath: 'users/attacker_uid',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: false },
    payload: {
      uid: 'attacker_uid',
      displayName: 'Unverified',
      email: 'attacker@example.com',
      phone: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    description: 'Shadow update: ghost RBAC field isAdmin on user profile',
    collectionPath: 'users/attacker_uid',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      uid: 'attacker_uid',
      displayName: 'Attacker',
      email: 'attacker@example.com',
      phone: '',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'Orphaned cart item when parent user doc is missing',
    collectionPath: 'users/attacker_uid/cart/item_1',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      productId: 'prod_1',
      title: 'Item',
      unitPrice: 100,
      currency: 'MYR',
      quantity: 1,
      size: '',
      color: '',
      imageUrl: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'Cart value poisoning: negative unitPrice and wrong currency',
    collectionPath: 'users/attacker_uid/cart/item_1',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      productId: 'prod_1',
      title: 'Item',
      unitPrice: -50,
      currency: 'USD',
      quantity: 1,
      size: '',
      color: '',
      imageUrl: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'State shortcutting: create order already marked paid/completed',
    collectionPath: 'orders/ord_1',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      orderId: 'ord_1',
      customerUid: 'attacker_uid',
      customerName: 'Attacker',
      customerEmail: 'attacker@example.com',
      customerPhone: '+60123456789',
      currency: 'MYR',
      itemCount: 1,
      subtotal: 100,
      total: 100,
      orderStatus: 'completed',
      paymentMethod: 'cash',
      paymentStatus: 'paid',
      fulfillmentMethod: 'pickup',
      whatsappConfirmationStatus: 'confirmed',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Forged customerUid on order creation',
    collectionPath: 'orders/ord_2',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      orderId: 'ord_2',
      customerUid: 'victim_uid',
      customerName: 'Attacker',
      customerEmail: 'attacker@example.com',
      customerPhone: '+60123456789',
      currency: 'MYR',
      itemCount: 1,
      subtotal: 100,
      total: 100,
      orderStatus: 'pending',
      paymentMethod: 'cash',
      paymentStatus: 'unpaid',
      fulfillmentMethod: 'pickup',
      whatsappConfirmationStatus: 'awaiting_customer',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'Update-gap attempt: tamper order total or paymentStatus',
    collectionPath: 'orders/ord_1',
    operation: 'update',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      total: 0,
      paymentStatus: 'paid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Terminal state resurrection: transition cancelled order back to pending',
    collectionPath: 'orders/ord_cancelled',
    operation: 'update',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      orderStatus: 'pending',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'Orphaned order line item without existing parent order',
    collectionPath: 'orders/missing_order/items/item_1',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      orderId: 'missing_order',
      customerUid: 'attacker_uid',
      productId: 'prod_1',
      title: 'Orphan Item',
      size: '',
      color: '',
      imageUrl: '',
      unitPrice: 100,
      quantity: 1,
      lineTotal: 100,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Path variable ID poisoning with oversized/invalid characters',
    collectionPath: `orders/${'a'.repeat(200)}`,
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'PII scraping: list users collection or read another user profile',
    collectionPath: 'users',
    operation: 'list',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
