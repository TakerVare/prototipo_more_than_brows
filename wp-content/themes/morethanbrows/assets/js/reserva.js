/**
 * Aviso «Funcionalidad en construcción» en los enlaces de reserva, hasta que la aplicación de
 * reservas esté en producción. Para retirarlo: borrar este fichero y morethanbrows_aviso_reserva
 * y morethanbrows_script_reserva de functions.php.
 *
 * Sin JavaScript, el enlace funciona como siempre.
 */
( function () {
	'use strict';

	var RESERVA = 'https://masquecitas.morethanbrows.es/reservar';

	document.addEventListener( 'click', function ( evento ) {
		var enlace = evento.target.closest( 'a[href^="' + RESERVA + '"]' );
		var aviso = document.getElementById( 'mtb-aviso-reserva' );

		if ( ! enlace || ! aviso || typeof aviso.showModal !== 'function' ) {
			return;
		}

		evento.preventDefault();
		if ( ! aviso.open ) {
			aviso.showModal();
		}
	} );
}() );
