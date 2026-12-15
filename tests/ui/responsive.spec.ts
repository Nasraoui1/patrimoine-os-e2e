import { expect, test } from '../fixtures';

/** Pages publiques : aucune ne doit défiler horizontalement. */
const PAGES = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/mentions-legales',
  '/cgu',
  '/cgv',
  '/privacy',
  '/contact',
];

/** Petit téléphone, téléphone courant, tablette, petite fenêtre d'ordinateur. */
const WIDTHS = [320, 375, 768, 940];

test.describe('Affichage sur petits écrans (UI)', () => {
  for (const path of PAGES) {
    test(`${path} tient dans la largeur de l'écran`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `débordement à ${width} px`).toBe(0);
      }
    });
  }
});
