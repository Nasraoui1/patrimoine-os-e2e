# patrimoine-os-e2e

Tests automatisés end-to-end de **PatrimoineOS** avec [Playwright](https://playwright.dev) :

- **Tests API** sur `patrimoine-os-api` (NestJS) — projet Playwright `api`
- **Tests UI** sur `patrimoine-os-web` (React/Vite) — projets `chromium` et `firefox`

Les tests unitaires restent dans chaque repo (Jest côté API, Vitest côté web). Ce repo couvre le comportement de bout en bout.

## Structure

```
tests/
  api/          # tests HTTP de l'API (request fixture)
  ui/           # tests navigateur
  pages/        # Page Objects (LoginPage, HomePage, LegalPage)
utils/          # données de test, lecture des e-mails (Mailpit)
playwright.config.ts
.github/workflows/e2e.yml   # CI : démarre Postgres + Mailpit + API + Web puis lance les tests
```

## Prérequis

L'API et le front doivent tourner en local :

```bash
# dans patrimoine-os-api
npm run db:up          # PostgreSQL et Mailpit
npm run migration:run
npm run start:dev

# dans patrimoine-os-web
npm run dev
```

Le test du formulaire de contact lit l'e-mail reçu dans Mailpit : `CONTACT_EMAIL`
doit être définie dans le `.env.dev` de l'API (valeur fournie dans son
`.env.example`).

## Installation

```bash
npm install
npx playwright install chromium firefox
cp .env.example .env   # puis renseigner un compte de test si besoin
```

Compte de test possible : `proprietaire@patrimoine-os.example`, créé par
`npm run seed` côté API, avec le mot de passe choisi dans `SEED_PASSWORD`.

## Lancer les tests

| Commande | Description |
| --- | --- |
| `npm test` | Tous les tests (API + UI Chromium + Firefox) |
| `npm run test:api` | Tests API uniquement |
| `npm run test:ui` | Tests UI sur Chromium |
| `npm run test:headed` | Tests UI avec navigateur visible |
| `npm run test:debug` | Mode debug pas à pas |
| `npm run report` | Ouvre le dernier rapport HTML |
| `npm run codegen` | Enregistre un scénario en cliquant dans l'app |

Les tests « connexion réussie » sont sautés si `E2E_USER_EMAIL` / `E2E_USER_PASSWORD` ne sont pas définis (le compte doit avoir un email vérifié et pas de 2FA).

## Ce qui est couvert

| Fichier | Scénarios |
| --- | --- |
| `api/health`, `api/auth`, `api/contact` | état de l'API, inscription, connexion, refus d'un message de contact incomplet |
| `ui/login` | connexion, erreurs de saisie, lien magique |
| `ui/home` | liens vers les sections (ordinateur et téléphone), lien direct, pages ouvertes depuis le haut |
| `ui/contact` | message reçu par e-mail, texte gardé si l'API est injoignable, champs obligatoires |
| `ui/legal` | accès au formulaire depuis la politique de confidentialité, mentions légales, une adresse par page, onglets stables au clic |
| `ui/responsive` | aucun défilement horizontal sur les pages publiques, de 320 à 940 px |

L'API limite certaines routes par adresse IP (`/auth/signup` et `/contact` : 5
requêtes par heure, `/auth/login` : 5 par minute). Au-delà, les tests concernés
sont sautés : relancer l'API remet les compteurs à zéro.

## Dépannage

| Symptôme | Cause et solution |
| --- | --- |
| Tous les tests Firefox échouent avec `Could not find profile folder` | le Firefox de Playwright 1.65 ne démarre pas sur notre Mac sous macOS 27 : lancer `npm run test:api` et `npm run test:ui` (Chromium). La CI, sous Linux, lance aussi Firefox |
| `ECONNREFUSED` sur le port 3000 ou 5173 | l'API ou le site n'est pas lancé : voir les prérequis |

## Conventions

- Un fichier `*.spec.ts` par fonctionnalité.
- Sélecteurs accessibles en priorité (`getByRole`, `getByLabel`), pas de sélecteurs CSS fragiles.
- Données uniques par exécution (`uniqueEmail()`) pour que les tests soient indépendants et rejouables.
- Les interactions d'une page passent par son Page Object dans `tests/pages/`.
