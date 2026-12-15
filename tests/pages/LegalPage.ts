import type { Locator, Page } from '@playwright/test';

/** Page Object des pages légales et du formulaire de contact. */
export class LegalPage {
  readonly tabs: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectSelect: Locator;
  readonly messageInput: Locator;
  readonly submitButton: Locator;
  readonly successTitle: Locator;
  readonly errorAlert: Locator;

  constructor(private readonly page: Page) {
    this.tabs = page.getByRole('tab');
    this.nameInput = page.getByLabel('Votre nom complet');
    this.emailInput = page.getByLabel('Votre adresse e-mail');
    this.subjectSelect = page.getByLabel('Objet de votre demande');
    this.messageInput = page.getByLabel('Votre message');
    this.submitButton = page.getByRole('button', { name: 'Envoyer ma demande' });
    this.successTitle = page.getByRole('heading', { name: 'Message transmis avec succès' });
    this.errorAlert = page.getByRole('alert');
  }

  async goto(path: '/mentions-legales' | '/cgu' | '/cgv' | '/privacy' | '/contact'): Promise<void> {
    await this.page.goto(path);
  }

  tab(name: string): Locator {
    return this.page.getByRole('tab', { name });
  }

  async fillContactForm(data: { name: string; email: string; message: string }): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.messageInput.fill(data.message);
  }
}
