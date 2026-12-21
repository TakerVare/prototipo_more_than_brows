// Tarea 6 — Instagram (Smash Balloon), banda de reserva, contacto y la plantilla de portada.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  URL_INSTAGRAM, URL_RESERVA, bloques, deTipo, enlaces, expandir, ficheroDePatron, partesIncluidas,
  patronesIncluidos, texto, titulos,
} from './lib/tema.mjs';

test('Instagram: ancla #instagram, antetítulo, h2, enlace al perfil y el bloque de Smash Balloon', () => {
  const b = bloques(ficheroDePatron('morethanbrows/instagram'));
  const raiz = b.find((x) => x.blockName);
  assert.equal(raiz.attrs.anchor, 'instagram');
  assert.equal(raiz.attrs.tagName, 'section');
  const ante = deTipo(b, 'core/paragraph').find((p) => p.attrs.className === 'is-style-antetitulo');
  assert.match(ante?.innerHTML ?? '', />Instagram</);
  assert.deepEqual(titulos(b), [{ nivel: 2, texto: 'Nuestros últimos diseños' }]);
  const perfil = deTipo(b, 'core/button').find((x) => x.innerHTML.includes(URL_INSTAGRAM));
  assert.ok(perfil, 'botón al perfil de Instagram');
  assert.match(perfil.innerHTML, />@morethanbrows\.zgz</);
  assert.equal(perfil.attrs.className, 'is-style-outline');
  const feed = deTipo(b, 'smashballoon/instagram-feed');
  assert.equal(feed.length, 1, 'el feed es el bloque dinámico del plugin (los shortcodes no se ejecutan en patrones de plantilla)');
  assert.equal(feed[0].attrs.feedId, '1');
  assert.equal(deTipo(b, 'core/shortcode').length, 0);
});

test('banda de reserva: fondo rosa secundario, h2, texto y botón «Selecciona tu horario»', () => {
  const b = bloques(ficheroDePatron('morethanbrows/banda-reserva'));
  const raiz = b.find((x) => x.blockName);
  assert.equal(raiz.attrs.backgroundColor, 'secondary');
  assert.equal(raiz.attrs.anchor, 'reserva');
  assert.deepEqual(titulos(b), [{ nivel: 2, texto: 'Reserva tu cita en un minuto' }]);
  assert.match(texto(b), /Elige servicio, día y hora\. Te recordamos la cita y puedes cambiarla cuando lo necesites\./);
  const botones = deTipo(b, 'core/button');
  assert.equal(botones.length, 1);
  assert.match(botones[0].innerHTML, new RegExp(`href="${URL_RESERVA}"[^>]*>Selecciona tu horario<`));
});

test('contacto: ancla #contacto, h2, los cuatro datos del centro y el patrón del mapa', () => {
  const f = ficheroDePatron('morethanbrows/contacto');
  const b = bloques(f);
  const raiz = b.find((x) => x.blockName);
  assert.equal(raiz.attrs.anchor, 'contacto');
  assert.deepEqual(titulos(b), [{ nivel: 2, texto: 'Te esperamos en el estudio' }]);
  const t = texto(b);
  for (const dato of ['Dirección', 'Calle Bolonia, 4', '50008 Zaragoza', 'Horario', 'Lunes a viernes',
    '10:00 a 14:00 y 15:00 a 20:00', 'Teléfono', '649 227 139', 'Instagram', '@morethanbrows.zgz']) {
    assert.ok(t.includes(dato), `falta «${dato}»`);
  }
  const e = enlaces(b);
  assert.ok(e.includes('tel:+34649227139'), 'el teléfono se puede pulsar');
  assert.ok(e.includes(URL_INSTAGRAM));
  assert.deepEqual(patronesIncluidos(b), ['morethanbrows/mapa']);
});

test('portada: cabecera, main con las siete secciones en el orden del diseño y pie', () => {
  const b = bloques('templates/front-page.html');
  assert.deepEqual(partesIncluidas(b), ['header', 'footer']);
  const main = deTipo(b, 'core/group').filter((g) => g.attrs.tagName === 'main');
  assert.equal(main.length, 1);
  assert.deepEqual(patronesIncluidos(main[0].innerBlocks), [
    'morethanbrows/inicio-hero',
    'morethanbrows/valores',
    'morethanbrows/servicios-resumen',
    'morethanbrows/metodo-resumen',
    'morethanbrows/instagram',
    'morethanbrows/banda-reserva',
    'morethanbrows/contacto',
  ]);
});

test('portada: las anclas del menú (#instagram) y de las secciones existen una sola vez', () => {
  const html = deTipo(expandir('templates/front-page.html'), 'core/group').map((g) => g.innerHTML).join('\n');
  for (const id of ['servicios', 'metodo', 'instagram', 'reserva', 'contacto']) {
    assert.equal([...html.matchAll(new RegExp(`id="${id}"`, 'g'))].length, 1, `ancla #${id}`);
  }
});

test('portada: el texto de reserva lleva siempre a la app y hay al menos tres llamadas a reservar', () => {
  const e = enlaces(expandir('templates/front-page.html'));
  assert.ok(e.filter((x) => x === URL_RESERVA).length >= 3);
});
