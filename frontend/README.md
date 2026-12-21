# Interface React de JEB

[Démarrage Docker](../DOCKER.md) · [Guide des écrans](../Application_Doc.md) · [Démonstration](../Key_User_Journeys.md)

L’application React 19 utilise Vite, React Router, Tailwind et DaisyUI. Le [routeur](src/routes.jsx) définit les pages. [AdminRoute](src/components/AdminRoute.jsx) redirige les visiteurs sans session vers `/login` et les comptes non administrateurs vers `/`. L’autorisation côté API reste une responsabilité du serveur.

En dehors de Compose, avec Node 22 et l’API locale déjà démarrée sur le port 8000, lancer ces commandes depuis ce dossier.

```sh
npm ci
VITE_API_BASE_URL=http://localhost:8000 npm run dev
```

[La configuration API](src/config/api.js) attend une origine sans `/api`. [ProjectsCatalog](src/pages/ProjectsCatalog.jsx) filtre les données chargées par [startupService](src/services/startupService.js). Le navigateur et le serveur ont des caches distincts.

Les [tests Playwright](../backend/tests/E2E/journey.spec.js) s’exécutent depuis la racine avec `./scripts/test e2e`. Les deux scénarios Chromium vérifient les filtres du catalogue et la redirection de l’investisseur hors de l’administration, puis la connexion du fondateur, la publication et la modification d’une fiche. Le troisième parcours utilise l’API et une boîte Mailpit locale.
