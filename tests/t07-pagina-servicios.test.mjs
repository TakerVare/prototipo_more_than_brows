// Tarea 7 — Página Servicios: cabecera, detalle de los tres servicios, preguntas frecuentes y reserva.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  URL_RESERVA, bloques, deTipo, expandir, ficheroDePatron, partesIncluidas, patronesIncluidos, texto,
  titulos,
} from './lib/tema.mjs';

test('la plantilla page-servicios: cabecera, main con sus cuatro secciones en orden y pie', () => {
  const b = bloques('templates/page-servicios.html');
  assert.deepEqual(partesIncluidas(b), ['header', 'footer']);
  const main = deTipo(b, 'core/group').filter((g) => g.attrs.tagName === 'main');
  assert.equal(main.length, 1);
  assert.deepEqual(patronesIncluidos(main[0].innerBlocks), [
    'morethanbrows/servicios-cabecera',
    'morethanbrows/servicios-detalle',
    'morethanbrows/preguntas',
    'morethanbrows/banda-reserva',
  ]);
});

test('cabecera de Servicios: fondo rosa secundario, antetítulo, h1 y entradilla', () => {
  const b = bloques(ficheroDePatron('morethanbrows/servicios-cabecera'));
  assert.equal(b.find((x) => x.blockName).attrs.backgroundColor, 'secondary');
  const ante = deTipo(b, 'core/paragraph').find((p) => p.attrs.className === 'is-style-antetitulo');
  assert.match(ante?.innerHTML ?? '', />Servicios</);
  assert.deepEqual(titulos(b), [{ nivel: 1, texto: 'Cada ceja, un diseño propio' }]);
  assert.match(texto(b), /Tres formas de trabajar contigo: conocernos, diseñar tu ceja y mantenerla mes a mes\./);
});

const SERVICIOS = [
  ['Consulta inicial', 'Una primera cita para conocerte: analizamos tu rostro y tu ceja natural y te explicamos qué diseño te favorece y por qué.',
    ['Análisis de la forma del rostro y de tu ceja natural', 'Propuesta de diseño explicada paso a paso', 'Recomendaciones para cuidarla en casa']],
  ['Diseño de cejas personalizado', 'Medimos, diseñamos y depilamos tu ceja a medida, con el acabado que hemos elegido juntas.',
    ['Medición de proporciones', 'Diseño y depilación a medida', 'Acabado revisado contigo antes de terminar']],
  ['Mantenimiento mensual', 'Repasamos tu diseño cada mes para que conserve la forma y no tengas que empezar de cero.',
    ['Repaso del diseño', 'Ajustes según cómo ha crecido tu ceja', 'Recordatorio de tu próxima cita']],
];

test('detalle: tres filas (h2, descripción, qué incluye y «Reserva este servicio»)', () => {
  const b = bloques(ficheroDePatron('morethanbrows/servicios-detalle'));
  const filas = deTipo(b, 'core/group').filter((g) => /\bmtb-servicio\b/.test(g.attrs.className ?? ''));
  assert.equal(filas.length, 3);
  filas.forEach((fila, i) => {
    const [titulo, descripcion, incluye] = SERVICIOS[i];
    assert.deepEqual(titulos([fila]), [{ nivel: 2, texto: titulo }]);
    assert.ok(texto([fila]).includes(descripcion), `descripción de ${titulo}`);
    assert.match(texto([fila]), new RegExp(`0${i + 1}`));
    const items = deTipo([fila], 'core/list-item').map((li) => li.innerHTML.replace(/<[^>]+>/g, '').trim());
    assert.deepEqual(items, incluye);
    const boton = deTipo([fila], 'core/button');
    assert.equal(boton.length, 1);
    assert.match(boton[0].innerHTML, new RegExp(`href="${URL_RESERVA}"[^>]*>Reserva este servicio<`));
  });
});

test('detalle: sin precios ni duraciones', () => {
  const t = texto(bloques(ficheroDePatron('morethanbrows/servicios-detalle')));
  assert.doesNotMatch(t, /€|\beuros?\b|\d+\s*min\b|minutos|\bhoras?\b/i);
});

test('preguntas: fondo gris, h2 «Antes de tu cita» y tres desplegables nativos (core/details)', () => {
  const b = bloques(ficheroDePatron('morethanbrows/preguntas'));
  assert.equal(b.find((x) => x.blockName).attrs.backgroundColor, 'surface');
  const ante = deTipo(b, 'core/paragraph').find((p) => p.attrs.className === 'is-style-antetitulo');
  assert.match(ante?.innerHTML ?? '', />Preguntas frecuentes</);
  assert.deepEqual(titulos(b), [{ nivel: 2, texto: 'Antes de tu cita' }]);
  const det = deTipo(b, 'core/details');
  assert.deepEqual(det.map((d) => d.innerHTML.match(/<summary>([^<]+)<\/summary>/)?.[1]), [
    '¿Cómo reservo?', '¿Puedo cambiar o cancelar mi cita?', '¿Cómo se paga?',
  ]);
  const t = texto(b);
  assert.match(t, /eliges servicio, día y hora, y recibes la confirmación al momento\./);
  assert.match(t, /Te avisamos antes de cada cita con un recordatorio\./);
  assert.match(t, /En el estudio, el día de tu cita\./);
});

test('la página completa tiene un solo h1 y no hay más secciones que las del diseño', () => {
  const t = titulos(expandir('templates/page-servicios.html'));
  assert.equal(t[0].texto, 'Cada ceja, un diseño propio');
  assert.deepEqual(t.filter((x) => x.nivel === 2).map((x) => x.texto), [
    'Consulta inicial', 'Diseño de cejas personalizado', 'Mantenimiento mensual', 'Antes de tu cita',
    'Reserva tu cita en un minuto',
  ]);
});
