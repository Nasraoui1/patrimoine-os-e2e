import { expect, test } from '../fixtures';
import { HomePage } from '../pages/HomePage';

const SECTIONS = [
  { link: 'Comment ça marche', hash: '#comment', title: 'Prêt en trois étapes' },
  { link: 'Tarifs', hash: '#tarifs', title: 'Gratuit pour commencer' },
  { link: 'FAQ', hash: '#faq', title: 'Questions fréquentes' },
];

test.describe('Accueil (UI)', () => {
  let home: HomePage;

  test.beforeEach(({ page }) => {
    home = new HomePage(page);
  });

  for (const { link, hash, title } of SECTIONS) {
    test(`le lien « ${link} » amène à sa section`, async ({ page }) => {
      await home.goto();
      await expect(home.section(title)).not.toBeInViewport();

      await home.nav.getByRole('link', { name: link }).click();

      await expect(page).toHaveURL(new RegExp(`${hash}$`));
      await expect(home.section(title)).toBeInViewport();
    });
  }

  test('un lien direct vers une section ouvre la page au bon endroit', async () => {
    await home.goto('#tarifs');
    await expect(home.section('Gratuit pour commencer')).toBeInViewport();
  });

  test('une page légale ouverte depuis le bas de page se lit depuis le haut', async ({ page }) => {
    await home.goto();
    await home.footer.getByRole('button', { name: 'Confidentialité' }).click();

    await expect(page).toHaveURL(/\/privacy$/);
    await expect(home.title).toHaveText('Informations légales et RGPD');
    await expect(home.title).toBeInViewport();
    await expect.poll(() => home.scrollPosition()).toBe(0);
  });

  test.describe('sur téléphone', () => {
    test.use({ viewport: { width: 375, height: 700 } });

    test('le menu amène à la section choisie, puis se referme', async () => {
      await home.goto();
      await expect(home.nav).toBeHidden();
      await home.menuButton.click();
      await home.nav.getByRole('link', { name: 'Tarifs' }).click();

      await expect(home.section('Gratuit pour commencer')).toBeInViewport();
      await expect(home.nav).toBeHidden();
    });
  });
});
