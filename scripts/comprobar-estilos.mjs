#!/usr/bin/env node
// Estilos solo con variables: ningún color, fuente ni medida escritos a mano fuera de theme.json.
// Todo valor visual se declara una vez en theme.json (paleta, tipografía, espaciado y `custom`) y
// el resto del tema lo usa por su variable: `var(--wp--preset--color--primary)`,
// `var:preset|spacing|md` en los atributos de bloque o las clases `has-primary-color`.
//
// Uso: node scripts/comprobar-estilos.mjs [carpeta-del-tema]
// Revisa templates/, parts/, patterns/, styles/ y los .css, .php y .js del tema (no theme.json ni
// assets/images/). Salida 0 si no hay literales; 1 con la lista de ficheros y líneas.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const tema = process.argv[2] ?? join(raiz, 'wp-content', 'themes', 'morethanbrows');

if (!existsSync(tema)) {
  console.log('ESTILOS: OK · el tema todavía no existe');
  process.exit(0);
}

const EXTENSIONES = /\.(html|php|css|js)$/;
const EXCLUIDOS = [/^theme\.json$/, /^assets\/images\//, /^node_modules\//];

// Cada regla: nombre, expresión y explicación para el agente.
const REGLAS = [
  ['color hexadecimal', /(?<![\w&/-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g,
    'usa un color de la paleta (var(--wp--preset--color--<slug>) o has-<slug>-color)'],
  ['función de color', /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\s*\(/g,
    'usa un color de la paleta de theme.json'],
  ['medida absoluta o fija', /(?<![\w.-])\d*\.?\d+(?:px|rem|em|pt|vh|vw|ch)\b/g,
    'usa un tamaño de theme.json (var:preset|spacing|<slug>, var(--wp--preset--font-size--<slug>) o var(--wp--custom--…))'],
  ['fuente escrita a mano', /font-family\s*:\s*(?!var\()|"fontFamily"\s*:\s*"(?!var:preset\|font-family\|)/g,
    'usa la familia de theme.json (var(--wp--preset--font-family--serif) o has-serif-font-family)'],
];

const andar = (dir) => readdirSync(dir).flatMap((n) => {
  const ruta = join(dir, n);
  return statSync(ruta).isDirectory() ? andar(ruta) : [ruta];
});

let fallos = 0;
for (const ruta of andar(tema)) {
  const rel = relative(tema, ruta).split('\\').join('/');
  if (!EXTENSIONES.test(rel) || EXCLUIDOS.some((e) => e.test(rel))) continue;
  const lineas = readFileSync(ruta, 'utf8').split('\n');
  lineas.forEach((linea, i) => {
    for (const [nombre, expresion, ayuda] of REGLAS) {
      for (const m of linea.matchAll(expresion)) {
        fallos++;
        console.log(`${rel}:${i + 1}: ${nombre} «${m[0]}»: ${ayuda}`);
      }
    }
  });
}

if (fallos) {
  console.log(`ESTILOS: FALLO · ${fallos} valor(es) escritos a mano fuera de theme.json`);
  process.exit(1);
}
console.log('ESTILOS: OK · sin colores, fuentes ni medidas escritos a mano fuera de theme.json');
