// Tarea 1 — Base del tema: style.css, theme.json (tokens de la guía de estilo) y functions.php.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existe, leer, themeJson } from './lib/tema.mjs';

const porSlug = (lista) => Object.fromEntries((lista ?? []).map((x) => [x.slug, x]));

test('style.css declara el tema con su dominio de textos y licencia GPL', () => {
  const css = leer('style.css');
  const cabecera = css.match(/^\/\*([\s\S]*?)\*\//)?.[1] ?? '';
  assert.match(cabecera, /^\s*Theme Name:\s*More Than Brows\s*$/m);
  assert.match(cabecera, /^\s*Text Domain:\s*morethanbrows\s*$/m);
  assert.match(cabecera, /^\s*Requires PHP:\s*8\.[2-9]\s*$/m);
  assert.match(cabecera, /^\s*Requires at least:\s*7\.\d\s*$/m);
  assert.match(cabecera, /^\s*License:\s*GNU General Public License v2 or later\s*$/m);
  assert.match(cabecera, /^\s*Version:\s*\d+\.\d+\.\d+\s*$/m);
});

test('theme.json es de la versión 3', () => {
  assert.equal(themeJson().version, 3);
});

test('la paleta es exactamente la de la guía, sin paleta por defecto ni colores libres', () => {
  const c = themeJson().settings.color;
  assert.equal(c.defaultPalette, false);
  assert.equal(c.custom, false);
  assert.equal(c.customGradient, false);
  assert.equal(c.defaultGradients, false);
  const paleta = Object.fromEntries(c.palette.map((x) => [x.slug, x.color.toUpperCase()]));
  assert.deepEqual(paleta, {
    base: '#FFFFFF',
    contrast: '#1A1A1A',
    primary: '#FFB6C1',
    secondary: '#FFE4E1',
    accent: '#FFC0CB',
    surface: '#F5F5F5',
    'text-soft': '#4D4D4D',
    'text-muted': '#666666',
    'on-dark-muted': '#CCCCCC',
  });
  for (const x of c.palette) assert.ok(x.name, `el color ${x.slug} necesita nombre para el editor`);
});

test('una sola familia tipográfica: Georgia, con slug serif', () => {
  const t = themeJson().settings.typography;
  assert.equal(t.fontFamilies.length, 1);
  assert.equal(t.fontFamilies[0].slug, 'serif');
  assert.match(t.fontFamilies[0].fontFamily, /^Georgia,/);
  assert.match(t.fontFamilies[0].fontFamily, /serif$/);
  assert.equal(t.fontFamilies[0].fontFace, undefined, 'Georgia es del sistema: sin fuentes descargadas');
});

test('tamaños de letra de la guía, sin los de WordPress ni tamaños libres', () => {
  const t = themeJson().settings.typography;
  assert.equal(t.defaultFontSizes, false);
  assert.equal(t.customFontSize, false);
  const tam = Object.fromEntries(t.fontSizes.map((x) => [x.slug, x.size]));
  assert.deepEqual(tam, {
    small: '0.875rem',
    body: '1rem',
    lead: '1.125rem',
    'title-small': '1.5rem',
    'title-medium': '2.25rem',
    'title-large': 'clamp(2.25rem, 5vw, 3rem)',
  });
  for (const x of t.fontSizes) assert.doesNotMatch(x.slug, /\d/, 'sin cifras en el slug: WordPress las separa (h1 → h-1)');
});

test('escala de espaciado de la guía (XS a XXL y sección), sin la de WordPress', () => {
  const s = themeJson().settings.spacing;
  assert.equal(s.defaultSpacingSizes, false);
  const esp = Object.fromEntries(s.spacingSizes.map((x) => [x.slug, x.size]));
  assert.deepEqual(esp, {
    xs: '0.5rem', sm: '1rem', md: '1.5rem', lg: '2rem', xl: '3rem', xxl: '4rem', section: '6rem',
  });
});

test('anchos de maquetación y valores propios en settings.custom', () => {
  const st = themeJson().settings;
  assert.equal(st.layout.wideSize, '75rem');
  assert.equal(st.layout.contentSize, '48rem');
  const c = st.custom;
  assert.equal(c.touch, '2.75rem');
  assert.equal(c.line, '1px');
  assert.equal(c['logo-height'], '1.875rem');
  assert.equal(c.icon, '1.75rem');
  assert.equal(c.measure, '30rem');
  assert.equal(c['map-min-height'], '22.5rem');
  assert.equal(c['underline-offset'], '0.375rem');
  assert.deepEqual(c.column, { xs: '10rem', sm: '14rem', md: '17.5rem', half: '26rem' });
  assert.deepEqual(c['line-height'], { tight: '1.15', body: '1.65' });
  assert.deepEqual(c.tracking, { eyebrow: '0.2em' });
  assert.equal(st.border?.radius, false, 'sin esquinas redondeadas (guía: botones rectangulares)');
});

test('estilos globales: Georgia, negro sobre blanco y botones rectangulares rosa con texto negro', () => {
  const s = themeJson().styles;
  assert.equal(s.color.background, 'var(--wp--preset--color--base)');
  assert.equal(s.color.text, 'var(--wp--preset--color--contrast)');
  assert.equal(s.typography.fontFamily, 'var(--wp--preset--font-family--serif)');
  assert.equal(s.typography.fontSize, 'var(--wp--preset--font-size--body)');
  const e = s.elements;
  assert.equal(e.h1.typography.fontSize, 'var(--wp--preset--font-size--title-large)');
  assert.equal(e.h2.typography.fontSize, 'var(--wp--preset--font-size--title-medium)');
  assert.equal(e.h3.typography.fontSize, 'var(--wp--preset--font-size--title-small)');
  assert.equal(String(e.heading.typography.fontWeight), '400');
  assert.equal(e.button.color.background, 'var(--wp--preset--color--primary)');
  assert.equal(e.button.color.text, 'var(--wp--preset--color--contrast)');
  assert.match(String(e.button.border.radius), /^0(px)?$/);
  assert.equal(e.button[':hover'].color.background, 'var(--wp--preset--color--accent)');
  assert.equal(e.link.color.text, 'var(--wp--preset--color--contrast)');
});

test('el botón contorno (is-style-outline) es negro sobre transparente', () => {
  const o = themeJson().styles.blocks['core/button'].variations.outline;
  assert.equal(o.border.color, 'var(--wp--preset--color--contrast)');
  assert.equal(o.color.text, 'var(--wp--preset--color--contrast)');
});

test('el estilo de párrafo «antetítulo» existe: registrado en PHP, con estilo en theme.json y CSS', () => {
  const php = leer('functions.php');
  assert.match(php, /register_block_style\(\s*'core\/paragraph'[\s\S]*?'name'\s*=>\s*'antetitulo'/);
  const v = themeJson().styles.blocks['core/paragraph'].variations.antetitulo;
  assert.equal(v.typography.fontSize, 'var(--wp--preset--font-size--small)');
  assert.equal(v.color.text, 'var(--wp--preset--color--text-muted)');
  const css = leer('style.css');
  assert.match(css, /\.is-style-antetitulo\s*\{[^}]*text-transform:\s*uppercase[^}]*\}/);
  assert.match(css, /\.is-style-antetitulo\s*\{[^}]*letter-spacing:\s*var\(--wp--custom--tracking--eyebrow\)[^}]*\}/);
});

test('functions.php carga style.css y registra la categoría de patrones del tema', () => {
  assert.ok(existe('functions.php'));
  const php = leer('functions.php');
  assert.match(php, /if\s*\(\s*!\s*defined\(\s*'ABSPATH'\s*\)\s*\)/, 'sale si se abre directamente');
  assert.match(php, /add_action\(\s*'wp_enqueue_scripts'/);
  assert.match(php, /wp_enqueue_style\([\s\S]*?get_stylesheet_uri\(\)/);
  assert.match(php, /register_block_pattern_category\(\s*'morethanbrows'/);
});

test('los botones y enlaces del menú tienen la zona táctil mínima y foco visible', () => {
  const css = leer('style.css');
  assert.match(css, /\.wp-element-button[^{]*\{[^}]*min-height:\s*var\(--wp--custom--touch\)/);
  assert.match(css, /:focus-visible[^{]*\{[^}]*outline:[^;]*var\(--wp--preset--color--contrast\)/);
});

test('las partes de plantilla se declaran: cabecera y pie', () => {
  const partes = porSlug((themeJson().templateParts ?? []).map((p) => ({ slug: p.name, ...p })));
  assert.equal(partes.header?.area, 'header');
  assert.equal(partes.footer?.area, 'footer');
});
