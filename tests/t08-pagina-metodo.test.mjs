// Tarea 8 — Página El método: cabecera, tres pasos alternos con foto, valores y reserva.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bloques, deTipo, expandir, ficheroDePatron, partesIncluidas, patronesIncluidos, texto, titulos,
} from './lib/tema.mjs';

test('la plantilla page-el-metodo: cabecera, main con sus cuatro secciones en orden y pie', () => {
  const b = bloques('templates/page-el-metodo.html');
  assert.deepEqual(partesIncluidas(b), ['header', 'footer']);
  const main = deTipo(b, 'core/group').filter((g) => g.attrs.tagName === 'main');
  assert.equal(main.length, 1);
  assert.deepEqual(patronesIncluidos(main[0].innerBlocks), [
    'morethanbrows/metodo-cabecera',
    'morethanbrows/metodo-pasos',
    'morethanbrows/valores',
    'morethanbrows/banda-reserva',
  ]);
});

test('cabecera del método: fondo rosa secundario, antetítulo, h1 y entradilla', () => {
  const b = bloques(ficheroDePatron('morethanbrows/metodo-cabecera'));
  assert.equal(b.find((x) => x.blockName).attrs.backgroundColor, 'secondary');
  const ante = deTipo(b, 'core/paragraph').find((p) => p.attrs.className === 'is-style-antetitulo');
  assert.match(ante?.innerHTML ?? '', />El método</);
  assert.deepEqual(titulos(b), [{ nivel: 1, texto: 'Más que unas cejas: un diseño que te acompaña' }]);
  assert.match(texto(b), /No trabajamos con plantillas\. Cada diseño nace de tu rostro y se cuida en el tiempo\./);
});

const PASOS = [
  ['1', 'Escuchamos', 'Antes de tocar una pinza hablamos: qué te gusta de tus cejas, qué no y cuánto tiempo quieres dedicarles cada día.'],
  ['2', 'Medimos y diseñamos', 'Tomamos las proporciones de tu rostro y dibujamos el diseño sobre tu ceja natural. Lo revisas antes de empezar.'],
  ['3', 'Cuidamos el resultado', 'Cada mes repasamos el diseño para que mantenga la forma. Te recordamos la próxima cita para que no tengas que pensar en ello.'],
];

test('pasos: tres filas a dos columnas con foto, número, h2 y texto, alternando el lado de la foto', () => {
  const b = bloques(ficheroDePatron('morethanbrows/metodo-pasos'));
  const filas = deTipo(b, 'core/columns');
  assert.equal(filas.length, 3);
  filas.forEach((fila, i) => {
    const [numero, titulo, descripcion] = PASOS[i];
    assert.deepEqual(titulos([fila]), [{ nivel: 2, texto: titulo }]);
    assert.ok(texto([fila]).includes(descripcion), `texto del paso ${numero}`);
    const cols = fila.innerBlocks.filter((x) => x.blockName === 'core/column');
    assert.equal(cols.length, 2);
    // La foto va primero en el código (en móvil, antes que su texto); la clase la pasa a la derecha.
    assert.equal(cols.findIndex((c) => deTipo([c], 'core/image').length === 1), 0);
    const aLaDerecha = /\bmtb-paso-invertido\b/.test(fila.attrs.className ?? '');
    assert.equal(aLaDerecha, i % 2 === 1, `paso ${numero}: la foto va a la ${i % 2 === 0 ? 'izquierda' : 'derecha'}`);
    const num = deTipo([fila], 'core/paragraph').find((p) => p.innerHTML.replace(/<[^>]+>/g, '').trim() === numero);
    assert.ok(num, `número ${numero}`);
    assert.equal(num.attrs.fontSize, 'title-medium');
    assert.match(deTipo([fila], 'core/image')[0].innerHTML, /alt="[^"]+"/);
  });
});

test('sin la sección «Quién está detrás» (decisión de Guillermo)', () => {
  const t = texto(expandir('templates/page-el-metodo.html'));
  assert.doesNotMatch(t, /Quién está detrás/i);
});

test('la página completa: un h1, los pasos, los valores y la reserva, sin saltos de nivel', () => {
  const t = titulos(expandir('templates/page-el-metodo.html'));
  assert.equal(t.filter((x) => x.nivel === 1).length, 1);
  assert.deepEqual(t.filter((x) => x.nivel === 2).map((x) => x.texto), [
    'Escuchamos', 'Medimos y diseñamos', 'Cuidamos el resultado',
    'Trato cercano y humano', 'Conocimiento experto', 'Seguimiento mensual', 'Agenda sencilla',
    'Reserva tu cita en un minuto',
  ]);
});
