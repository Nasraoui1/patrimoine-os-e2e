import type { Locator, Page } from '@playwright/test';

/** Page Object de l'accueil public de patrimoine-os-web. */
export class HomePage {
  readonly title: Locator;
  readonly nav: Locator;
  readonly menuButton: Locator;
  readonly footer: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { level: 1 });
    this.nav = page.getByRole('navigation', { name: 'Navigation principale' });
    // Visible uniquement sur petit écran.
    this.menuButton = page.getByRole('button', { name: 'Menu', exact: true });
    this.footer = page.getByRole('contentinfo');
  }

  async goto(hash = ''): Promise<void> {
    await this.page.goto(`/${hash}`);
  }

  /** Titre d'une section de la page. */
  section(name: string): Locator {
    return this.page.getByRole('heading', { level: 2, name });
  }

  scrollPosition(): Promise<number> {
    return this.page.evaluate(() => Math.round(window.scrollY));
  }
}
