# Démo live — JEB Incubator

Un clic ouvre **une fenêtre Chrome avec 4 onglets**, chacun avec sa propre session :

| Raccourci | Onglet | Compte |
|---|---|---|
| Ctrl+1 | Visiteur | non connecté |
| Ctrl+2 | Marc · Investor | investor@example.com |
| Ctrl+3 | Lina · Founder | founder@example.com |
| Ctrl+4 | Sofia · Admin | admin@example.com |

Le parcours complet de la démo est dans `Guide_Demo_Live.pdf` (racine du projet).

## Installation (une seule fois)

1. Installer **Node.js 20+** et **Google Chrome**.
2. Récupérer le projet : `git clone https://github.com/Elious84/Finalproject.git` (ou `git pull`).
3. Installer Playwright : `cd demo-video && npm install` (puis revenir à la racine).
4. Mettre le fichier **`DEMO_ACCOUNTS.md`** (envoyé à part par Elias, jamais sur GitHub) à la racine du projet.

## Lancer

- Linux / Mac : `./demo-live/Lancer_Demo.sh`
- Windows : double-clic sur `demo-live\Lancer_Demo.bat`
- Ou : `node demo-live/launch.cjs` (site en ligne) · `node demo-live/launch.cjs --local` (docker compose local)

Le premier chargement peut prendre 30 à 60 s : le serveur gratuit (Render) se réveille.
Utiliser **la fenêtre ouverte par le lanceur**, pas son Chrome habituel (un seul compte à la fois dans un Chrome normal).
