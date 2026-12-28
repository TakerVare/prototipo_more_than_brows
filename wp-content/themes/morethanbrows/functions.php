<?php
/**
 * More Than Brows: funciones del tema.
 *
 * Carga la hoja de estilos (solo complementa a theme.json, que es donde viven
 * todos los valores de diseño) y registra el estilo de párrafo «antetítulo»
 * y la categoría de patrones del tema.
 *
 * @package morethanbrows
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Encola la hoja de estilos del tema, con su versión para purgar la caché.
 *
 * @return void
 */
function morethanbrows_estilos() {
	wp_enqueue_style( 'morethanbrows-estilos', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) );
}
add_action( 'wp_enqueue_scripts', 'morethanbrows_estilos' );

/**
 * Lleva la misma hoja al editor: una página se ve al editarla como en la web.
 *
 * @return void
 */
function morethanbrows_estilos_editor() {
	add_editor_style( 'style.css' );
}
add_action( 'after_setup_theme', 'morethanbrows_estilos_editor' );

/**
 * Registra el script del mapa, diferido, y solo lo encola en la portada y en la página
 * de Contacto: son las únicas dos vistas que muestran el mapa.
 *
 * @return void
 */
function morethanbrows_script_mapa() {
	wp_register_script(
		'morethanbrows-mapa',
		get_theme_file_uri( 'assets/js/mapa.js' ),
		array(),
		wp_get_theme()->get( 'Version' ),
		array( 'strategy' => 'defer' )
	);

	if ( is_front_page() || is_page( 'contacto' ) ) {
		wp_enqueue_script( 'morethanbrows-mapa' );
	}
}
add_action( 'wp_enqueue_scripts', 'morethanbrows_script_mapa' );

/**
 * Encola el script que abre el aviso «en construcción» al pulsar un enlace de reserva.
 * Provisional: se retira cuando la aplicación de reservas esté en producción.
 *
 * @return void
 */
function morethanbrows_script_reserva() {
	wp_enqueue_script(
		'morethanbrows-reserva',
		get_theme_file_uri( 'assets/js/reserva.js' ),
		array(),
		wp_get_theme()->get( 'Version' ),
		array( 'strategy' => 'defer' )
	);
}
add_action( 'wp_enqueue_scripts', 'morethanbrows_script_reserva' );

/**
 * Pinta, al final de cada página, la ventana que abre el script de reserva.
 *
 * @return void
 */
function morethanbrows_aviso_reserva() {
	?>
	<dialog id="mtb-aviso-reserva" class="mtb-aviso" aria-labelledby="mtb-aviso-reserva-texto">
		<p id="mtb-aviso-reserva-texto" class="mtb-aviso__texto"><?php esc_html_e( 'Funcionalidad en construcción', 'morethanbrows' ); ?></p>
		<form method="dialog"><button class="wp-element-button"><?php esc_html_e( 'Cerrar', 'morethanbrows' ); ?></button></form>
	</dialog>
	<?php
}
add_action( 'wp_footer', 'morethanbrows_aviso_reserva' );

/**
 * Registra el estilo de párrafo «antetítulo» y la categoría de patrones del tema.
 *
 * @return void
 */
function morethanbrows_registrar() {
	register_block_style(
		'core/paragraph',
		array(
			'name'  => 'antetitulo',
			'label' => __( 'Antetítulo', 'morethanbrows' ),
		)
	);

	register_block_pattern_category( 'morethanbrows', array( 'label' => __( 'More Than Brows', 'morethanbrows' ) ) );
}
add_action( 'init', 'morethanbrows_registrar' );

/**
 * Mientras no haya fotos que enseñar (el plugin de Instagram no tiene ninguna cuenta conectada, o su
 * feed no existe), la sección muestra los seis cuadros del diseño en vez del aviso del plugin o un
 * hueco. Al conectar la cuenta salen solas las publicaciones, con la misma cuadrícula (style.css).
 *
 * @param string $contenido Lo que pinta el bloque del plugin.
 * @return string
 */
function morethanbrows_instagram_sin_fotos( $contenido ) {
	if ( str_contains( $contenido, 'id="sb_instagram"' ) ) {
		return $contenido;
	}
	return '<div class="mtb-instagram" aria-hidden="true">' . str_repeat( '<span class="mtb-instagram__hueco"></span>', 6 ) . '</div>';
}
add_filter( 'render_block_smashballoon/instagram-feed', 'morethanbrows_instagram_sin_fotos' );
