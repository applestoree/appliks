/** Calls the trusted Firebase backend; WhatsApp credentials stay server-side. */
export async function sendWhatsAppMessage(message: string): Promise<void> {
  const endpoint = import.meta.env.VITE_WHATSAPP_SEND_MESSAGE_URL as string | undefined;
  if (!endpoint) throw new Error('Endpoint backend WhatsApp belum dikonfigurasi.');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  if (!response.ok) throw new Error('Pesan WhatsApp gagal dikirim.');
}
