# Diseño aprobado de la web (21-dic-2026)

Maquetas HTML de las cuatro páginas, aprobadas por Guillermo: `inicio.html`, `servicios.html`,
`el-metodo.html` y `contacto.html`. Son la referencia de estructura, textos y orden de secciones.
No son WordPress: se traducen a bloques de Gutenberg en el tema.

Decisiones del diseño: sin precios ni duraciones en las tarjetas de servicio; «El método» sin la
sección «Quién está detrás»; Contacto sin banda de reserva; los huecos de foto
(`data-picture-slot`) esperan las fotos de More Than Brows.

## Variables de la maqueta → theme.json

| Maqueta | theme.json | En bloques | En CSS |
|---|---|---|---|
| `--color-base` #FFFFFF | paleta `base` | `"backgroundColor":"base"` | `var(--wp--preset--color--base)` |
| `--color-contrast` #1A1A1A | paleta `contrast` | `"textColor":"contrast"` | `var(--wp--preset--color--contrast)` |
| `--color-primary` #FFB6C1 | paleta `primary` | | `var(--wp--preset--color--primary)` |
| `--color-secondary` #FFE4E1 | paleta `secondary` | | |
| `--color-accent` #FFC0CB (hover) | paleta `accent` | | |
| `--color-surface` #F5F5F5 | paleta `surface` | | |
| `--color-text-soft` #4D4D4D | paleta `text-soft` | | |
| `--color-text-muted` #666666 | paleta `text-muted` | | |
| `--color-on-dark-muted` #CCCCCC | paleta `on-dark-muted` | | |
| `--font-serif` Georgia | familia `serif` | `"fontFamily":"serif"` | `var(--wp--preset--font-family--serif)` |
| `--fs-small` … `--fs-h1` | tamaños `small`, `body`, `lead`, `h3`, `h2`, `h1` | `"fontSize":"lead"` | `var(--wp--preset--font-size--lead)` |
| `--space-xs` … `--space-section` | espaciado `xs`, `sm`, `md`, `lg`, `xl`, `xxl`, `section` | `var:preset\|spacing\|md` | `var(--wp--preset--spacing--md)` |
| `--content-max` 75rem | `layout.wideSize` | `"align":"wide"` | `var(--wp--style--global--wide-size)` |
| `--touch`, `--line`, `--logo-h`, `--icon`, `--measure`… | `settings.custom` | | `var(--wp--custom--touch)`… |
| `--lh-tight`, `--lh-body`, `--tracking-eyebrow` | `settings.custom` | | `var(--wp--custom--line-height--body)`… |
