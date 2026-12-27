// Reglas comunes a todo el tema (las comprueba cada tarea): marcado de bloques bien formado,
// patrones y partes que existen, contraste, un solo h1, imágenes con alt, enlace de reserva y
// nada de terceros cargados sin que la persona lo pida.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  URL_RESERVA, bloques, cabeceraPatron, deTipo, existe, expandir, ficheroDePatron, ficheros, leer,
  marcado, partesIncluidas, patronesIncluidos, themeJson, titulos, todos,
} from './lib/tema.mjs';

const MARCADO = [...ficheros('templates'), ...ficheros('parts'), ...ficheros('patterns')]
  .filter((f) => /\.(html|php)$/.test(f));
const PATRONES = ficheros('patterns').filter((f) => f.endsWith('.php'));
// El contenido inicial de cada página, que después se edita en WordPress (scripts/llenar-paginas.php).
const PAGINAS = PATRONES.filter((f) => /^patterns\/pagina-[\w-]+\.php$/.test(f));
// Las plantillas que lo enseñan: la portada y las de página por slug.
const PLANTILLAS = ficheros('templates').filter((f) => /^templates\/(front-page|page-[\w-]+)\.html$/.test(f));

test('el marcado de bloques abre y cierra cada bloque, con atributos JSON válidos', () => {
  for (const f of MARCADO) {
    const texto = marcado(f);
    const pila = [];
    for (const m of texto.matchAll(/<!--\s+(\/)?wp:([a-z][a-z0-9_-]*\/)?([a-z][a-z0-9_-]*)\s+(\{[\s\S]*?\}\s+)?(\/)?-->/g)) {
      const [, cierre, ns = 'core/', nombre, json, autocierre] = m;
      const bloque = ns + nombre;
      if (json) assert.doesNotThrow(() => JSON.parse(json), `${f}: atributos no válidos en ${bloque}: ${json}`);
      if (autocierre) continue;
      if (cierre) assert.equal(pila.pop(), bloque, `${f}: cierre de ${bloque} sin su apertura`);
      else pila.push(bloque);
    }
    assert.deepEqual(pila, [], `${f}: bloques sin cerrar: ${pila.join(', ')}`);
  }
});

test('cada patrón tiene cabecera con Title, Slug morethanbrows/… y Categories, y su slug es único', () => {
  const slugs = new Set();
  for (const f of PATRONES) {
    const c = cabeceraPatron(f);
    assert.ok(c.Title, `${f}: falta Title`);
    assert.match(c.Slug ?? '', /^morethanbrows\/[a-z0-9-]+$/, `${f}: Slug`);
    assert.ok(c.Categories, `${f}: falta Categories`);
    assert.ok(!slugs.has(c.Slug), `${f}: Slug repetido ${c.Slug}`);
    slugs.add(c.Slug);
  }
});

test('los patrones y las partes que se incluyen existen', () => {
  for (const f of MARCADO) {
    for (const b of deTipo(bloques(f), 'core/pattern')) {
      assert.ok(ficheroDePatron(b.attrs.slug), `${f}: incluye el patrón ${b.attrs.slug}, que no existe`);
    }
    for (const b of deTipo(bloques(f), 'core/template-part')) {
      assert.ok(existe(`parts/${b.attrs.slug}.html`), `${f}: incluye la parte ${b.attrs.slug}, que no existe`);
    }
  }
});

test('nada de texto rosa sobre fondo claro (contraste de la guía)', () => {
  const ROSAS = new Set(['primary', 'secondary', 'accent']);
  for (const f of MARCADO) {
    const andar = (lista, fondoOscuro) => {
      for (const b of lista) {
        const fondo = b.attrs.backgroundColor;
        const oscuro = fondo ? fondo === 'contrast' : fondoOscuro;
        if (ROSAS.has(b.attrs.textColor)) {
          assert.ok(oscuro, `${f}: ${b.blockName} con texto ${b.attrs.textColor} sobre fondo claro`);
        }
        andar(b.innerBlocks, oscuro);
      }
    };
    andar(bloques(f), false);
  }
});

