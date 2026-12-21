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
(( fallos == 0 )) || { echo "RENDER: FALLO · $fallos página(s)"; exit 1; }
echo "RENDER: OK"
