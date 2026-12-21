// Tarea 3 — Inicio: presentación (hero) y valores, con sus iconos de trazo fino.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  URL_RESERVA, bloques, cabeceraPatron, deTipo, existe, ficheroDePatron, leer, texto, titulos,
} from './lib/tema.mjs';

const ICONOS = ['persona', 'medida', 'calendario', 'reloj'];

test('los dos patrones existen en la categoría del tema', () => {
  for (const slug of ['morethanbrows/inicio-hero', 'morethanbrows/valores']) {
    const f = ficheroDePatron(slug);
    assert.ok(f, `falta el patrón ${slug}`);
    assert.match(cabeceraPatron(f).Categories, /\bmorethanbrows\b/);
  }
});

test('hero: antetítulo, h1, entradilla y los dos botones del diseño', () => {
  const b = bloques(ficheroDePatron('morethanbrows/inicio-hero'));
  const parrafos = deTipo(b, 'core/paragraph');
  assert.equal(parrafos[0].attrs.className, 'is-style-antetitulo');
  assert.match(parrafos[0].innerHTML, /Estudio de cejas · Zaragoza/);
  assert.deepEqual(titulos(b), [{ nivel: 1, texto: 'Diseño de cejas personalizado' }]);
  const entradilla = parrafos.find((p) => /Estudiamos la forma de tu rostro/.test(p.innerHTML));
  assert.ok(entradilla, 'falta la entradilla del diseño');
  assert.equal(entradilla.attrs.fontSize, 'lead');
  assert.equal(entradilla.attrs.textColor, 'text-soft');
  assert.match(texto(b), /Y después la cuidamos contigo, mes a mes\./);

  const botones = deTipo(b, 'core/button');
  assert.equal(botones.length, 2);
  assert.match(botones[0].innerHTML, new RegExp(`href="${URL_RESERVA}"[^>]*>Reserva tu cita<`));
  assert.doesNotMatch(botones[0].attrs.className ?? '', /is-style-outline/);
  assert.match(botones[1].innerHTML, /href="\/servicios\/"[^>]*>Ver servicios</);
  assert.equal(botones[1].attrs.className, 'is-style-outline');
});

test('hero: hueco de foto provisional con alt, a dos columnas con el texto', () => {
  const f = ficheroDePatron('morethanbrows/inicio-hero');
  const b = bloques(f);
  assert.equal(deTipo(b, 'core/columns').length, 1);
  assert.equal(deTipo(b, 'core/column').length, 2);
  const img = deTipo(b, 'core/image');
  assert.equal(img.length, 1);
  assert.match(leer(f), /get_theme_file_uri\(\s*'assets\/images\/foto-pendiente\.svg'\s*\)/);
  assert.match(img[0].innerHTML, /alt="[^"]+"/, 'la foto tiene un alt que la describe');
  assert.equal(img[0].attrs.aspectRatio, '4/5');
});

test('valores: los cuatro del diseño, cada uno con icono decorativo, título y texto', () => {
  const f = ficheroDePatron('morethanbrows/valores');
  const b = bloques(f);
  assert.deepEqual(titulos(b).map((t) => t.texto), [
    'Trato cercano y humano', 'Conocimiento experto', 'Seguimiento mensual', 'Agenda sencilla',
  ]);
  for (const t of titulos(b)) assert.equal(t.nivel, 2, 'h2: van justo después del h1 de la página');
  for (const h of deTipo(b, 'core/heading')) assert.equal(h.attrs.fontSize, 'lead');
  const t = texto(b);
  assert.match(t, /Te escuchamos antes de empezar: qué buscas y cómo es tu día a día\./);
  assert.match(t, /Medición y diseño con técnica, no a ojo\./);
  assert.match(t, /Mantenemos tu diseño cita a cita para que siempre esté en su punto\./);
  assert.match(t, /Reserva, cambia o cancela tu cita online, cuando te venga bien\./);

  const iconos = deTipo(b, 'core/image');
  assert.equal(iconos.length, 4);
  for (const i of iconos) assert.match(i.innerHTML, /alt=""/, 'icono decorativo: alt vacío');
  const php = leer(f);
  for (const n of ICONOS) assert.match(php, new RegExp(`get_theme_file_uri\\(\\s*'assets/icons/${n}\\.svg'\\s*\\)`));
});

test('valores: sección con etiqueta accesible y rejilla adaptable desde la variable de columna', () => {
  const b = bloques(ficheroDePatron('morethanbrows/valores'));
  const raiz = b.find((x) => x.blockName);
  assert.equal(raiz.attrs.tagName, 'section');
  assert.equal(raiz.attrs.ariaLabel, 'Por qué More Than Brows');
  const rejilla = deTipo(b, 'core/group').find((g) => g.attrs.layout?.type === 'grid');
  assert.ok(rejilla, 'los valores van en un grupo con layout grid');
  assert.equal(rejilla.attrs.layout.minimumColumnWidth, 'var(--wp--custom--column--sm)');
});

test('iconos SVG de trazo fino que heredan el color (currentColor), sin relleno', () => {
  for (const n of ICONOS) {
    assert.ok(existe(`assets/icons/${n}.svg`), `falta assets/icons/${n}.svg`);
    const svg = leer(`assets/icons/${n}.svg`);
    assert.match(svg, /^<svg[^>]*viewBox="0 0 24 24"/);
    assert.match(svg, /stroke="currentColor"/);
    assert.match(svg, /fill="none"/);
    assert.match(svg, /stroke-width="1(\.\d+)?"/);
  }
});

test('el CSS pinta la línea rosa de cada valor y el tamaño de los iconos con variables', () => {
  const css = leer('style.css');
  assert.match(css, /\.mtb-valor\s*\{[^}]*border-left:\s*var\(--wp--custom--line\) solid var\(--wp--preset--color--primary\)/);
  assert.match(css, /\.mtb-icono img\s*\{[^}]*width:\s*var\(--wp--custom--icon\)/);
});
