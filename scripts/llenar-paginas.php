<?php
/**
 * Pone el contenido inicial de Inicio, Servicios, El método y Contacto, que después se edita en
 * WordPress, en Páginas. Solo llena una página vacía: lo que haya escrito alguien no se toca nunca.
 *
 * Uso: wp eval-file - < scripts/llenar-paginas.php
 * El contenido sale de los patrones `patterns/pagina-<slug>.php` del tema, con los de cada sección ya
 * desplegados: en el editor son bloques normales y no una referencia al patrón.
 *
 * @package morethanbrows
 */

// La dirección de la web, tal como está guardada. En el servidor, wp-config.php la cambia por
// http://127.0.0.1 cuando se entra por WP-CLI, y con esa se guardarían las imágenes del tema.
global $wpdb;
$web   = untrailingslashit( $wpdb->get_var( "SELECT option_value FROM {$wpdb->options} WHERE option_name = 'home'" ) );
$ahora = array( set_url_scheme( home_url(), 'https' ), set_url_scheme( home_url(), 'http' ) );

/**
 * Deja en cada sección su nombre («Presentación»), que es el que enseña la vista de lista del editor, y quita
 * de qué patrón viene: con él, WordPress solo dejaría cambiar los textos y no mover ni quitar bloques.
 *
 * @param array $bloques Bloques ya desplegados.
 * @return array
 */
$con_nombre = function ( array $bloques ) use ( &$con_nombre ) {
	foreach ( $bloques as &$bloque ) {
		if ( isset( $bloque['attrs']['metadata']['patternName'] ) ) {
			$partes = explode( ': ', $bloque['attrs']['metadata']['name'] ?? '' );
			$nombre = end( $partes );
			$bloque['attrs']['metadata'] = array(
				'name' => mb_strtoupper( mb_substr( $nombre, 0, 1 ) ) . mb_substr( $nombre, 1 ),
			);
		}
		$bloque['innerBlocks'] = $con_nombre( $bloque['innerBlocks'] );
	}
	return $bloques;
};

// El contenido es el del repositorio: sin una persona dentro, WordPress quitaría el botón del mapa.
kses_remove_filters();

foreach ( array( 'inicio', 'servicios', 'el-metodo', 'contacto' ) as $slug ) {
	$pagina = get_page_by_path( $slug );
	if ( ! $pagina ) {
		WP_CLI::error( "No existe la página «{$slug}»." );
	}
	if ( '' !== trim( $pagina->post_content ) ) {
		WP_CLI::log( "/{$slug}: ya tiene contenido, no se toca" );
		continue;
	}
	$patron = WP_Block_Patterns_Registry::get_instance()->get_registered( "morethanbrows/pagina-{$slug}" );
	if ( ! $patron ) {
		WP_CLI::error( "El tema no trae el patrón «pagina-{$slug}»." );
	}
	$contenido = serialize_blocks( $con_nombre( resolve_pattern_blocks( parse_blocks( $patron['content'] ) ) ) );
	$contenido = str_replace( $ahora, $web, $contenido );
	if ( str_contains( $contenido, 'wp:pattern' ) ) {
		WP_CLI::error( "/{$slug}: queda un patrón sin desplegar." );
	}
	$resultado = wp_update_post(
		wp_slash(
			array(
				'ID'           => $pagina->ID,
				'post_content' => trim( $contenido ),
			)
		),
		true
	);
	if ( is_wp_error( $resultado ) ) {
		WP_CLI::error( "/{$slug}: " . $resultado->get_error_message() );
	}
	WP_CLI::log( "/{$slug}: contenido inicial puesto" );
}
