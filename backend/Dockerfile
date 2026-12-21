FROM php:8.3-cli AS pcov
RUN pecl install pcov-1.0.12 && cp "$(php-config --extension-dir)/pcov.so" /pcov.so

FROM php:8.3-cli AS app

RUN apt-get update && apt-get install -y --no-install-recommends \
        git unzip libpq-dev libzip-dev libpng-dev postgresql-client \
    && docker-php-ext-install pdo_pgsql pgsql zip gd bcmath \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY composer.json composer.lock ./
RUN composer install --no-interaction --no-scripts --no-autoloader --prefer-dist

COPY . .
RUN composer dump-autoload --optimize \
    && mkdir -p storage/logs storage/framework/{cache/data,sessions,views} bootstrap/cache

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 8000
ENTRYPOINT ["docker-entrypoint.sh"]
# "php artisan serve" retire les variables d'environnement Docker du processus enfant :
# on lance directement le serveur PHP intégré avec le routeur de Laravel.
ENV PHP_CLI_SERVER_WORKERS=4
CMD ["sh", "-c", "cd public && exec php -S 0.0.0.0:${PORT:-8000} ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php"]

# Only the test image needs a line coverage driver.
FROM app AS coverage
COPY --from=pcov /pcov.so /usr/local/lib/pcov.so
RUN echo "extension=/usr/local/lib/pcov.so" > /usr/local/etc/php/conf.d/pcov.ini

FROM app AS production
