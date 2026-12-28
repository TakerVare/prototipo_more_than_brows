#!/usr/bin/env bash
# Comprobación de render (verify.sh e2e): WordPress real con el tema, cada página responde 200 y
# sin avisos de PHP (WP_DEBUG_DISPLAY está activo en docker-compose.yml).
# Uso: bash scripts/render.sh [--conservar]   (--conservar deja WordPress en marcha al terminar)
set -euo pipefail
cd "$(dirname "$0")/.."
conservar=false; [[ "${1:-}" == --conservar ]] && conservar=true
$conservar || trap 'docker compose --profile cli down -v >/dev/null 2>&1 || true' EXIT

SIN_PLUGIN="${SIN_PLUGIN:-0}" bash scripts/instalar-local.sh
set -a; source .env; set +a
URL="http://localhost:${WP_PORT:-8080}"

fallos=0
for ruta in / /servicios/ /el-metodo/ /contacto/ /aviso-legal/ /privacidad/ /cookies/ /no-existe/; do
  esperado=200; [[ "$ruta" == /no-existe/ ]] && esperado=404
  cuerpo="$(mktemp)"
  codigo="$(curl -s -o "$cuerpo" -w '%{http_code}' "$URL$ruta")"
  if [[ "$codigo" != "$esperado" ]]; then
    echo "FALLO  $ruta → $codigo (esperado $esperado)"; fallos=$((fallos + 1))
  elif grep -qiE '<b>(warning|notice|deprecated|fatal error|parse error)</b>|There has been a critical error' "$cuerpo"; then
    echo "FALLO  $ruta → avisos de PHP:"; grep -oiE '<b>(warning|notice|deprecated|fatal error|parse error)</b>:[^<]*' "$cuerpo" | head -5 | sed 's/^/       /'
    fallos=$((fallos + 1))
  elif ! grep -q 'wp-content/themes/morethanbrows' "$cuerpo"; then
    echo "FALLO  $ruta → la página no usa el tema morethanbrows"; fallos=$((fallos + 1))
  else
    echo "OK     $ruta → $codigo"
  fi
  rm -f "$cuerpo"
done
# El contenido vive en cada página (scripts/llenar-paginas.php) y publicar no pisa lo que se haya escrito.
wp() { docker compose run --rm -T wpcli wp "$@" 2>/dev/null; }
for ruta in / /servicios/ /el-metodo/ /contacto/; do
  html="$(curl -s "$URL$ruta")"
  secciones="$(grep -o '<section' <<<"$html" | wc -l)"
  if [[ "$(grep -o '<h1' <<<"$html" | wc -l)" == 1 && "$secciones" -gt 0 ]]; then echo "OK     $ruta: un h1 y $secciones secciones"
  else echo "FALLO  $ruta: sin su contenido"; fallos=$((fallos + 1)); fi
done
servicios="$(wp post list --post_type=page --name=servicios --field=ID --format=ids)"
wp post update "$servicios" --post_content='<!-- wp:paragraph --><p>Escrito por el centro</p><!-- /wp:paragraph -->' >/dev/null
wp eval-file - < scripts/llenar-paginas.php >/dev/null
html="$(curl -s "$URL/servicios/")"   # antes que grep -q: al cortar la tubería, curl daría error
if grep -q 'Escrito por el centro' <<<"$html" && ! grep -q '<section' <<<"$html"; then echo 'OK     lo escrito en una página no se pisa'
else echo 'FALLO  se ha pisado lo escrito en Servicios'; fallos=$((fallos + 1)); fi
# En el servidor, WP-CLI cree que la web es http://127.0.0.1 (wp-config.php de Lightsail): las imágenes tienen
# que guardarse con la dirección de verdad.
contacto="$(wp post list --post_type=page --name=contacto --field=ID --format=ids)"
wp post update "$contacto" --post_content='' >/dev/null
docker compose run --rm -T -e WORDPRESS_CONFIG_EXTRA="define('WP_HOME','http://127.0.0.1');define('WP_SITEURL','http://127.0.0.1');" \
  wpcli wp eval-file - < scripts/llenar-paginas.php >/dev/null 2>&1
html="$(wp post get "$contacto" --field=post_content)"
if grep -q "src=\"$URL/wp-content/themes/" <<<"$html" && ! grep -q '127\.0\.0\.1' <<<"$html"; then echo 'OK     las imágenes se guardan con la dirección de la web'
else echo 'FALLO  las imágenes de Contacto no llevan la dirección de la web'; fallos=$((fallos + 1)); fi
# Sin cuenta de Instagram conectada salen los seis cuadros del diseño, y no el aviso del plugin.
html="$(curl -s "$URL/")"
if [[ "$(grep -o 'class="mtb-instagram__hueco"' <<<"$html" | wc -l)" == 6 ]] && ! grep -q 'sbi_mod_error' <<<"$html"; then echo 'OK     Instagram sin cuenta: los seis cuadros del diseño'
else echo 'FALLO  Instagram sin cuenta: no salen los seis cuadros'; fallos=$((fallos + 1)); fi
# Seguridad (wp-content/mu-plugins): no se enseña el usuario y se frena a quien prueba contraseñas.
espero() { # espero <qué> <esperado> <lo que hay>
  if [[ "$2" == "$3" ]]; then echo "OK     $1"; else echo "FALLO  $1 → $3 (esperado $2)"; fallos=$((fallos + 1)); fi
}
codigo() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
entrar() { # entrar <contraseña> → 302 si entra
  codigo -b 'wordpress_test_cookie=WP%20Cookie%20check' --data-urlencode log=admin --data-urlencode "pwd=$1" -d testcookie=1 "$URL/wp-login.php"
}
espero 'la página de autor no existe' 404 "$(codigo "$URL/?author=1")"
espero 'ni redirige a la que lleva el usuario' '' "$(curl -s -o /dev/null -w '%{redirect_url}' "$URL/?author=1")"
espero 'la API no da los usuarios' '404 404' "$(codigo "$URL/wp-json/wp/v2/users") $(codigo "$URL/wp-json/wp/v2/users/1")"
espero 'xmlrpc no admite contraseñas' 1 "$(curl -s -H 'Content-Type: text/xml' --data "<methodCall><methodName>wp.getUsersBlogs</methodName><params><param><value>admin</value></param><param><value>$WP_ADMIN_PASSWORD</value></param></params></methodCall>" "$URL/xmlrpc.php" | grep -c '<int>405</int>')"
espero 'con la contraseña buena se entra' 302 "$(entrar "$WP_ADMIN_PASSWORD")"
for _ in 1 2 3 4; do entrar mala >/dev/null; done
espero 'tras cuatro fallos todavía se entra' 302 "$(entrar "$WP_ADMIN_PASSWORD")"
for _ in 1 2 3 4 5; do entrar mala >/dev/null; done
espero 'tras cinco, ni con la buena' 200 "$(entrar "$WP_ADMIN_PASSWORD")"
aviso() { curl -s -d "log=$1&pwd=mala" "$URL/wp-login.php" | grep -o 'id="login_error">[^<]*'; }
espero 'el mensaje es el mismo exista o no el usuario' "$(aviso nadie)" "$(aviso admin)"
(( fallos == 0 )) || { echo "RENDER: FALLO · $fallos comprobación(es)"; exit 1; }
echo "RENDER: OK"
