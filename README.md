# Ma table ballistique

**Version 0.1.0** · Vue 3 · Quasar · Vite

## Français

Application de suivi des séances de tir et du matériel. Elle permet de :

- gérer ses configurations arme/optique et leur compteur de coups ;
- enregistrer, modifier et supprimer des séances ;
- gérer son stock de munitions, consulter les catalogues et convertir des unités.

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

## English

A shooting-session and equipment tracker for weapon/optic setups, shot counts, sessions, ammunition stocks, catalogues and unit conversions.

### Installation

Requirements: Node.js `^22.18.0` or `>=24.12.0`, npm, Docker and Docker Compose.

1. Install the [backend](https://github.com/Nikotiine/b_mtb) and configure its `.env` (`APP_DB_*`, `DB_HOST=localhost`, `DB_PORT=5432`, `KC_DB_*`, `KC_ADMIN_*`).
2. Run the backend commands shown above to start its services, apply migrations and launch the API.
3. Configure Keycloak at `http://localhost:8080` with the `ma-table-balistique` realm, a user and public client `ma_table_balistique_public`, allowing the frontend URL. The realm is not created automatically.
4. Run `npm install` and `npm run dev` in the frontend directory. Open the Vite URL, usually `http://localhost:5173`. Requests to `/api` are proxied to `http://localhost:3000/api`.

## Commandes / Commands

```sh
npm run dev # Enviroment de developement
npm run build       # Production build
npm run test:unit   # Vitest
npm run test:e2e    # Playwright
```
