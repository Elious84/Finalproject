#!/bin/sh
set -e

# Crée le .env à partir de l'exemple s'il n'existe pas
[ -f .env ] || cp .env.example .env

# Génère la clé applicative si absente
if [ -z "$APP_KEY" ] && ! grep -q '^APP_KEY=base64:' .env; then
  php artisan key:generate --force
fi

# Attend que PostgreSQL soit prêt
until pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" >/dev/null 2>&1; do
  echo "En attente de PostgreSQL..."; sleep 2
done

# Crée les tables jeb_* si besoin (script idempotent : CREATE TABLE IF NOT EXISTS)
PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d "$DB_DATABASE" \
  -q -v ON_ERROR_STOP=1 -f jeb_schema.sql >/dev/null

mkdir -p storage/logs storage/framework/cache/data storage/framework/sessions storage/framework/views
php artisan config:clear >/dev/null
# --schema-path vers un fichier inexistant : le dump database/schema/pgsql-schema.sql du dépôt est vide
php artisan migrate --force --schema-path=/nonexistent.sql
php artisan storage:link >/dev/null 2>&1 || true

# Données de démo (idempotent : n'insère que ce qui manque)
if [ "$SEED_DEMO_DATA" = "true" ]; then
  php artisan db:seed --class=DemoDataSeeder --force
  php artisan cache:clear >/dev/null 2>&1 || true
fi

# Import optionnel des données JEB (nécessite JEB_INCUBATOR_GROUP_TOKEN)
if [ "$JEB_IMPORT_ON_START" = "true" ] && [ -n "$JEB_INCUBATOR_GROUP_TOKEN" ]; then
  php artisan jeb:import-all || echo "Import JEB échoué, on continue."
fi

exec "$@"
