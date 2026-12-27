#!/usr/bin/env bash
# Publica en https://morethanbrows.es el tema, la seguridad de WordPress (wp-content/mu-plugins) y la de
# Apache (servidor/seguridad.conf) que hay en origin/develop.
# Uso: bash scripts/publicar.sh
#   MTB_REF         qué se publica (por defecto origin/develop)
#   MTB_CLAVE_SSH   clave de la instancia (por defecto ~/.ssh/lightsail-mtb-paris.pem)
# Vacía la caché de patrones de WordPress: sin eso, los patrones nuevos no aparecen. La versión
# anterior queda en /var/tmp/morethanbrows.anterior.
# El contenido de las páginas es de WordPress: publicar no lo cambia. Solo llena la que esté vacía
# (scripts/llenar-paginas.php).
set -euo pipefail
cd "$(dirname "$0")/.."

WEB=https://morethanbrows.es
REF="${MTB_REF:-origin/develop}"
# Por la IP fija: es el nombre con el que queda guardada la identidad del servidor en known_hosts.
SSH=(ssh -i "${MTB_CLAVE_SSH:-$HOME/.ssh/lightsail-mtb-paris.pem}" admin@13.39.212.45)

git fetch -q origin
echo "Publico $(git log -1 --format='%h %s' "$REF")"
git archive "$REF" wp-content/themes/morethanbrows wp-content/mu-plugins servidor scripts/llenar-paginas.php | gzip | "${SSH[@]}" '
  set -e
  D=/var/www/html/wp-content/themes; T=$(mktemp -d); trap "rm -rf $T" EXIT
  tar -xzf - -C "$T"; test -f "$T/wp-content/themes/morethanbrows/style.css"
  sudo chown -R www-data:www-data "$T/wp-content/themes/morethanbrows"
  sudo rm -rf /var/tmp/morethanbrows.anterior
  sudo mv "$D/morethanbrows" /var/tmp/morethanbrows.anterior
  sudo mv "$T/wp-content/themes/morethanbrows" "$D/"
  # De root: ni WordPress ni quien entrase en él los puede cambiar.
  M=/var/www/html/wp-content/mu-plugins
  sudo install -d -o root -g root -m 755 "$M"
  sudo install -o root -g root -m 644 "$T"/wp-content/mu-plugins/*.php "$M/"
  C=/etc/apache2/conf-available/morethanbrows-seguridad.conf
  if ! sudo cmp -s "$T/servidor/seguridad.conf" "$C" || [ ! -e "${C/available/enabled}" ]; then
    [ ! -f "$C" ] || sudo cp "$C" /var/tmp/morethanbrows-seguridad.conf.anterior
    sudo install -o root -g root -m 644 "$T/servidor/seguridad.conf" "$C"
    sudo a2enconf -q morethanbrows-seguridad >/dev/null
    if ! sudo apache2ctl configtest 2>/dev/null; then
      sudo a2disconf -q morethanbrows-seguridad >/dev/null
      echo "FALLO  Apache no admite servidor/seguridad.conf: se queda sin activar"; exit 1
    fi
    sudo systemctl reload apache2
  fi
  W() { sudo -u www-data wp --path=/var/www/html "$@"; }
  W eval "wp_get_theme()->delete_pattern_cache();"
  W eval-file - < "$T/scripts/llenar-paginas.php"
  W cache flush >/dev/null'

# Cada página debe traer su h1, su contenido y sus imágenes. Cuántas secciones, lo decide quien la edite.
fallos=0
for ruta in '' servicios/ el-metodo/ contacto/; do
  html="$(curl -fsS "$WEB/$ruta")"
  h1="$(grep -o '<h1' <<<"$html" | wc -l)"; hay="$(grep -o '<section' <<<"$html" | wc -l)"
  if [[ "$h1" == 1 && "$hay" -gt 0 ]]; then echo "OK     /$ruta ($hay secciones)"
  else echo "FALLO  /$ruta: $h1 h1 y $hay secciones"; fallos=1; fi
  malas=0; vistas=0
  while read -r img; do
    vistas=$((vistas + 1))
    case "$img" in
      "$WEB"/*) curl -fsS -o /dev/null "$img" 2>/dev/null || { echo "FALLO  /$ruta: no carga $img"; malas=1; } ;;
      http://*) echo "FALLO  /$ruta: imagen con otra dirección, $img"; malas=1 ;;
    esac
  done < <(grep -oE '<img[^>]* src="[^"]+"' <<<"$html" | sed 's/.* src="//; s/"$//' | sort -u)
  if [[ "$malas" == 0 ]]; then echo "OK     /$ruta ($vistas imágenes)"; else fallos=1; fi
done
# Lo que no se enseña ni se abre. Las rutas, con el código que deben dar.
for par in '?author=1:404' 'wp-json/wp/v2/users:404' 'xmlrpc.php:403' 'readme.html:403' 'wp-content/uploads/:403' 'wp-login.php:200'; do
  hay="$(curl -s -o /dev/null -w '%{http_code}' "$WEB/${par%:*}")"
  if [[ "$hay" == "${par##*:}" ]]; then echo "OK     /${par%:*} → $hay"
  else echo "FALLO  /${par%:*} → $hay (esperado ${par##*:})"; fallos=1; fi
done
exit "$fallos"
