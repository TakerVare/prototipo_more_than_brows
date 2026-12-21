<?php
/**
 * Funciones del tema More Than Brows.
 *
 * @package morethanbrows
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Carga la hoja de estilos del tema (lo que theme.json no cubre).
 */
function morethanbrows_estilos() {
	wp_enqueue_style(
		'morethanbrows',
		get_stylesheet_uri(),
		array(),
		wp_get_theme()->get( 'Version' )
	);
}
add_action( 'wp_enqueue_scripts', 'morethanbrows_estilos' );

/**
 * Mapa con consentimiento (patrón morethanbrows/mapa): el script solo se carga en las páginas
 * que tienen el mapa, y el mapa de Google solo al pulsar «Ver el mapa».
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
 * Estilos de bloque propios y categoría de patrones.
 */
function morethanbrows_registrar() {
	register_block_style(
		'core/paragraph',
		array(
			'name'  => 'antetitulo',
			'label' => __( 'Antetítulo', 'morethanbrows' ),
		)
	);
	register_block_pattern_category(
		'morethanbrows',
		array( 'label' => __( 'More Than Brows', 'morethanbrows' ) )
	);
}
add_action( 'init', 'morethanbrows_registrar' );
