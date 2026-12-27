#!/usr/bin/env bash
# Prepara el WordPress local (docker-compose.yml) con el tema y las páginas de la web.
# Idempotente: se puede repetir. Uso: bash scripts/instalar-local.sh
#   WP_PORT        puerto local (por defecto 8080)
#   SIN_PLUGIN=1   no instala Smash Balloon (CI sin red a wordpress.org, por ejemplo)
# Crea .env con una clave aleatoria si no existe (no se versiona). El administrador es «admin» con
# una clave aleatoria que se guarda en .env (WP_ADMIN_PASSWORD); solo sirve en local.
set -euo pipefail
cd "$(dirname "$0")/.."

PLUGIN_INSTAGRAM_VERSION=6.18.0   # Smash Balloon Social Photo Feed (instagram-feed), GPL-2.0+
WP_PORT="${WP_PORT:-8080}"
if [[ ! -f .env ]]; then
  umask 077
  printf 'WP_DB_PASSWORD=%s\nWP_ADMIN_PASSWORD=%s\nWP_PORT=%s\n' \
    "$(openssl rand -hex 16)" "$(openssl rand -hex 12)" "$WP_PORT" > .env
fi
set -a; source .env; set +a
URL="http://localhost:${WP_PORT}"

docker compose up -d --wait --quiet-pull db wordpress >/dev/null 2>&1 \
  || { docker compose up -d --wait db wordpress; exit 1; }
wp() { docker compose run --rm -T wpcli wp "$@"; }

for _ in $(seq 1 60); do wp core is-installed >/dev/null 2>&1 && break; wp db check >/dev/null 2>&1 && break; sleep 2; done
if ! wp core is-installed >/dev/null 2>&1; then
  wp core install --url="$URL" --title="More Than Brows" --admin_user=admin \
    --admin_password="$WP_ADMIN_PASSWORD" --admin_email=admin@example.com --skip-email >/dev/null
fi
wp option update blogdescription "Diseño de cejas personalizado en Zaragoza" >/dev/null
wp option update WPLANG es_ES >/dev/null 2>&1 || true
wp rewrite structure '/%postname%/' >/dev/null
wp theme activate morethanbrows >/dev/null
if [[ "${SIN_PLUGIN:-0}" != 1 ]]; then
  wp plugin is-installed instagram-feed 2>/dev/null \
    || wp plugin install instagram-feed --version="$PLUGIN_INSTAGRAM_VERSION" >/dev/null
  wp plugin activate instagram-feed >/dev/null
fi

# Páginas: slug|título. El contenido inicial lo pone llenar-paginas.php; el texto de las legales se
# pega desde el escritorio cuando esté validado.
pagina() {
  local slug="$1" titulo="$2" id
  id="$(wp post list --post_type=page --name="$slug" --field=ID --format=ids)"
  [[ -n "$id" ]] || id="$(wp post create --post_type=page --post_status=publish --post_name="$slug" \
    --post_title="$titulo" --porcelain)"
  echo "$id"
}
INICIO="$(pagina inicio 'Inicio')"
pagina servicios 'Servicios' >/dev/null
pagina el-metodo 'El método' >/dev/null
pagina contacto 'Contacto' >/dev/null
pagina aviso-legal 'Aviso legal' >/dev/null
pagina privacidad 'Política de privacidad' >/dev/null
pagina cookies 'Política de cookies' >/dev/null
wp option update show_on_front page >/dev/null
wp option update page_on_front "$INICIO" >/dev/null
wp eval-file - < scripts/llenar-paginas.php

echo "WordPress listo en $URL (admin: usuario «admin», clave en .env)"
