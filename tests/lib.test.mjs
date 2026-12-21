// Tests de las utilidades de los tests (tests/lib/tema.mjs) sobre marcado de ejemplo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from '@wordpress/block-serialization-default-parser';
import { deTipo, enlaces, texto, todos } from './lib/tema.mjs';

const ejemplo = parse(`<!-- wp:group -->
<div class="wp-block-group"><!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">Diseño <em>de</em> cejas</h1>
<!-- /wp:heading -->
<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://masquecitas.morethanbrows.es/reservar">Reserva tu cita</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group -->
<!-- wp:pattern {"slug":"morethanbrows/valores"} /-->`);

test('todos recorre en profundidad y en orden', () => {
  const nombres = todos(ejemplo).map((b) => b.blockName).filter(Boolean);
  assert.deepEqual(nombres, ['core/group', 'core/heading', 'core/buttons', 'core/button', 'core/pattern']);
});

test('deTipo, texto y enlaces', () => {
  assert.equal(deTipo(ejemplo, 'core/button').length, 1);
  assert.match(texto(ejemplo), /Diseño de cejas Reserva tu cita/);
  assert.deepEqual(enlaces(ejemplo), ['https://masquecitas.morethanbrows.es/reservar']);
});
