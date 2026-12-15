import { expect, test } from '@playwright/test';

test.describe('Contact (API)', () => {
  // Une seule requête : l'API limite /contact à 5 par heure et par IP, refus compris.
  test('POST /contact explique en français ce qui manque (400)', async ({ request }) => {
    const res = await request.post('contact', {
      data: { name: 'Alice Martin', email: 'pas-un-email', subject: 'rgpd', message: 'Court' },
    });
    test.skip(res.status() === 429, 'Rate limit /contact atteint (5/h) - relancer plus tard');

    expect(res.status()).toBe(400);
    const { message } = (await res.json()) as { message: string[] };
    expect(message).toContain('Indiquez une adresse e-mail valide.');
    expect(message).toContain('Votre message doit contenir entre 10 et 5000 caractères.');
  });
});
