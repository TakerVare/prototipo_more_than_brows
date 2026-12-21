/*
 * More Than Brows: mapa con consentimiento (RGPD).
 *
 * El hueco .mtb-mapa no carga nada de Google: solo cuando la persona pulsa
 * «Ver el mapa» se crea el iframe con el mapa embebido y se sustituye el
 * aviso. Sin botón no hay consentimiento que pedir y el script no hace nada.
 *
 * @package morethanbrows
 */
( function () {
	'use strict';

	var URL_MAPA = 'https://www.google.com/maps?q=';

	function abrir(contenedor) {
		var direccion = contenedor.getAttribute('data-direccion');
		var iframe = document.createElement('iframe');
		iframe.setAttribute('src', URL_MAPA + encodeURIComponent(direccion) + '&output=embed');
		iframe.setAttribute('title', 'Mapa: ' + direccion);
		iframe.setAttribute('loading', 'lazy');
		iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
		iframe.setAttribute('class', 'mtb-mapa__iframe');
		contenedor.replaceChildren(iframe);
		contenedor.classList.add('mtb-mapa--abierto');
	}

	function activar() {
		document.querySelectorAll('.mtb-mapa[data-direccion]').forEach(function (contenedor) {
			var boton = contenedor.querySelector('.mtb-mapa__boton');
			if (!boton) {
				return;
			}
			boton.addEventListener('click', function () {
				abrir(contenedor);
			});
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', activar);
	} else {
		activar();
	}
})();
