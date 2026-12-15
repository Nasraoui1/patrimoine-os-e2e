import { randomUUID } from 'node:crypto';
import { expect, test } from '../fixtures';
import { LegalPage } from '../pages/LegalPage';
import { waitForMail } from '../../utils/mailpit';
import { uniqueEmail } from '../../utils/test-data';

const CONTACT_ROUTE = '**/api/v1/contact';

test.describe('Formulaire de contact (UI)', () => {
  let legal: LegalPage;

  test.beforeEach(async ({ page }) => {
    legal = new LegalPage(page);
    await legal.goto('/contact');
  });

  test("le message arrive par e-mail à l'équipe", async ({ page, request }) => {
    const email = uniqueEmail('contact');
    const reference = `ref-${randomUUID()}`;
    await legal.fillContactForm({
      name: 'Alice Martin',
      email,
      message: `Je souhaite obtenir une copie de mes données. ${reference}`,
    });
    await legal.subjectSelect.selectOption('rgpd');

    const response = page.waitForResponse(
      (res) => res.url().endsWith('/contact') && res.request().method() === 'POST',
    );
    await legal.submitButton.click();
    test.skip(
      (await response).status() === 429,
      'Rate limit /contact atteint (5/h) - relancer plus tard',
    );

    await expect(legal.successTitle).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();

    const mail = await waitForMail(request, reference);
    expect(mail.Subject).toBe('Contact - Exercice des droits RGPD');
    expect(mail.Text).toContain('Alice Martin');
    // « Répondre » doit écrire au visiteur, pas à l'adresse d'envoi du service.
    expect(mail.ReplyTo.map((a) => a.Address)).toEqual([email]);
  });

  test("n'annonce pas de succès et garde le texte si l'API est injoignable", async ({ page }) => {
    await page.route(CONTACT_ROUTE, (route) => route.abort());
    const message = 'Ce texte ne doit pas être perdu.';
    await legal.fillContactForm({ name: 'Alice Martin', email: uniqueEmail('contact'), message });
    await legal.submitButton.click();

    await expect(legal.errorAlert).toContainText('Serveur injoignable');
    await expect(legal.successTitle).toBeHidden();
    await expect(legal.messageInput).toHaveValue(message);

    // Le même message peut repartir sans être ressaisi.
    await expect(legal.submitButton).toBeEnabled();
  });

  test("n'envoie rien tant que le formulaire est incomplet", async ({ page }) => {
    let requests = 0;
    await page.route(CONTACT_ROUTE, (route) => {
      requests += 1;
      return route.abort();
    });
    await legal.nameInput.fill('Alice Martin');
    await legal.submitButton.click();

    await expect(legal.emailInput).toBeFocused();
    expect(requests).toBe(0);
  });
});
