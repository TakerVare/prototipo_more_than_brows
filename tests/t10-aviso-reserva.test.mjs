// Aviso provisional «Funcionalidad en construcción» en todos los enlaces de reserva.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { URL_RESERVA, leer } from './lib/tema.mjs';

function pulsar(href) {
  let alPulsar;
  let abierto = 0;
  let evitado = false;
  const aviso = { open: false, showModal() { abierto += 1; this.open = true; } };
  const document = {
    addEventListener: (tipo, f) => { if (tipo === 'click') alPulsar = f; },
    getElementById: (id) => (id === 'mtb-aviso-reserva' ? aviso : null),
  };
  vm.runInNewContext(leer('assets/js/reserva.js'), { document });
  const target = { closest: (sel) => (href.startsWith(sel.match(/href\^="([^"]+)"/)[1]) ? {} : null) };
  alPulsar({ target, preventDefault: () => { evitado = true; } });
  return { abierto, evitado };
}

test('un enlace de reserva abre el aviso y no navega', () => {
  assert.deepEqual(pulsar(URL_RESERVA), { abierto: 1, evitado: true });
});

test('los demás enlaces funcionan como siempre', () => {
  assert.deepEqual(pulsar('/servicios/'), { abierto: 0, evitado: false });
});

test('la ventana existe en todas las páginas, con su texto y un botón para cerrarla', () => {
  const php = leer('functions.php');
  assert.match(php, /add_action\(\s*'wp_footer',\s*'morethanbrows_aviso_reserva'/);
  assert.match(php, /<dialog id="mtb-aviso-reserva"/);
  assert.match(php, /'Funcionalidad en construcción'/);
  assert.match(php, /<form method="dialog">/);
});