test('cada imagen lleva alt (vacío si es decorativa)', () => {
  for (const f of MARCADO) {
    for (const m of marcado(f).matchAll(/<img\b[^>]*>/g)) {
      assert.match(m[0], /\balt=/, `${f}: imagen sin alt: ${m[0]}`);
    }
  }
});

test('las plantillas de página solo ponen cabecera y pie: lo demás se edita en Páginas', () => {
  assert.equal(PLANTILLAS.length, 4);
  for (const f of PLANTILLAS) {
    const b = bloques(f);
    assert.deepEqual(partesIncluidas(b), ['header', 'footer'], f);
    const main = deTipo(b, 'core/group').filter((g) => g.attrs.tagName === 'main');
    assert.equal(main.length, 1, f);
    assert.deepEqual(main[0].innerBlocks.map((x) => x.blockName), ['core/post-content'], f);
    // Con el ancho del tema: sin él, las secciones no llegan a los bordes.
    assert.equal(main[0].innerBlocks[0].attrs.layout?.type, 'constrained', f);
    assert.deepEqual(patronesIncluidos(b), [], `${f}: un patrón en la plantilla no se puede editar en Páginas`);
  }
});

test('el contenido inicial son solo secciones, y no se ofrece como patrón', () => {
  assert.deepEqual(PAGINAS.map((f) => f.match(/pagina-([\w-]+)/)[1]), ['contacto', 'el-metodo', 'inicio', 'servicios']);
  for (const f of PAGINAS) {
    assert.equal(cabeceraPatron(f).Inserter, 'no', f);
    for (const b of bloques(f)) assert.equal(b.blockName, 'core/pattern', f);
    for (const b of expandir(f)) assert.equal(b.attrs.tagName, 'section', f);
  }
});

test('las páginas tienen un único h1 y los títulos no saltan niveles', () => {
  for (const f of PAGINAS) {
    const t = titulos(expandir(f));
    assert.equal(t.filter((x) => x.nivel === 1).length, 1, `${f}: debe tener un único h1 (${JSON.stringify(t)})`);
    assert.equal(t[0]?.nivel, 1, `${f}: el primer título debe ser el h1`);
    for (let i = 1; i < t.length; i++) {
      assert.ok(t[i].nivel <= t[i - 1].nivel + 1, `${f}: salto de h${t[i - 1].nivel} a h${t[i].nivel} en «${t[i].texto}»`);
    }
  }
});

