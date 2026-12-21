#!/usr/bin/env bash
# Publica en https://morethanbrows.es el tema que hay en origin/develop.
# Uso: bash scripts/publicar.sh
#   MTB_CLAVE_SSH   clave de la instancia (por defecto ~/.ssh/lightsail-mtb-paris.pem)
# Vacía la caché de patrones de WordPress: sin eso, los patrones nuevos no aparecen y la página sale
# a medias aunque responda 200. La versión anterior queda en /var/tmp/morethanbrows.anterior.
set -euo pipefail
cd "$(dirname "$0")/.."

WEB=https://morethanbrows.es
# Por la IP fija: es el nombre con el que queda guardada la identidad del servidor en known_hosts.
SSH=(ssh -i "${MTB_CLAVE_SSH:-$HOME/.ssh/lightsail-mtb-paris.pem}" admin@13.39.212.45)

git fetch -q origin develop
echo "Publico $(git log -1 --format='%h %s' origin/develop)"
git archive origin/develop:wp-content/themes morethanbrows | gzip | "${SSH[@]}" '
  set -e
  D=/var/www/html/wp-content/themes; T=$(mktemp -d)
  tar -xzf - -C "$T"; test -f "$T/morethanbrows/style.css"
  sudo chown -R www-data:www-data "$T/morethanbrows"
  sudo rm -rf /var/tmp/morethanbrows.anterior
  sudo mv "$D/morethanbrows" /var/tmp/morethanbrows.anterior
  sudo mv "$T/morethanbrows" "$D/"; rmdir "$T"
  W() { sudo -u www-data wp --path=/var/www/html "$@"; }
  W eval "wp_get_theme()->delete_pattern_cache();"
  W cache flush >/dev/null'

# Cada página debe traer su h1 y tantas secciones como patrones tiene su plantilla.
fallos=0
for par in :front-page servicios/:page-servicios el-metodo/:page-el-metodo contacto/:page-contacto; do
  ruta="${par%%:*}"; plantilla="${par##*:}"
  html="$(curl -fsS "$WEB/$ruta")"
  h1="$(grep -o '<h1' <<<"$html" | wc -l)"; hay="$(grep -o '<section' <<<"$html" | wc -l)"
  quiero="$(git show "origin/develop:wp-content/themes/morethanbrows/templates/$plantilla.html" | grep -c 'wp:pattern')"
  if [[ "$h1" == 1 && "$hay" == "$quiero" ]]; then echo "OK     /$ruta ($hay secciones)"
  else echo "FALLO  /$ruta: $h1 h1 y $hay secciones de $quiero"; fallos=1; fi
done
exit "$fallos"
