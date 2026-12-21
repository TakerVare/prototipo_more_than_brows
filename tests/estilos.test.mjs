// Tests de scripts/comprobar-estilos.mjs: la regla «estilos solo con variables».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { RAIZ } from './lib/tema.mjs';

function comprobar(ficheros) {
  const dir = mkdtempSync(join(tmpdir(), 'tema-'));
  for (const [rel, contenido] of Object.entries(ficheros)) {
    mkdirSync(join(dir, rel, '..'), { recursive: true });
    writeFileSync(join(dir, rel), contenido);
  }
  return spawnSync(process.execPath, [join(RAIZ, 'scripts', 'comprobar-estilos.mjs'), dir], { encoding: 'utf8' });
}

test('acepta estilos con variables, presets y clases de la paleta', () => {
  const r = comprobar({
    'style.css': '.x{color:var(--wp--preset--color--primary);padding:var(--wp--preset--spacing--md)}',
    'parts/header.html': '<!-- wp:group {"style":{"spacing":{"padding":{"top":"var:preset|spacing|md"}}},"backgroundColor":"base"} -->\n<div class="wp-block-group has-base-background-color has-background"><a href="#instagram">Instagram</a> &#8217;</div>\n<!-- /wp:group -->',
    'theme.json': '{"settings":{"color":{"palette":[{"slug":"primary","color":"#FFB6C1"}]},"custom":{"line":"1px"}}}',
    'assets/images/icono.svg': '<svg fill="#000"/>',
  });
  assert.equal(r.status, 0, r.stdout);
});

for (const [caso, contenido] of [
  ['un color hexadecimal', '.x{color:#FFB6C1}'],
  ['un color corto', '.x{background:#fff}'],
  ['rgb()', '.x{color:rgb(0 0 0)}'],
  ['píxeles', '.x{margin:16px}'],
  ['rem', '.x{gap:1.5rem}'],
  ['una fuente escrita a mano', '.x{font-family:Georgia,serif}'],
]) {
  test(`rechaza ${caso} en un .css`, () => {
    const r = comprobar({ 'style.css': contenido });
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stdout, /style\.css:1:/);
  });
}

test('rechaza valores escritos a mano en los atributos de bloque de una plantilla', () => {
  const r = comprobar({
    'templates/index.html': '<!-- wp:group {"style":{"color":{"background":"#ffe4e1"},"spacing":{"padding":{"top":"24px"}},"typography":{"fontFamily":"Georgia"}}} -->\n<div class="wp-block-group"></div>\n<!-- /wp:group -->',
  });
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /color hexadecimal/);
  assert.match(r.stdout, /medida absoluta/);
  assert.match(r.stdout, /fuente escrita a mano/);
});

test('rechaza un style en línea de un patrón PHP', () => {
  const r = comprobar({ 'patterns/x.php': '<?php /** Title: X */ ?>\n<div style="color:#1a1a1a"></div>' });
  assert.equal(r.status, 1, r.stdout);
});
