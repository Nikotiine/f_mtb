# Ma table ballistique

**Version 0.2.0** · Vue 3 · Quasar · Vite

## Français

Application de suivi des séances de tir et du matériel. Elle permet de :

- gérer ses configurations arme/optique, leur distance de zérotage et leur compteur de coups ;
- enregistrer, modifier et supprimer des séances ;
- gérer son stock de munitions, consulter les catalogues et convertir des unités.

### Nouveautés 0.2.0

- **Zérotage de l'optique** :
  - à la création d'une configuration, saisir la distance de zérotage en mètres (50 m par défaut) ;
  - sur la fiche d'une configuration, cliquer sur la distance pour la modifier ;
  - à l'enregistrement d'une séance, la distance de la configuration est proposée et peut être personnalisée pour cette séance uniquement ;
  - l'historique des séances affiche la distance utilisée.

  La distance doit être un entier strictement positif. Côté backend, appliquer la migration correspondante (`npm run migration:run`).
- **Corrections de hausse et de dérive signées** : valeurs entières, positives ou négatives (hausse : `+` montée / `-` descente ; dérive : `+` droite / `-` gauche).
- **Fil d'Ariane** sur les pages de navigation.
- **Versionnement automatique** des pull requests (voir ci-dessous).

### Installation

Prérequis : Node.js `^22.18.0` ou `>=24.12.0`, npm, Docker et Docker Compose.

1. Installer le [backend](https://github.com/Nikotiine/b_mtb) et configurer son fichier `.env` (`APP_DB_*`, `DB_HOST=localhost`, `DB_PORT=5432`, `KC_DB_*`, `KC_ADMIN_*`).
2. Dans le dossier backend, démarrer les services, appliquer les migrations et lancer l'API :

   ```sh
   npm install
   docker compose up -d
   npm run migration:run
   npm run seed:run  # Une seule fois sur une base vide / Once on an empty database
   npm run dev
   ```

3. Configurer Keycloak sur `http://localhost:8080` avec le realm `ma-table-balistique`, un utilisateur et le client public `ma_table_balistique_public`, autorisé pour l'URL du frontend. Le realm n'est pas créé automatiquement.
4. Dans ce dossier frontend :

   ```sh
   npm install
   npm run dev
   ```

Ouvrir l'URL affichée par Vite, généralement `http://localhost:5173`. L'API est accessible sur `http://localhost:3000/api` ; Vite transmet les requêtes `/api` au backend.

### Git workflow et versionnement

1. Créer une branche depuis `main` :
   - `feat/<sujet>` pour une fonctionnalité ;
   - `fix/<sujet>` pour une correction ;
   - tout autre préfixe (`chore/`, `docs/`…) pour une modification sans changement de version.
2. Ouvrir une pull request vers `main`, puis la fusionner.
3. À la fusion, le workflow GitHub Actions `.github/workflows/version.yml` (script `.github/scripts/increment-version.sh`) met à jour la version dans `package.json` et `package-lock.json` :

   | Branche source | Incrément | Exemple |
   |---|---|---|
   | `feat/*` | mineur, correctif remis à zéro | `0.1.2` → `0.2.0` |
   | `fix/*` | correctif | `0.1.2` → `0.1.3` |
   | autre | aucun | — |

   Le commit `chore: increment version for PR #<n>` est poussé sur `main` par `github-actions[bot]`. Relancer le workflow pour une même pull request ne crée pas de deuxième incrément (marqueur `Version-PR: <n>`).
4. Après la fusion, récupérer `main` (`git pull`) avant de créer la branche suivante.

Dans les paramètres GitHub du dépôt, les workflows doivent avoir le droit d'écrire dans le contenu du dépôt et la protection de `main` doit autoriser ce commit. Le backend suit le même workflow.

## English

A shooting-session and equipment tracker for weapon/optic setups, zeroing distances, shot counts, sessions, ammunition stocks, catalogues and unit conversions.

### What's new in 0.2.0

- **Optic zeroing**: set the zeroing distance in metres when creating a setup (default 50 m), edit it by clicking it on the setup page, override it for a single session, and see it in the session history. It must be a positive whole number. Run the backend migration (`npm run migration:run`).
- **Signed elevation and drift corrections**: whole numbers, positive or negative (elevation: `+` up / `-` down; drift: `+` right / `-` left).
- **Breadcrumbs** on navigation pages.
- **Automatic versioning** of pull requests (see below).

### Installation

Requirements: Node.js `^22.18.0` or `>=24.12.0`, npm, Docker and Docker Compose.

1. Install the [backend](https://github.com/Nikotiine/b_mtb) and configure its `.env` (`APP_DB_*`, `DB_HOST=localhost`, `DB_PORT=5432`, `KC_DB_*`, `KC_ADMIN_*`).
2. Run the backend commands shown above to start its services, apply migrations and launch the API.
3. Configure Keycloak at `http://localhost:8080` with the `ma-table-balistique` realm, a user and public client `ma_table_balistique_public`, allowing the frontend URL. The realm is not created automatically.
4. Run `npm install` and `npm run dev` in the frontend directory. Open the Vite URL, usually `http://localhost:5173`. Requests to `/api` are proxied to `http://localhost:3000/api`.

### Git workflow and versioning

Branch from `main` using `feat/<topic>` (feature) or `fix/<topic>` (bug fix); any other prefix (`chore/`, `docs/`…) leaves the version unchanged. Open a pull request to `main` and merge it. On merge, `.github/workflows/version.yml` bumps `package.json` and `package-lock.json`: `feat/*` → minor (`0.1.2` → `0.2.0`), `fix/*` → patch (`0.1.2` → `0.1.3`), and `github-actions[bot]` pushes `chore: increment version for PR #<n>` to `main`. Re-running the workflow for the same PR does not bump twice. Pull `main` before starting the next branch. Workflows need write access to repository contents and `main` protection must allow this commit. The backend uses the same workflow.

## Commandes / Commands

```sh
npm run dev         # Environnement de développement / Development server
npm run build       # Production build
npm run test:unit   # Vitest
npm run test:e2e    # Playwright
npm run sw:gen      # Régénère src/api/Api.ts depuis le Swagger du backend / Regenerate the API client
```
