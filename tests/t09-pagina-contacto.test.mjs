// Tarea 9 — Página Contacto: cabecera, dónde estamos (datos y mapa) y formas de contactar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  URL_INSTAGRAM, URL_RESERVA, bloques, deTipo, enlaces, expandir, ficheroDePatron, partesIncluidas,
  patronesIncluidos, texto, titulos,
} from './lib/tema.mjs';

test('la plantilla page-contacto: cabecera, main con sus tres secciones en orden y pie (sin banda de reserva)', () => {
  const b = bloques('templates/page-contacto.html');
  assert.deepEqual(partesIncluidas(b), ['header', 'footer']);
  const main = deTipo(b, 'core/group').filter((g) => g.attrs.tagName === 'main');
  assert.equal(main.length, 1);
  assert.deepEqual(patronesIncluidos(main[0].innerBlocks), [
    'morethanbrows/contacto-cabecera',
    'morethanbrows/contacto-datos',
    'morethanbrows/contacto-tarjetas',
  ]);
});

test('cabecera de Contacto: fondo rosa secundario, antetítulo, h1 y entradilla', () => {
  const b = bloques(ficheroDePatron('morethanbrows/contacto-cabecera'));
  assert.equal(b.find((x) => x.blockName).attrs.backgroundColor, 'secondary');
  const ante = deTipo(b, 'core/paragraph').find((p) => p.attrs.className === 'is-style-antetitulo');
  assert.match(ante?.innerHTML ?? '', />Contacto</);
  assert.deepEqual(titulos(b), [{ nivel: 1, texto: 'Te esperamos en el estudio' }]);
  assert.match(texto(b), /Escríbenos o llámanos para cualquier duda\. Para reservar, lo más rápido es hacerlo online\./);
});

test('dónde estamos: h2, los cuatro datos del centro y el mapa con consentimiento', () => {
  const b = bloques(ficheroDePatron('morethanbrows/contacto-datos'));
  assert.deepEqual(titulos(b), [{ nivel: 2, texto: 'Dónde estamos' }]);
  const t = texto(b);
  for (const dato of ['Calle Bolonia, 4', '50008 Zaragoza', 'Lunes a viernes', '10:00 a 14:00 y 15:00 a 20:00',
    '649 227 139', '@morethanbrows.zgz']) {
    assert.ok(t.includes(dato), `falta «${dato}»`);
  }
  assert.ok(enlaces(b).includes('tel:+34649227139'));
  assert.deepEqual(patronesIncluidos(b), ['morethanbrows/mapa']);
});

test('formas de contactar: tres tarjetas enlazadas (llamar, Instagram y reservar)', () => {
  const b = bloques(ficheroDePatron('morethanbrows/contacto-tarjetas'));
  const tarjetas = deTipo(b, 'core/group').filter((g) => /\bmtb-tarjeta\b/.test(g.attrs.className ?? ''));
  assert.equal(tarjetas.length, 3);
  const esperadas = [
    ['Llámanos', '649 227 139', 'tel:+34649227139'],
    ['Escríbenos por Instagram', '@morethanbrows.zgz', URL_INSTAGRAM],
    ['Reserva online', 'Elige día y hora en un minuto', URL_RESERVA],
  ];
  tarjetas.forEach((tarjeta, i) => {
    const [titulo, detalle, url] = esperadas[i];
    assert.deepEqual(titulos([tarjeta]).map((x) => x.texto), [titulo]);
    assert.ok(texto([tarjeta]).includes(detalle), detalle);
    assert.ok(enlaces([tarjeta]).includes(url), url);
  });
  const rejilla = deTipo(b, 'core/group').find((g) => g.attrs.layout?.type === 'grid');
  assert.equal(rejilla?.attrs.layout.columnCount, 3);
});

test('la página completa: un h1, títulos sin saltos y sin la banda de reserva', () => {
  const b = expandir('templates/page-contacto.html');
  const t = titulos(b);
  assert.equal(t.filter((x) => x.nivel === 1).length, 1);
  assert.ok(!t.some((x) => x.texto === 'Reserva tu cita en un minuto'));
  for (let i = 1; i < t.length; i++) assert.ok(t[i].nivel <= t[i - 1].nivel + 1, `salto en «${t[i].texto}»`);
});
