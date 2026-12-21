// Tarea 2 — Cabecera, pie y plantillas básicas (index, page y 404).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  URL_RESERVA, bloques, cabeceraPatron, deTipo, enlaces, expandir, ficheroDePatron, leer, marcado,
  partesIncluidas, patronesIncluidos, texto, titulos,
} from './lib/tema.mjs';

const enlacesNav = (lista) => deTipo(lista, 'core/navigation-link').map((b) => [b.attrs.label, b.attrs.url]);

test('las partes header y footer solo incluyen sus patrones', () => {
  assert.deepEqual(patronesIncluidos(bloques('parts/header.html')), ['morethanbrows/cabecera']);
  assert.deepEqual(patronesIncluidos(bloques('parts/footer.html')), ['morethanbrows/pie']);
});

test('los patrones de cabecera y pie no se ofrecen en el insertador y son de su zona', () => {
  const cab = cabeceraPatron(ficheroDePatron('morethanbrows/cabecera'));
  const pie = cabeceraPatron(ficheroDePatron('morethanbrows/pie'));
  assert.equal(cab.Inserter, 'no');
  assert.equal(pie.Inserter, 'no');
  assert.match(cab['Block Types'], /core\/template-part\/header/);
  assert.match(pie['Block Types'], /core\/template-part\/footer/);
});

test('cabecera: logo del tema enlazado al inicio, menú y botón de reserva', () => {
  const f = ficheroDePatron('morethanbrows/cabecera');
  const b = bloques(f);
  const logo = deTipo(b, 'core/image')[0];
  assert.ok(logo, 'el logo es un bloque de imagen');
  assert.match(logo.attrs.className ?? '', /\bmtb-logo\b/);
  assert.match(leer(f), /get_theme_file_uri\(\s*'assets\/images\/logo\.png'\s*\)/);
  assert.match(logo.innerHTML, /<a href="\/">/);
  assert.match(logo.innerHTML, /alt="PHP"|alt="More Than Brows/, 'el logo tiene alt (traducible)');

  const nav = deTipo(b, 'core/navigation');
  assert.equal(nav.length, 1);
  assert.equal(nav[0].attrs.overlayMenu, 'mobile', 'en móvil el menú se pliega');
  assert.deepEqual(enlacesNav(nav), [
    ['Servicios', '/servicios/'],
    ['El método', '/el-metodo/'],
    ['Instagram', '/#instagram'],
    ['Contacto', '/contacto/'],
  ]);

  const botones = deTipo(b, 'core/button');
  assert.equal(botones.length, 1);
  assert.match(botones[0].innerHTML, new RegExp(`href="${URL_RESERVA}"[^>]*>Reserva tu cita<`));
  assert.doesNotMatch(botones[0].attrs.className ?? '', /is-style-outline/, 'el de reserva es el botón principal (rosa)');
});

test('pie: fondo negro, logo invertido, enlaces, reserva y legales', () => {
  const f = ficheroDePatron('morethanbrows/pie');
  const b = bloques(f);
  assert.equal(b.filter((x) => x.blockName).length, 1, 'un único grupo raíz');
  assert.equal(b[0].attrs.backgroundColor, 'contrast');
  assert.equal(b[0].attrs.textColor, 'base');
  assert.match(deTipo(b, 'core/image')[0]?.attrs.className ?? '', /\bmtb-logo-invertido\b/);
  assert.deepEqual(enlacesNav(b), [
    ['Servicios', '/servicios/'],
    ['El método', '/el-metodo/'],
    ['Contacto', '/contacto/'],
    ['Reserva tu cita', URL_RESERVA],
  ]);
  const t = texto(b);
  assert.match(t, /Diseño de cejas personalizado · Zaragoza/);
  assert.match(t, /More Than Brows/);
  assert.match(marcado(f), /©/);
  assert.match(leer(f), /gmdate\(\s*'Y'\s*\)/, 'el año es el actual, no fijo');
  const e = enlaces(b);
  for (const legal of ['/aviso-legal/', '/privacidad/', '/cookies/']) assert.ok(e.includes(legal), `falta ${legal}`);
});

test('el logo invertido se pinta con CSS a partir de la variable del alto del logo', () => {
  const css = leer('style.css');
  assert.match(css, /\.mtb-logo img\s*\{[^}]*height:\s*var\(--wp--custom--logo-height\)/);
  assert.match(css, /\.mtb-logo-invertido img\s*\{[^}]*filter:\s*invert\(1\)/);
});

for (const plantilla of ['index', 'page', '404']) {
  test(`la plantilla ${plantilla} tiene cabecera, contenido principal (main) y pie`, () => {
    const b = bloques(`templates/${plantilla}.html`);
    assert.deepEqual(partesIncluidas(b), ['header', 'footer']);
    const partes = deTipo(b, 'core/template-part');
    assert.equal(partes[0].attrs.tagName, 'header');
    assert.equal(partes[1].attrs.tagName, 'footer');
    assert.equal(deTipo(b, 'core/group').filter((g) => g.attrs.tagName === 'main').length, 1);
  });
}

for (const plantilla of ['index', 'page']) {
  test(`${plantilla}: el título de la entrada es el h1 y luego va el contenido`, () => {
    const b = bloques(`templates/${plantilla}.html`);
    const titulo = deTipo(b, 'core/post-title');
    assert.equal(titulo.length, 1);
    assert.equal(titulo[0].attrs.level, 1);
    assert.equal(deTipo(b, 'core/post-content').length, 1);
  });
}

test('404: un h1 «Página no encontrada», explicación y vuelta al inicio y a la reserva', () => {
  const b = expandir('templates/404.html');
  const t = titulos(b);
  assert.deepEqual(t.filter((x) => x.nivel === 1).map((x) => x.texto), ['Página no encontrada']);
  const e = enlaces(b);
  assert.ok(e.includes('/'), 'enlace al inicio');
  assert.ok(e.includes(URL_RESERVA), 'enlace a la reserva');
});
