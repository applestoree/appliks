import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';

const verifyToken = defineSecret('WHATSAPP_WEBHOOK_VERIFY_TOKEN');

export const whatsappWebhook = onRequest(
  { secrets: [verifyToken] },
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

    if (request.method === 'POST') {
      // TODO: verify X-Hub-Signature-256 and process WhatsApp events.
      response.sendStatus(200);
      return;
    }
    response.sendStatus(405);
  },
);
