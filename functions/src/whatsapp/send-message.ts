import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';

const accessToken = defineSecret('WHATSAPP_ACCESS_TOKEN');
const phoneNumberId = defineSecret('WHATSAPP_PHONE_NUMBER_ID');

export const sendMessage = onRequest(
  { secrets: [accessToken, phoneNumberId], cors: true },
  async (request, response) => {
    if (request.method !== 'POST') {
      response.status(405).json({ error: 'Method not allowed' });
      return;
    }

    // Add authenticated caller and validated recipient/message before enabling sends.
    response.status(501).json({ error: 'WhatsApp sending is not configured yet.' });
  },
);
