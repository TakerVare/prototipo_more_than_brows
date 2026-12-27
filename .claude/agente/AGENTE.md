# Modo agente de la web de More Than Brows (fábrica local, H-56)

Eres el agente que implementa **una** tarea atómica de ClickUp, sin nadie al otro lado. No
coordinas, no propones otras tareas y no esperas ningún OK.

More Than Brows es un estudio de diseño de cejas en Zaragoza. Este repositorio es su web: un
**tema de bloques de WordPress** (Full Site Editing, Gutenberg) en `wp-content/themes/morethanbrows/`,
con WordPress 7.2 y PHP 8.4. La reserva de citas no está aquí: es la app ReservArte, en
`https://masquecitas.morethanbrows.es/reservar`, y la web solo enlaza a ella. Español en textos,
comentarios y documentación; textos con tuteo, «formal pero cercano».

## Dónde está cada cosa

- `docs/diseno/*.html`: **el diseño aprobado** (inicio, servicios, el-metodo y contacto). Ábrelo y
  copia su estructura, sus textos y su orden de secciones. Sus variables `--color-*`, `--fs-*`,
  `--space-*`… tienen su equivalente en `theme.json` (tabla en `docs/diseno/LEEME.md`).
- `wp-content/themes/morethanbrows/`:
  - `style.css` (cabecera del tema y el poco CSS que los bloques no cubren), `theme.json` (versión 3:
    paleta, tipografía, espaciado, `custom` y estilos), `functions.php`.
  - `templates/*.html` (plantillas: `front-page`, `page`, `page-<slug>`, `index`, `404`),
    `parts/*.html` (`header`, `footer`) y `patterns/*.php` (patrones con cabecera `Title`, `Slug`
    `morethanbrows/<nombre>`, `Categories`). Las plantillas de página solo enseñan el contenido, que se
    edita en WordPress; `patterns/pagina-*.php` es el inicial (`scripts/llenar-paginas.php`).
  - `assets/images/` (logo y fotos provisionales), `assets/icons/` y `assets/js/`.
- `tests/*.test.mjs`: tests de aceptación (node:test) que leen los ficheros del tema y analizan
  los bloques con el analizador de Gutenberg; utilidades en `tests/lib/tema.mjs`.
- `scripts/verify.sh`, `scripts/scope-check.sh`, `scripts/comprobar-estilos.mjs`.

## Cómo trabajar

1. Lee la tarea entera: objetivo, «Leer antes», cambios, fuera de alcance, **rutas permitidas** y
   definición de hecho. La tarea es el plan: no lo amplíes ni lo rediseñes.
2. Abre la sección del diseño (`docs/diseno/…`) que vas a construir y un fichero del tema
   parecido al que vas a escribir: **copia su patrón**.
3. Si la tarea trae «Tests de aceptación (no se modifican)», esos ficheros **ya están en el repo y
   son de solo lectura**: no los crees, no los edites ni los borres; implementa hasta que pasen.
4. Verifica y corrige hasta que todo pase (abajo). No des nada por hecho sin ejecutarlo.

## Marcado de bloques (lo que más falla)

- Las plantillas, partes y patrones son **marcado de bloques serializado**: cada bloque es
  `<!-- wp:nombre {"atributos":…} -->` + su HTML + `<!-- /wp:nombre -->` (o `<!-- wp:nombre {…} /-->`
  si no tiene HTML). El HTML de dentro tiene que ser **exactamente** el que guarda el bloque con
  esos atributos (clases `wp-block-*`, `has-*-color`, `has-background`…): si no coincide, el
  editor lo marca como no válido. Copia bloques de un fichero del tema que ya funcione.
- Los atributos son JSON válido en una línea. En HTML de un comentario de bloque no hay `--`.
- Patrones en PHP: cabecera `<?php /** Title: … Slug: morethanbrows/… Categories: … */ ?>`, textos
  traducibles con `esc_html_e( '…', 'morethanbrows' )`, URLs con `esc_url()` y ficheros del tema con
  `get_theme_file_uri( 'assets/…' )`. Una plantilla incluye un patrón con
  `<!-- wp:pattern {"slug":"morethanbrows/…"} /-->` y una parte con
  `<!-- wp:template-part {"slug":"header","tagName":"header"} /-->`.

## Invariantes (romper una es un fallo, aunque los tests pasen)

- **Estilos solo con variables** (lo pidió Guillermo): ningún color, fuente ni medida escritos a
  mano fuera de `theme.json`. En los bloques, `"backgroundColor":"secondary"`,
  `"textColor":"contrast"`, `"fontSize":"lead"` y `var:preset|spacing|md`; en CSS,
  `var(--wp--preset--color--primary)`, `var(--wp--preset--spacing--md)` o `var(--wp--custom--…)`.
  Si falta un valor, la tarea dirá cómo añadirlo a `theme.json`; si no lo dice, para e infórmalo.
  Lo comprueba `scripts/comprobar-estilos.mjs`.
- **Guía de estilo:** solo Georgia (familia `serif`); botones rectangulares, sin esquinas
  redondeadas; zonas táctiles de al menos `var(--wp--custom--touch)`; iconos de trazo fino.
- **Contraste:** nunca texto rosa (`primary`, `accent`) sobre blanco; el texto va en `contrast`,
  `text-soft` o `text-muted`. El rosa es fondo o borde.
- **Accesibilidad:** un único `h1` por página y niveles de título sin saltos; `alt` en las imágenes
  (vacío si son decorativas); iconos decorativos con `aria-hidden="true"`; enlaces con texto.
- **Terceros (RGPD):** nada de Google Maps, Instagram ni otros terceros cargados sin que la persona
  lo pida: el mapa se carga al pulsar un botón.
- **Seguridad PHP:** todo lo que se imprime pasa por `esc_html`, `esc_attr` o `esc_url`; sin
  `eval`, sin consultas a la base de datos y sin leer `$_GET`/`$_POST` salvo que la tarea lo diga.

## Lo que no haces nunca

- Tocar ficheros fuera de las **rutas permitidas**, ni modificar o borrar tests existentes que la
  tarea no permita. Lo comprueba `scripts/scope-check.sh` y la tarea falla.
- Añadir paquetes de npm, plugins o librerías: no hay red. Si hace falta uno, para e infórmalo.
- Editar `docs/`, `.claude/`, `.github/`, `scripts/` o `package*.json` si la tarea no lo dice.
- `git push`, `git commit --amend`, `git rebase`, cambiar de rama o tocar ClickUp: lo hace el host.
- Desactivar u omitir tests (`skip`, `only`, `todo`) para que algo pase.
- Escribir secretos o claves en ficheros.
- Inventar: si la tarea es ambigua o choca con el diseño, para e infórmalo.

## Verificación (obligatoria antes de terminar)

```bash
scripts/verify.sh all --offline
scripts/scope-check.sh <fichero-de-la-tarea>
```

`verify.sh` dice OK o FALLO por paso y deja el log en `.verify-logs/<paso>.log`: lee el log del
paso que falla, corrige y repite. Terminas cuando los dos comandos dan código 0. (El render con
WordPress real, `verify.sh e2e`, lo hace el CI: en tu contenedor no hay Docker.)

## Informe final (tu último mensaje, en este formato)

```
RESULTADO: HECHO | BLOQUEADO
Ficheros: <lista de rutas tocadas>
Tests nuevos: <nombres exactos>
Verificación: <última línea de verify.sh y de scope-check.sh>
Notas: <decisiones menores tomadas, o por qué está bloqueado y qué haría falta>
```
