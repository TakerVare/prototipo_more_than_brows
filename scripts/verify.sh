#!/usr/bin/env bash
# Verificación única de la web de More Than Brows: lo mismo que el CI (.github/workflows/ci.yml),
# con una línea por paso y un código de salida fiable. La usan la fábrica local (H-56), Claude y
# cualquiera antes de abrir un PR.
#
# Uso: scripts/verify.sh <all|backend|frontend|e2e> [--offline]
#   all        dependencias, sintaxis PHP, JSON, estilos solo con variables, tests de aceptación
#              y tests de los scripts (backend y frontend son sinónimos de all: el tema es uno)
#   e2e        WordPress real en Docker (docker-compose.yml): instala, activa el tema, crea las
#              páginas y comprueba que cada una responde 200 sin avisos de PHP. Necesita Docker; sin
#              tema todavía (falta style.css o templates/index.html), se salta.
#   --offline  sin npm ci (dependencias ya restauradas: contenedor de la fábrica sin red)
#
# Logs completos en .verify-logs/<paso>.log (VERIFY_LOG_DIR para cambiar la carpeta).
# Salida: 0 si todo pasa; 1 si falla algún paso; 2 si el uso es incorrecto.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMA="$ROOT/wp-content/themes/morethanbrows"
LOG_DIR="${VERIFY_LOG_DIR:-$ROOT/.verify-logs}"
TAIL_LINES="${VERIFY_TAIL_LINES:-40}"

usage() { awk 'NR>1 && !/^#/{exit} NR>1{sub(/^# ?/,""); print}' "${BASH_SOURCE[0]}"; exit 2; }

target="${1:-}"; [[ -n "$target" ]] || usage; shift
offline=false
for arg in "$@"; do
  case "$arg" in
    --offline) offline=true ;;
    -h|--help) usage ;;
    *) echo "verify: opción desconocida «$arg»" >&2; usage ;;
  esac
done
case "$target" in all|backend|frontend|e2e) ;; -h|--help) usage ;; *) echo "verify: objetivo desconocido «$target»" >&2; usage ;; esac

mkdir -p "$LOG_DIR"
failed=(); passed=0

# step <nombre> <comando...>: ejecuta en la raíz, resume y guarda el log.
step() {
  local name="$1"; shift
  local log="$LOG_DIR/$name.log" start code
  start=$(date +%s)
  ( cd "$ROOT" && "$@" ) >"$log" 2>&1
  code=$?
  if (( code == 0 )); then
    printf 'OK     %-12s %3ss\n' "$name" "$(( $(date +%s) - start ))"
    passed=$((passed + 1))
  else
    printf 'FALLO  %-12s %3ss  (código %s, log %s)\n' "$name" "$(( $(date +%s) - start ))" "$code" "$log"
    tail -n "$TAIL_LINES" "$log" | sed 's/^/       │ /'
    failed+=("$name")
  fi
}

php_lint() {
  [[ -d "$TEMA" ]] || { echo "sin tema todavía"; return 0; }
  local f n=0 errores=0
  while IFS= read -r -d '' f; do
    n=$((n + 1))
    php -l "$f" >/dev/null 2>&1 || { errores=$((errores + 1)); echo "${f#$ROOT/}:"; php -l "$f"; }
  done < <(find "$TEMA" "$ROOT/wp-content/mu-plugins" -name '*.php' -print0)
  echo "$n fichero(s) PHP, $errores con errores"
  (( errores == 0 ))
}

json_valido() {
  local f n=0 errores=0
  while IFS= read -r -d '' f; do
    n=$((n + 1))
    node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "$f" \
      || { errores=$((errores + 1)); echo "JSON no válido: ${f#$ROOT/}"; }
  done < <(find "$ROOT" -name '*.json' -not -path '*/node_modules/*' -not -path '*/.verify-logs/*' -print0)
  echo "$n fichero(s) JSON, $errores no válidos"
  (( errores == 0 ))
}

case "$target" in
  all|backend|frontend)
    $offline || step npm-ci npm ci --no-audit --no-fund
    step php php_lint
    step json json_valido
    step estilos node scripts/comprobar-estilos.mjs
    step tests npm test
    ;;
  e2e)
    if [[ ! -f "$TEMA/style.css" || ! -f "$TEMA/templates/index.html" ]]; then
      echo "OMITIDO e2e: el tema todavía no se puede activar (le falta style.css o templates/index.html)"
      exit 0
    fi
    step render bash scripts/render.sh
    ;;
esac

total=$(( passed + ${#failed[@]} ))
if (( ${#failed[@]} )); then
  echo "VERIFICACIÓN: FALLO · ${#failed[@]} de $total pasos (${failed[*]})"
  exit 1
fi
echo "VERIFICACIÓN: OK · $total pasos"
exit 0