test('el enlace de reserva es siempre el de la app', () => {
  for (const f of MARCADO) {
    for (const m of marcado(f).matchAll(/https?:\/\/[a-z]*citas\.morethanbrows\.es[^"'\s<]*/g)) {
      assert.equal(m[0], URL_RESERVA, `${f}: enlace de reserva distinto`);
    }
  }
});

test('ningún tercero se carga sin acción de la persona (iframes, scripts y fuentes externos)', () => {
  const ficherosTema = ficheros('.').filter((f) => /\.(html|php|css|js)$/.test(f));
  for (const f of ficherosTema) {
    const t = leer(f);
    assert.doesNotMatch(t, /<iframe\b[^>]*\ssrc=/i, `${f}: iframe con src en el marcado`);
    assert.doesNotMatch(t, /<script\b[^>]*\ssrc=["']?https?:/i, `${f}: script externo`);
    assert.doesNotMatch(t, /fonts\.(googleapis|gstatic)\.com|@import\s+url\(\s*["']?https?:/i, `${f}: fuente externa`);
  }
});

test('las utilidades de los tests ven el tema tal como está (sin bloques sueltos fuera de lugar)', () => {
  for (const f of MARCADO) {
    for (const b of todos(bloques(f))) {
      assert.ok(b.blockName === null || /^[a-z0-9-]+\/[a-z0-9-]+$/.test(b.blockName), `${f}: ${b.blockName}`);
    }
  }
});

test('theme.json: los estilos usan referencias válidas y cada propiedad va en su grupo', { skip: !existe('theme.json') }, () => {
  // WordPress no resuelve un slug suelto («md») en `styles`: lo copia tal cual al CSS, que el
  // navegador descarta. Y una propiedad fuera de su grupo (textDecoration bajo color) se ignora.
  const grupos = {
    typography: ['fontFamily', 'fontSize', 'fontStyle', 'fontWeight', 'letterSpacing', 'lineHeight', 'textDecoration', 'textTransform'],
    color: ['text', 'background', 'gradient'],
  };
  const deGrupo = Object.fromEntries(Object.entries(grupos).flatMap(([g, ps]) => ps.map((p) => [p, g])));
  const errores = [];
  const visitar = (o, ruta) => {
    if (o === null || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      const aqui = `${ruta}.${k}`;
      const padre = ruta.split('.').pop();
      if (deGrupo[k] && padre !== deGrupo[k] && typeof v !== 'object') errores.push(`${aqui}: va bajo «${deGrupo[k]}»`);
      if (typeof v === 'string' && /\.spacing(\.|$)/.test(ruta) && !/^(var\(|var:|0$)/.test(v)) {
        errores.push(`${aqui} = «${v}»: usa var:preset|spacing|… o var(--wp--preset--spacing--…)`);
      }
      visitar(v, aqui);
    }
  };
  visitar(themeJson().styles ?? {}, 'styles');
  assert.deepEqual(errores, []);
});

test('cada bloque guarda las clases que WordPress deriva de sus atributos (si no, el editor lo da por no válido)', () => {
  // Un bloque estático cuyo HTML no coincide con el que generaría el editor se ve bien en la web,
  // pero el editor lo marca como «contenido inesperado o no válido». Se comprueban las clases que
  // salen de los atributos más usados; los bloques dinámicos (sin HTML propio) no cuentan.
  const vertical = { 'core/column': 'is', 'core/columns': 'are' };
  const esperadas = (b) => {
    const a = b.attrs ?? {};
    const c = [];
    if (a.className) c.push(...a.className.split(/\s+/));
    if (a.align) c.push(`align${a.align}`);
    if (a.textColor) c.push(`has-${a.textColor}-color`, 'has-text-color');
    if (a.backgroundColor) c.push(`has-${a.backgroundColor}-background-color`, 'has-background');
    if (a.fontSize) c.push(`has-${a.fontSize}-font-size`);
    if (a.verticalAlignment && vertical[b.blockName]) c.push(`${vertical[b.blockName]}-vertically-aligned-${a.verticalAlignment}`);
    return c;
  };
  const errores = [];
  for (const f of MARCADO) {
    for (const b of todos(bloques(f))) {
      const html = (b.innerHTML ?? '').trim();
      if (!b.blockName || !html || b.blockName === 'core/navigation') continue;
      const clases = new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)));
      const faltan = esperadas(b).filter((c) => !clases.has(c));
      if (faltan.length) errores.push(`${f}: ${b.blockName} sin ${faltan.join(', ')}`);
    }
  }
  assert.deepEqual(errores, []);
});

test('el espaciado entre bloques va solo en el atributo blockGap, nunca como «gap» en línea', () => {
  // WordPress no guarda blockGap en el HTML: un «gap» en el style deja el bloque no válido en el editor.
  const errores = [];
  for (const f of MARCADO) {
    for (const m of marcado(f).matchAll(/style="([^"]*)"/g)) {
      if (/(^|;)\s*gap\s*:/.test(m[1])) errores.push(`${f}: style="${m[1]}"`);
    }
  }
  assert.deepEqual(errores, []);
});

test('un contenedor ancho en vertical usa el layout por defecto, no flex vertical', () => {
  // El flex vertical no estira a sus hijos: una rejilla dentro se queda sin ancho y se aplasta.
  const errores = [];
  for (const f of MARCADO) {
    for (const g of deTipo(bloques(f), 'core/group')) {
      const l = g.attrs?.layout;
      if (g.attrs?.align && l?.type === 'flex' && l.orientation === 'vertical' && l.justifyContent !== 'stretch') {
        errores.push(`${f}: grupo ${g.attrs.align} con flex vertical`);
      }
    }
  }
  assert.deepEqual(errores, []);
});
