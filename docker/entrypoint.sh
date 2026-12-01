#!/bin/sh

set -e

cd /var/www/html

mkdir -p \
    storage/app/public \
    storage/database \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs

if [ -z "$APP_KEY" ]; then
    if [ ! -s storage/app.key ]; then
        printf 'base64:%s\n' "$(head -c 32 /dev/urandom | base64)" > storage/app.key
    fi

    APP_KEY="$(cat storage/app.key)"
    export APP_KEY
fi

database_file="${DB_DATABASE:-/var/www/html/storage/database/database.sqlite}"
mkdir -p "$(dirname "$database_file")"

if [ ! -f "$database_file" ]; then
    touch "$database_file"
fi

chown -R www-data:www-data storage bootstrap/cache

php artisan package:discover --ansi
php artisan storage:link --force
php artisan migrate --force
php artisan optimize

chown -R www-data:www-data storage bootstrap/cache

exec "$@"

