// Tarea 4 — Inicio: resumen de servicios (sin precios ni duraciones) y resumen del método.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloques, deTipo, enlaces, ficheroDePatron, leer, texto, titulos } from './lib/tema.mjs';

test('servicios: sección con ancla #servicios, antetítulo y h2 del diseño', () => {
  const b = bloques(ficheroDePatron('morethanbrows/servicios-resumen'));
  const raiz = b.find((x) => x.blockName);
  assert.equal(raiz.attrs.tagName, 'section');
  assert.equal(raiz.attrs.anchor, 'servicios');
  assert.match(raiz.innerHTML, /<section id="servicios"/);
  const ante = deTipo(b, 'core/paragraph').find((p) => p.attrs.className === 'is-style-antetitulo');
  assert.match(ante?.innerHTML ?? '', />Servicios</);
  assert.deepEqual(titulos(b)[0], { nivel: 2, texto: 'Cada ceja, un diseño propio' });
  assert.ok(enlaces(b).includes('/servicios/'), 'enlace «Ver todos los servicios»');
  assert.match(texto(b), /Ver todos los servicios/);
});

test('servicios: tres tarjetas con número, h3 y descripción; la segunda destacada', () => {
  const b = bloques(ficheroDePatron('morethanbrows/servicios-resumen'));
  assert.deepEqual(titulos(b).slice(1), [
    { nivel: 3, texto: 'Consulta inicial' },
    { nivel: 3, texto: 'Diseño de cejas personalizado' },
    { nivel: 3, texto: 'Mantenimiento mensual' },
  ]);
  const tarjetas = deTipo(b, 'core/group').filter((g) => /\bmtb-tarjeta\b/.test(g.attrs.className ?? ''));
  assert.equal(tarjetas.length, 3);
  assert.equal(tarjetas[1].attrs.backgroundColor, 'secondary', 'la destacada lleva fondo rosa secundario');
  assert.match(tarjetas[1].attrs.className, /\bmtb-tarjeta--destacada\b/);
  assert.equal(tarjetas[0].attrs.backgroundColor, undefined);
  const t = texto(b);
  assert.match(t, /01/);
  assert.match(t, /02 · El más pedido/);
  assert.match(t, /03/);
  assert.match(t, /Analizamos tu rostro y tu ceja natural y te proponemos el diseño que mejor te va\./);
  assert.match(t, /Medición, diseño y depilación a medida, con el acabado que hemos elegido juntas\./);
  assert.match(t, /Repasamos tu diseño cada mes para que no pierda la forma\./);
});

test('servicios: sin precios ni duraciones (decisión de Guillermo)', () => {
  const t = texto(bloques(ficheroDePatron('morethanbrows/servicios-resumen')));
  assert.doesNotMatch(t, /€|\beuros?\b|\d+\s*min\b|minutos|\bhoras?\b/i);
});

test('servicios: las tarjetas van en una rejilla de tres columnas que se adapta', () => {
  const b = bloques(ficheroDePatron('morethanbrows/servicios-resumen'));
  const rejilla = deTipo(b, 'core/group').find((g) => g.attrs.layout?.type === 'grid');
  assert.ok(rejilla);
  assert.equal(rejilla.attrs.layout.columnCount, 3);
  assert.equal(rejilla.attrs.layout.minimumColumnWidth, 'var(--wp--custom--column--md)');
});

test('método: fondo gris claro, ancla #metodo, foto, antetítulo, h2 y tres pasos numerados', () => {
  const b = bloques(ficheroDePatron('morethanbrows/metodo-resumen'));
  const raiz = b.find((x) => x.blockName);
  assert.equal(raiz.attrs.backgroundColor, 'surface');
  assert.equal(raiz.attrs.anchor, 'metodo');
  assert.equal(deTipo(b, 'core/image').length, 1);
  assert.match(deTipo(b, 'core/image')[0].innerHTML, /alt="[^"]+"/);
  const ante = deTipo(b, 'core/paragraph').find((p) => p.attrs.className === 'is-style-antetitulo');
  assert.match(ante?.innerHTML ?? '', />El método</);
  assert.deepEqual(titulos(b), [{ nivel: 2, texto: 'Más que unas cejas: un diseño que te acompaña' }]);

  const listas = deTipo(b, 'core/list');
  assert.equal(listas.length, 1);
  assert.equal(listas[0].attrs.ordered, true, 'lista ordenada: son pasos');
  const pasos = deTipo(b, 'core/list-item').map((li) => li.innerHTML.replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(pasos, [
    'Escuchamos. Qué te gusta, qué no y cuánto tiempo quieres dedicarle.',
    'Medimos y diseñamos. Proporciones de tu rostro, nunca una plantilla.',
    'Cuidamos el resultado. Seguimiento mensual y recordatorio de tu próxima cita.',
  ]);
  for (const li of deTipo(b, 'core/list-item')) assert.match(li.innerHTML, /<strong>[^<]+<\/strong>/);
  assert.ok(enlaces(b).includes('/el-metodo/'), 'enlace a la página del método');
});

test('el CSS dibuja el borde de las tarjetas con variables (rosa en la destacada)', () => {
  const css = leer('style.css');
  assert.match(css, /\.mtb-tarjeta\s*\{[^}]*border:\s*var\(--wp--custom--line\) solid var\(--wp--preset--color--surface\)/);
  assert.match(css, /\.mtb-tarjeta--destacada\s*\{[^}]*border-color:\s*var\(--wp--preset--color--primary\)/);
});
