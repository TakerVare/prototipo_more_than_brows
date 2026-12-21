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
