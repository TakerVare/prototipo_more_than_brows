# Web de More Than Brows

Tema de bloques de WordPress (Gutenberg) de More Than Brows, estudio de diseño de cejas en
Zaragoza. La reserva de citas es la app ReservArte (`https://citas.morethanbrows.es/reservar`); la
web enlaza a ella. Las publicaciones de Instagram se muestran con el plugin **Smash Balloon Social
Photo Feed** (`instagram-feed`).

- Tema: `wp-content/themes/morethanbrows/`. Diseño aprobado: `docs/diseno/`.
- Lo implementa la fábrica local de ReservArte por tareas atómicas de ClickUp (lista «Web More Than
  Brows»); instrucciones del agente en `.claude/agente/AGENTE.md`.
- Ramas: `develop` (integración, a donde van los PR) y `main` (lo publicado).

## Comprobar

```bash
npm ci
scripts/verify.sh all     # PHP, JSON, estilos solo con variables y tests de aceptación
scripts/verify.sh e2e     # WordPress real en Docker: cada página responde sin avisos
```

Requisitos: Node 24, PHP 8.2 o superior (CLI) y Docker para `e2e`.

## WordPress local

```bash
bash scripts/instalar-local.sh     # http://localhost:8080 (WP_PORT para otro puerto)
docker compose --profile cli down  # parar (añade -v para borrar la base)
```

Crea `.env` (sin versionar) con claves aleatorias, instala WordPress 7.2, activa el tema, instala
Smash Balloon y crea las páginas: Inicio (portada), Servicios, El método, Contacto, Aviso legal,
Política de privacidad y Política de cookies.

## Instagram

Smash Balloon se conecta a la cuenta de Instagram del centro desde el escritorio de WordPress
(«Instagram Feed» → «Settings» → «Connect»): lo hace More Than Brows con su cuenta. Sin conectar,
la sección de Instagram enseña un enlace al perfil.

## Licencia

GPL-2.0-or-later, como WordPress. El logo y las fotos son de More Than Brows.
