import { expect, test } from '../fixtures';
import { LegalPage } from '../pages/LegalPage';

test.describe('Pages légales (UI)', () => {
  let legal: LegalPage;

  test.beforeEach(({ page }) => {
    legal = new LegalPage(page);
  });

  test('la politique de confidentialité mène au formulaire de contact', async ({ page }) => {
    await legal.goto('/privacy');
    await page.getByRole('button', { name: 'formulaire de contact' }).click();

    await expect(legal.tab('Contact & DPO')).toHaveAttribute('aria-selected', 'true');
    await expect(legal.messageInput).toBeVisible();
  });

  test('les onglets ne se déplacent pas au clic', async ({ page }) => {
    await legal.goto('/cgu');
    await expect(legal.tabs).toHaveCount(4);
    await page.evaluate(() => document.fonts.ready);
    const positions = () =>
      legal.tabs.evaluateAll((tabs) =>
        tabs.map((tab) => {
          const { x, y, width } = tab.getBoundingClientRect();
          return [x, y, width].map(Math.round);
        }),
      );
    const before = await positions();

    for (const name of ['Conditions de vente', 'Confidentialité & RGPD', 'Contact & DPO']) {
      await legal.tab(name).click();
      await expect(legal.tab(name)).toHaveAttribute('aria-selected', 'true');
      // Laisse finir l'animation de l'onglet avant de mesurer.
      await legal.tab(name).evaluate((tab) =>
        Promise.all(tab.getAnimations().map((animation) => animation.finished)),
      );
      expect(await positions(), `positions après un clic sur « ${name} »`).toEqual(before);
    }
  });
});
