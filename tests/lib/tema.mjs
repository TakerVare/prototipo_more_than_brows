// Utilidades de los tests de aceptación del tema (node:test, sin WordPress).
// Leen los ficheros del tema y analizan el marcado de bloques con el analizador oficial de
// Gutenberg (@wordpress/block-serialization-default-parser), el mismo que usa WordPress.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@wordpress/block-serialization-default-parser';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TEMA = join(RAIZ, 'wp-content', 'themes', 'morethanbrows');

/** URL de la reserva online (app de ReservArte del centro). */
export const URL_RESERVA = 'https://masquecitas.morethanbrows.es/reservar';
/** Perfil de Instagram del centro. */
export const URL_INSTAGRAM = 'https://www.instagram.com/morethanbrows.zgz/';

export const existe = (rel) => existsSync(join(TEMA, rel));
export const leer = (rel) => readFileSync(join(TEMA, rel), 'utf8');

/** Rutas relativas al tema de todos los ficheros bajo `carpeta` (recursivo). */
export function ficheros(carpeta = '.') {
  const base = join(TEMA, carpeta);
  if (!existsSync(base)) return [];
  const salida = [];
  const andar = (dir) => {
    for (const nombre of readdirSync(dir)) {
      const ruta = join(dir, nombre);
      if (statSync(ruta).isDirectory()) andar(ruta);
      else salida.push(relative(TEMA, ruta));
    }
  };
  andar(base);
  return salida.sort();
}

export const themeJson = () => JSON.parse(leer('theme.json'));

/**
 * Cabecera de un patrón PHP (`patterns/*.php`): { Title, Slug, Categories, ... }.
 * Devuelve {} si no la tiene.
 */
export function cabeceraPatron(rel) {
  const m = leer(rel).match(/^<\?php\s*\/\*\*([\s\S]*?)\*\//);
  if (!m) return {};
  const campos = {};
  for (const linea of m[1].split('\n')) {
    const c = linea.replace(/^\s*\*\s?/, '').match(/^([A-Za-z ]+):\s*(.+)$/);
    if (c) campos[c[1].trim()] = c[2].trim();
  }
  return campos;
}

/**
 * Marcado de bloques de un fichero, sin la cabecera PHP. Los textos traducibles
 * (`<?php esc_html_e( 'Texto', 'morethanbrows' ); ?>` y sus variantes `esc_attr_e`, `_e`,
 * `echo esc_html__`…) quedan como su texto en español, tal como se verán; cualquier otro
 * `<?php … ?>` se cambia por «PHP».
 */
export function marcado(rel) {
  const traducible = /<\?php\s+(?:echo\s+)?(?:esc_html_e|esc_attr_e|_e|esc_html__|esc_attr__|__)\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*'morethanbrows'\s*\)\s*;?\s*\?>/g;
  return leer(rel)
    .replace(/^<\?php\s*\/\*\*[\s\S]*?\*\/\s*\?>\s*/, '')
    .replace(traducible, (_, texto) => texto.replace(/\\(.)/g, '$1'))
    .replace(/<\?php[\s\S]*?\?>/g, 'PHP');
}

/** Bloques de primer nivel de un fichero (plantilla, parte o patrón), sin los huecos en blanco. */
export function bloques(rel) {
  return limpiar(parse(marcado(rel)));
}

function limpiar(lista) {
  return lista
    .filter((b) => b.blockName !== null || b.innerHTML.trim() !== '')
    .map((b) => ({ ...b, innerBlocks: limpiar(b.innerBlocks) }));
}

/** Todos los bloques, en profundidad y en orden de documento. */
export function todos(lista) {
  const salida = [];
  const andar = (bs) => bs.forEach((b) => { salida.push(b); andar(b.innerBlocks); });
  andar(lista);
  return salida;
}

/** Bloques de un tipo (`core/button`), en profundidad. */
export const deTipo = (lista, nombre) => todos(lista).filter((b) => b.blockName === nombre);

/** Slugs de los patrones que incluye la lista (`core/pattern` → attrs.slug), en orden. */
export const patronesIncluidos = (lista) => deTipo(lista, 'core/pattern').map((b) => b.attrs.slug);

/** Partes de plantilla que incluye la lista (`core/template-part` → attrs.slug), en orden. */
export const partesIncluidas = (lista) => deTipo(lista, 'core/template-part').map((b) => b.attrs.slug);

/** Texto visible aproximado: el HTML de todos los bloques sin etiquetas y con espacios normalizados. */
export function texto(lista) {
  return todos(lista)
    .map((b) => b.innerHTML)
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|\s+/g, ' ')
    .trim();
}

/** Enlaces (`href`) del HTML de la lista, en orden. */
export function enlaces(lista) {
  return [...todos(lista).map((b) => b.innerHTML).join('\n').matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
}

/** El patrón (fichero) cuyo Slug es `slug`, o undefined. */
export function ficheroDePatron(slug) {
  return ficheros('patterns').find((f) => f.endsWith('.php') && cabeceraPatron(f).Slug === slug);
}

/**
 * Bloques de un fichero con los patrones (`core/pattern`) y las partes (`core/template-part`)
 * sustituidos por su contenido, como los verá la persona. Un patrón o una parte que no existen se
 * dejan como están (lo detecta tests/reglas.test.mjs).
 */
export function expandir(rel, visitados = new Set()) {
  if (visitados.has(rel)) throw new Error(`inclusión circular: ${rel}`);
  const siguientes = new Set(visitados).add(rel);
  const sustituir = (lista) => lista.flatMap((b) => {
    if (b.blockName === 'core/pattern') {
      const f = ficheroDePatron(b.attrs.slug);
      return f ? expandir(f, siguientes) : [b];
    }
    if (b.blockName === 'core/template-part' && existe(`parts/${b.attrs.slug}.html`)) {
      return [{ ...b, innerBlocks: expandir(`parts/${b.attrs.slug}.html`, siguientes) }];
    }
    return [{ ...b, innerBlocks: sustituir(b.innerBlocks) }];
  });
  return sustituir(bloques(rel));
}

/** Títulos (`core/heading` y `core/post-title`) en orden: [{ nivel, texto }]. */
export function titulos(lista) {
  return todos(lista)
    .filter((b) => b.blockName === 'core/heading' || b.blockName === 'core/post-title')
    .map((b) => ({
      nivel: b.attrs.level ?? (b.blockName === 'core/heading' ? 2 : 2),
      texto: b.innerHTML.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
    }));
}
