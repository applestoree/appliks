import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { adminAuth } from '../firebase.js';

const accessToken = defineSecret('WHATSAPP_ACCESS_TOKEN');
const phoneNumberId = defineSecret('WHATSAPP_PHONE_NUMBER_ID');

export const sendMessage = onRequest(
  { secrets: [accessToken, phoneNumberId], cors: true },
  async (request, response) => {
    if (request.method !== 'POST') {
      response.status(405).json({ error: 'Method not allowed' });
      return;
    }

    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }
    try {
      await adminAuth.verifyIdToken(authHeader.slice(7));
    } catch {
      response.status(401).json({ error: 'Invalid authentication token' });
      return;
    }

    const body = (request.body ?? {}) as { to?: string; message?: string };
    const to = String(body.to ?? '').replace(/[^\d]/g, '');
    const message = String(body.message ?? '').trim().slice(0, 1000);
    if (!to || !message) {
      response.status(400).json({ error: 'Recipient phone and message are required.' });
      return;
    }

    const apiVersion = process.env.WHATSAPP_API_VERSION || 'v21.0';
    const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId.value()}/messages`;
    const metaResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken.value()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: message },
      }),
    });

    if (!metaResponse.ok) {
      response.status(502).json({ error: 'Failed to send WhatsApp message.' });
      return;
    }

    const data = (await metaResponse.json()) as { messages?: Array<{ id?: string }> };
    response.status(200).json({
      success: true,
      messageId: data.messages?.[0]?.id ?? null,
    });
  },
);
