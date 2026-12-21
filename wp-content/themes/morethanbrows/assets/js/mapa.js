/**
 * Mapa con consentimiento: el mapa de Google no se carga hasta que la persona pulsa «Ver el mapa».
 * Cada contenedor `.mtb-mapa[data-direccion]` lleva un aviso y un botón; al pulsarlo se sustituye
 * su contenido por el iframe de Google Maps con esa dirección.
 */
( function () {
	'use strict';

	function urlDelMapa( direccion ) {
		return 'https://www.google.com/maps?q=' + encodeURIComponent( direccion ) + '&output=embed';
	}

	function abrir( contenedor ) {
		var direccion = contenedor.getAttribute( 'data-direccion' );
		if ( ! direccion ) {
			return;
		}
		var iframe = contenedor.ownerDocument.createElement( 'iframe' );
		iframe.setAttribute( 'src', urlDelMapa( direccion ) );
		iframe.setAttribute( 'title', 'Mapa: ' + direccion );
		iframe.setAttribute( 'loading', 'lazy' );
		iframe.setAttribute( 'referrerpolicy', 'no-referrer-when-downgrade' );
		iframe.className = 'mtb-mapa__iframe';
		contenedor.replaceChildren( iframe );
		contenedor.classList.add( 'mtb-mapa--abierto' );
	}

	function activar( raiz ) {
		raiz.querySelectorAll( '.mtb-mapa[data-direccion]' ).forEach( function ( contenedor ) {
			var boton = contenedor.querySelector( '.mtb-mapa__boton' );
			if ( boton ) {
				boton.addEventListener( 'click', function () {
					abrir( contenedor );
				} );
			}
		} );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', function () {
			activar( document );
		} );
	} else {
		activar( document );
	}
} )();
