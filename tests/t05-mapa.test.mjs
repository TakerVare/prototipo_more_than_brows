// Tarea 5 — Mapa con consentimiento: Google Maps solo se carga al pulsar «Ver el mapa» (RGPD).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { bloques, deTipo, ficheroDePatron, leer, marcado } from './lib/tema.mjs';

const DIRECCION = 'Calle Bolonia, 4, 50008 Zaragoza';

test('el patrón del mapa es un contenedor con la dirección, un aviso y un botón, sin iframe', () => {
  const f = ficheroDePatron('morethanbrows/mapa');
  assert.ok(f, 'falta el patrón morethanbrows/mapa');
  const b = bloques(f);
  const html = deTipo(b, 'core/html');
  assert.equal(html.length, 1, 'un bloque HTML personalizado');
  const m = marcado(f);
  assert.match(m, new RegExp(`<div class="mtb-mapa" data-direccion="${DIRECCION}">`));
  assert.match(m, /<button type="button" class="wp-element-button mtb-mapa__boton">/);
  assert.doesNotMatch(m, /<iframe/i);
  assert.doesNotMatch(m, /https?:|google\.[a-z]|googleapis|maps\./i, 'nada de Google se carga en el marcado inicial (nombrarlo en el aviso sí vale)');
  const php = leer(f);
  assert.match(php, /esc_html_e\(\s*'Ver el mapa',\s*'morethanbrows'\s*\)/);
  assert.match(php, /esc_html_e\(\s*'[^']*Google[^']*(IP|cookies)[^']*',\s*'morethanbrows'\s*\)/,
    'el aviso explica qué recibe Google al abrirlo');
});

// DOM mínimo para ejecutar assets/js/mapa.js sin navegador.
function dom({ cargando = false, conBoton = true, direccion = DIRECCION } = {}) {
  const oyentesDoc = {};
  const nodo = (tag) => ({
    tagName: tag.toUpperCase(), atributos: {}, hijos: [], clases: new Set(), oyentes: {}, className: '',
    setAttribute(k, v) { this.atributos[k] = String(v); },
    getAttribute(k) { return k in this.atributos ? this.atributos[k] : null; },
    addEventListener(t, fn) { (this.oyentes[t] ??= []).push(fn); },
    replaceChildren(...n) { this.hijos = n; },
    get classList() { const c = this.clases; return { add: (x) => c.add(x), contains: (x) => c.has(x) }; },
  });
  const documento = {
    readyState: cargando ? 'loading' : 'complete',
    addEventListener(t, fn) { (oyentesDoc[t] ??= []).push(fn); },
    createElement: (t) => nodo(t),
  };
  const boton = nodo('button');
  const contenedor = nodo('div');
  contenedor.ownerDocument = documento;
  if (direccion !== null) contenedor.setAttribute('data-direccion', direccion);
  contenedor.hijos = conBoton ? [boton] : [];
  contenedor.querySelector = (sel) => (sel === '.mtb-mapa__boton' && conBoton ? boton : null);
  documento.querySelectorAll = (sel) => (/\.mtb-mapa/.test(sel) && (direccion !== null || !/data-direccion/.test(sel)) ? [contenedor] : []);
  return { documento, contenedor, boton, oyentesDoc };
}

function ejecutar(d) {
  runInNewContext(leer('assets/js/mapa.js'), { document: d.documento, encodeURIComponent, window: {} });
}

test('mapa.js: no carga nada hasta que se pulsa el botón', () => {
  const d = dom();
  ejecutar(d);
  assert.equal(d.contenedor.hijos[0], d.boton, 'el contenido sigue siendo el aviso y el botón');
  assert.ok(d.boton.oyentes.click?.length, 'el botón escucha el clic');
});

test('mapa.js: al pulsar, cambia el contenido por el iframe de Google Maps con la dirección', () => {
  const d = dom();
  ejecutar(d);
  d.boton.oyentes.click[0]();
  assert.equal(d.contenedor.hijos.length, 1);
  const iframe = d.contenedor.hijos[0];
  assert.equal(iframe.tagName, 'IFRAME');
  const src = iframe.getAttribute('src');
  assert.ok(src.startsWith('https://www.google.com/maps?'), src);
  assert.ok(src.includes(`q=${encodeURIComponent(DIRECCION)}`), src);
  assert.ok(src.includes('output=embed'), src);
  assert.match(iframe.getAttribute('title') ?? '', /Bolonia/, 'el iframe tiene título accesible');
  assert.equal(iframe.getAttribute('loading'), 'lazy');
  assert.ok(d.contenedor.classList.contains('mtb-mapa--abierto'));
});

test('mapa.js: espera a DOMContentLoaded si la página aún se está cargando', () => {
  const d = dom({ cargando: true });
  ejecutar(d);
  assert.equal(d.boton.oyentes.click, undefined, 'todavía no ha enganchado el botón');
  d.oyentesDoc.DOMContentLoaded.forEach((fn) => fn());
  assert.ok(d.boton.oyentes.click?.length);
});

test('mapa.js: la dirección se codifica en la URL (no se inyecta tal cual)', () => {
  const d = dom({ direccion: 'Calle "rara" & <b>, 1' });
  ejecutar(d);
  d.boton.oyentes.click[0]();
  const src = d.contenedor.hijos[0].getAttribute('src');
  assert.ok(!/[<>"\s]/.test(src), src);
  assert.ok(src.includes(encodeURIComponent('Calle "rara" & <b>, 1')), src);
});

test('mapa.js: sin botón no falla', () => {
  const d = dom({ conBoton: false });
  assert.doesNotThrow(() => ejecutar(d));
});

test('functions.php registra el script diferido y solo lo carga en la portada y en Contacto', () => {
  const php = leer('functions.php');
  assert.match(php, /wp_register_script\(\s*'morethanbrows-mapa',\s*get_theme_file_uri\(\s*'assets\/js\/mapa\.js'\s*\)/);
  assert.match(php, /'strategy'\s*=>\s*'defer'/);
  assert.match(php, /is_front_page\(\)\s*\|\|\s*is_page\(\s*'contacto'\s*\)/);
  assert.match(php, /wp_enqueue_script\(\s*'morethanbrows-mapa'\s*\)/);
});

test('el CSS da al hueco del mapa su alto mínimo y su fondo con variables', () => {
  const css = leer('style.css');
  assert.match(css, /\.mtb-mapa\s*\{[^}]*min-height:\s*var\(--wp--custom--map-min-height\)/);
  assert.match(css, /\.mtb-mapa\s*\{[^}]*background-color:\s*var\(--wp--preset--color--surface\)/);
  assert.match(css, /\.mtb-mapa__iframe\s*\{[^}]*width:\s*100%/);
});
