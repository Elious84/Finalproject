# Lancer JEB en local

Utiliser Docker Engine avec une version récente de Docker Compose. La première construction télécharge les images et les dépendances. Le poste de vérification utilisait Compose 5.8.1 sur Fedora 45. Les commandes partent de la racine du dépôt.

## 1. Démarrer les services

```sh
docker compose up -d --build
docker compose ps
curl -fsS -o /dev/null -w '%{http_code}\n' http://localhost:8000/up
curl -fsS http://localhost:8000/api/jeb/startups
```

Le retour de `up -d` peut précéder la fin des migrations. Attendre un statut HTTP `200` de la sonde et vérifier que le catalogue donne un tableau dans `data`. Si besoin, consulter `docker compose logs --tail 40 backend db`.

| Service | Adresse par défaut | Fonction |
| --- | --- | --- |
| frontend | [localhost:5173](http://localhost:5173) | Vite et React |
| backend | [localhost:8000](http://localhost:8000/up) | Laravel, routes métier sous `/api` |
| db | `localhost:5432` | PostgreSQL 16, base, utilisateur et mot de passe locaux `jeb` |

Le [point d’entrée](backend/docker-entrypoint.sh) initialise la clé applicative, attend PostgreSQL, applique [jeb_schema.sql](backend/jeb_schema.sql) puis les migrations. Il exécute [DemoDataSeeder](backend/database/seeders/DemoDataSeeder.php) sans jeton externe. Une base neuve contient dix startups et des contenus d’exemple, sans compte de connexion. Les volumes persistent entre deux démarrages.

Les fichiers React dans `frontend/src` et `frontend/public` sont montés en lecture seule, avec le partage SELinux `z`. Vite recharge les modifications faites sur l’hôte. Pour inclure une modification du code PHP, reconstruire avec `docker compose up -d --build backend`.

## 2. Préparer les comptes avant la projection

```sh
docker compose exec backend php artisan db:seed --class=DemoAccountsSeeder
```

[DemoAccountsSeeder](backend/database/seeders/DemoAccountsSeeder.php) est facultatif. Il exige l’environnement local et la base Compose `jeb` sur `db`. Il crée `founder@example.com`, `investor@example.com` et `admin@example.com` avec des mots de passe aléatoires et des adresses vérifiées. Conserver la sortie en privé. Une deuxième exécution laisse les comptes existants inchangés, y compris leur état de vérification et leur mot de passe.

Utiliser deux profils de navigateur distincts pour la [démonstration](Key_User_Journeys.md). Créer une nouvelle fiche avec le compte fondateur. Les fiches d’exemple déjà créées ne lui sont pas rattachées rétroactivement.

Le mode local `MAIL_MAILER=log` enregistre le contenu des courriels dans `storage/logs/laravel.log` du conteneur. Pour une inscription manuelle, consulter le lien de vérification dans ce journal en privé. Le test Playwright utilise une boîte SMTP locale indépendante.

## 3. Configurer les ports et les intégrations

Le fichier `.env` à la racine sert à la substitution Compose. Le fichier optionnel `backend/.env` configure Laravel. Les valeurs de la section `environment` de [docker-compose.yml](docker-compose.yml) sont prioritaires pour leurs clés. Pour la démo locale, garder les valeurs par défaut et éviter tout `DB_URL` externe.

| Variable | Valeur et usage |
| --- | --- |
| `FRONTEND_PORT`, `BACKEND_PORT`, `DB_PORT` | `5173`, `8000`, `5432`. Changer un port occupé dans le fichier racine. |
| `VITE_API_BASE_URL` | Compose fournit `http://localhost:<BACKEND_PORT>` au frontend. Omettre le suffixe `/api`. |
| `JEB_IMPORT_ON_START` | `false` par défaut. L’import externe nécessite également `JEB_INCUBATOR_GROUP_TOKEN`. |
| `JEB_AUTO_SYNC`, `SEED_DEMO_DATA` | Compose désactive la synchronisation automatique et active les données fictives. |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET` | Paramètres du service de stockage facultatif. Aucun secret Supabase n’est nécessaire aux tests. |

Les configurations de déploiement sont [render.yaml](render.yaml) et [netlify.toml](netlify.toml). Les mesures locales ne renseignent pas sur leur disponibilité en production.

## Arrêt et vérification

```sh
docker compose down
```

Cette commande conserve les volumes. Les [tests](TESTS.md) créent et suppriment leurs propres environnements. Ils peuvent tourner pendant que la démo est ouverte. Le chronométrage et le support de présentation utilisent Python 3.9 ou une version plus récente.

Pour montrer les tests, exécuter `./scripts/test demo` puis ouvrir [le support local](http://127.0.0.1:8765/). Le serveur prépare les images de test au démarrage. Relancer le serveur après une modification de code. Attendre la fin d’une série en cours avant de fermer le serveur avec `Ctrl+C`.
