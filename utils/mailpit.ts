import { expect, type APIRequestContext } from '@playwright/test';

/** Boîte de réception de test (Mailpit, démarré par `npm run db:up` côté API). */
const MAILPIT_URL = process.env.MAILPIT_URL ?? 'http://localhost:8026';

interface Address {
  Address: string;
}

export interface ReceivedMail {
  Subject: string;
  To: Address[];
  ReplyTo: Address[];
  Text: string;
}

/** Attend l'e-mail qui contient ce texte (unique par test) et renvoie son contenu. */
export async function waitForMail(request: APIRequestContext, text: string): Promise<ReceivedMail> {
  let id = '';
  await expect
    .poll(
      async () => {
        const res = await request.get(`${MAILPIT_URL}/api/v1/search`, {
          params: { query: `"${text}"` },
        });
        const { messages } = (await res.json()) as { messages: { ID: string }[] };
        id = messages[0]?.ID ?? '';
        return messages.length;
      },
      { message: 'un seul e-mail reçu dans Mailpit', timeout: 10_000 },
    )
    .toBe(1);
  const mail = await request.get(`${MAILPIT_URL}/api/v1/message/${id}`);
  return (await mail.json()) as ReceivedMail;
}
