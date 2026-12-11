import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { adminDb } from '../firebase.js';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

async function cancelExpiredInCollection(collectionName: 'orders' | 'guest_orders') {
  const cutoff = Timestamp.fromMillis(Date.now() - TWENTY_FOUR_HOURS_MS);
  const snapshot = await adminDb
    .collection(collectionName)
    .where('orderStatus', '==', 'ready_for_pickup')
    .where('readyForPickupAt', '<=', cutoff)
    .limit(100)
    .get();

  for (const docSnap of snapshot.docs) {
    await adminDb.runTransaction(async (tx) => {
      const freshSnap = await tx.get(docSnap.ref);
      if (!freshSnap.exists) return;
      const data = freshSnap.data()!;
      if (data.orderStatus === 'completed' || data.orderStatus !== 'ready_for_pickup') {
        return;
      }
      const readyAt = data.readyForPickupAt as Timestamp | undefined;
      if (!readyAt || readyAt.toMillis() > cutoff.toMillis()) {
        return;
      }

      // Preserve payment history; never auto-refund paid orders.
      tx.update(docSnap.ref, {
        orderStatus: 'cancelled',
        cancellationReason: 'pickup_timeout',
        cancelledAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });
  }
}

export const pickupTimeout = onSchedule('every 60 minutes', async () => {
  await cancelExpiredInCollection('orders');
  await cancelExpiredInCollection('guest_orders');
});
