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
