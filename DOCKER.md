# Lancer le projet en local avec Docker

```bash
docker compose up -d --build
```

| Service  | URL                    |
|----------|------------------------|
| Frontend | http://localhost:5173  |
| API      | http://localhost:8000  |
| Postgres | localhost:5432 (jeb / jeb / jeb) |

Au démarrage, le backend attend Postgres, génère `APP_KEY` puis lance les migrations.
`backend/jeb_schema.sql` crée les tables `jeb_*` à la première initialisation de la base.

## Options (variables d'environnement ou fichier `.env` à la racine)

- `BACKEND_PORT`, `FRONTEND_PORT`, `DB_PORT` : changer les ports exposés si l'un est déjà pris
  (ex. `BACKEND_PORT=8001 docker compose up -d`).
- `JEB_INCUBATOR_GROUP_TOKEN` + `JEB_IMPORT_ON_START=true` : importe les données de l'API JEB au démarrage.
  Sans token, la base est vide. Import manuel : `docker compose exec backend php artisan jeb:import-all`.
- `backend/.env` (optionnel) : s'il existe, ses valeurs (mail, Supabase…) sont chargées.
  Les variables `DB_*` du `docker-compose.yml` restent prioritaires.

## Commandes utiles

```bash
docker compose logs -f backend                # logs
docker compose exec backend php artisan ...   # artisan
docker compose down                           # arrêter
docker compose down -v                        # arrêter et effacer la base
```

Le code de `frontend/src` est monté dans le conteneur : les modifications sont rechargées à chaud.
Pour le backend, relancer avec `docker compose up -d --build backend`.
