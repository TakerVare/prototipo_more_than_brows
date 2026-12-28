# Web de More Than Brows

Tema de bloques de WordPress (Gutenberg) de More Than Brows, estudio de diseño de cejas en
Zaragoza. La reserva de citas es la app ReservArte (`https://masquecitas.morethanbrows.es/reservar`); la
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

## Editar el contenido

Los textos y las fotos de Inicio, Servicios, El método y Contacto, y los de las páginas legales, se cambian en
WordPress, en **Páginas**. La cabecera y el pie, comunes a todas, en Apariencia → Editor. Lo que se cambie ahí no
vuelve al repositorio, y publicar no lo pisa.

En el repositorio está el diseño (`theme.json`, `style.css`) y el contenido inicial: `patterns/pagina-*.php` junta las
secciones de cada página y `scripts/llenar-paginas.php` lo pone en las que estén vacías. Cambiar el texto de un patrón
no cambia las páginas que ya lo tienen.

## Publicar

`bash scripts/publicar.sh` sube a https://morethanbrows.es el tema de `origin/develop` y comprueba que
cada página sale completa. Fusionar no publica. El servidor es una instancia de Lightsail (París) y
hace falta su clave SSH.

Con el tema van la seguridad de WordPress (`wp-content/mu-plugins/`: cinco intentos de entrada y a esperar
15 minutos, el usuario oculto y los complementos al día solos) y la de Apache (`servidor/seguridad.conf`).
Si alguien del centro se queda fuera por fallar la contraseña, basta con esperar.

Los botones de reserva muestran «Funcionalidad en construcción» (`assets/js/reserva.js`) hasta que la
aplicación de reservas esté en producción.

## Instagram

El tema muestra el feed con el bloque del plugin (`smashballoon/instagram-feed`, feed 1). Hay que
prepararlo una vez en el escritorio de WordPress, con la cuenta de More Than Brows:

1. «Instagram Feed» → «All Feeds» → «Add New»: conectar la cuenta @morethanbrows.zgz (crea el feed 1).
2. «Settings» → «Advanced» → «GDPR»: «Yes». Así las imágenes se sirven desde la propia web y no se
   cargan de Instagram sin consentimiento.

El aspecto lo pone el tema (`style.css`), con los ajustes que tenga el plugin: seis publicaciones
cuadradas en una fila (dos por fila en el móvil), sin su cabecera ni sus botones. El feed tiene que
traer al menos seis.

Sin cuenta conectada, la sección enseña los seis cuadros del diseño en lugar de las fotos.

## Licencia

GPL-2.0-or-later, como WordPress. El logo y las fotos son de More Than Brows.
