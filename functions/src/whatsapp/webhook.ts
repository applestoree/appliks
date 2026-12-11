import crypto from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { adminDb } from '../firebase.js';

const verifyToken = defineSecret('WHATSAPP_WEBHOOK_VERIFY_TOKEN');
const appSecret = defineSecret('WHATSAPP_APP_SECRET');
const accessToken = defineSecret('WHATSAPP_ACCESS_TOKEN');
const phoneNumberId = defineSecret('WHATSAPP_PHONE_NUMBER_ID');

function verifyMetaSignature(rawBody: Buffer, signatureHeader: string | undefined, secret: string): boolean {
  if (!signatureHeader?.startsWith('sha256=')) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const received = signatureHeader.slice('sha256='.length);
  if (expected.length !== received.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(received, 'utf8'));
}

function normalizeWaPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  return digits ? `+${digits}` : '';
}

function extractOrderId(text: string): string | null {
  const match = text.match(/ord_[a-zA-Z0-9_-]{6,60}/);
  return match ? match[0] : null;
}

async function findOrderById(orderId: string) {
  const directSnap = await adminDb.collection('orders').doc(orderId).get();
  if (directSnap.exists) return directSnap;

  const guestSnap = await adminDb
    .collection('guest_orders')
    .where('orderId', '==', orderId)
    .limit(1)
    .get();
  return guestSnap.docs[0] ?? null;
}

async function dispatchOrderConfirmationFlow(toWaId: string, orderId: string, flowId: string) {
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v21.0';
  const flowToken = `${orderId}:${crypto.randomBytes(12).toString('hex')}`;
  const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId.value()}/messages`;

  await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken.value()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: toWaId,
      type: 'interactive',
      interactive: {
        type: 'flow',
        body: { text: `Confirm your pickup order ${orderId} at The Exchange TRX.` },
        action: {
          name: 'flow',
          parameters: {
            flow_message_version: '3',
            flow_token: flowToken,
            flow_id: flowId,
            flow_cta: 'Review Order',
          },
        },
      },
    }),
  });
}

export const whatsappWebhook = onRequest(
  { secrets: [verifyToken, appSecret, accessToken, phoneNumberId] },
  async (request, response) => {
    if (request.method === 'GET') {
      const mode = request.query['hub.mode'];
      const token = request.query['hub.verify_token'];
      const challenge = request.query['hub.challenge'];
      if (mode === 'subscribe' && token === verifyToken.value() && challenge) {
        response.status(200).send(challenge);
      } else {
        response.sendStatus(403);
      }
      return;
    }

    if (request.method !== 'POST') {
      response.sendStatus(405);
      return;
    }

    const rawBody = request.rawBody ?? Buffer.from(JSON.stringify(request.body ?? {}));
    const sig = request.headers['x-hub-signature-256'] as string | undefined;
    if (!verifyMetaSignature(rawBody, sig, appSecret.value())) {
      response.sendStatus(403);
      return;
    }

    const payload = (request.body ?? {}) as {
      entry?: Array<{
        changes?: Array<{
          value?: {
            messages?: Array<{
              id?: string;
              from?: string;
              type?: string;
              text?: { body?: string };
              interactive?: {
                type?: string;
                nfm_reply?: { response_json?: string };
              };
            }>;
          };
        }>;
      }>;
    };

    const messages =
      payload.entry?.flatMap((e) => e.changes?.flatMap((c) => c.value?.messages ?? []) ?? []) ?? [];

    for (const msg of messages) {
      if (!msg.id || !msg.from) continue;

      // Idempotency guard per Meta message ID
      const eventRef = adminDb.collection('whatsappWebhookEvents').doc(msg.id);
      const alreadyProcessed = await adminDb.runTransaction(async (tx) => {
        const snap = await tx.get(eventRef);
        if (snap.exists) return true;
        tx.set(eventRef, {
          from: msg.from,
          type: msg.type ?? 'unknown',
          processedAt: FieldValue.serverTimestamp(),
        });
        return false;
      });
      if (alreadyProcessed) continue;

      const senderPhone = normalizeWaPhone(msg.from);

      // Handle WhatsApp Flow completion (Accept / Reject) without inventory processing
      if (msg.type === 'interactive' && msg.interactive?.type === 'nfm_reply') {
        try {
          const parsed = JSON.parse(msg.interactive.nfm_reply?.response_json ?? '{}') as {
            order_id?: string;
            decision?: string;
          };
          const orderId = parsed.order_id;
          const decision = parsed.decision?.toLowerCase();
          if (orderId && (decision === 'accept' || decision === 'reject')) {
            const orderSnap = await findOrderById(orderId);
            if (orderSnap) {
              const orderData = orderSnap.data()!;
              if (orderData.customerPhone === senderPhone && orderData.orderStatus === 'pending') {
                await orderSnap.ref.update({
                  orderStatus: decision === 'accept' ? 'confirmed' : 'cancelled',
                  whatsappConfirmationStatus: decision === 'accept' ? 'confirmed' : 'rejected',
                  updatedAt: FieldValue.serverTimestamp(),
                });
              }
            }
          }
        } catch {
          // Ignore malformed interactive reply JSON safely.
        }
        continue;
      }

      // Handle incoming customer text containing Order ID
      const bodyText = msg.text?.body ?? '';
      const orderId = extractOrderId(bodyText);
      const flowId = process.env.WHATSAPP_FLOW_ID;
      if (orderId && flowId) {
        const orderSnap = await findOrderById(orderId);
        if (orderSnap) {
          const orderData = orderSnap.data()!;
          if (orderData.customerPhone === senderPhone && orderData.orderStatus === 'pending') {
            await dispatchOrderConfirmationFlow(msg.from, orderId, flowId);
          }
        }
      }
    }

    response.sendStatus(200);
  },
);
