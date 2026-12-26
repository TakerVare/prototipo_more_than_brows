<?php
/**
 * Plugin Name: More Than Brows: seguridad
 * Description: Frena a quien prueba contraseñas y no enseña quién administra la web.
 *
 * Es un complemento obligatorio (mu-plugin): no se puede desactivar desde el escritorio.
 *
 * @package morethanbrows
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const MTB_INTENTOS = 5;
const MTB_ESPERA   = 15 * MINUTE_IN_SECONDS;

// Sin editor de código en el escritorio: quien entrase no podría escribir PHP desde ahí.
if ( ! defined( 'DISALLOW_FILE_EDIT' ) ) {
	define( 'DISALLOW_FILE_EDIT', true );
}

/**
 * Nombre con el que se cuentan los intentos de una conexión. En IPv6, de la red entera: quien
 * tiene una dirección tiene millones.
 *
 * @return string
 */
function mtb_clave_intentos() {
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$red = filter_var( $ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6 ) ? bin2hex( substr( inet_pton( $ip ), 0, 8 ) ) : $ip;

	return 'mtb_intentos_' . md5( $red );
}

/**
 * Pasados los intentos no se entra ni con la contraseña buena: si no, se sabría que lo es.
 *
 * @param null|WP_User|WP_Error $usuario Lo que han decidido los filtros anteriores.
 * @return null|WP_User|WP_Error
 */
function mtb_frenar_entrada( $usuario ) {
	if ( (int) get_transient( mtb_clave_intentos() ) < MTB_INTENTOS ) {
		return $usuario;
	}

	return new WP_Error( 'mtb_demasiados_intentos', 'Demasiados intentos.' );
}
add_filter( 'authenticate', 'mtb_frenar_entrada', 100 );

/**
 * Cuenta un fallo. Los que llegan con la conexión ya frenada no alargan la espera.
 *
 * @return void
 */
function mtb_contar_fallo() {
	$clave    = mtb_clave_intentos();
	$intentos = (int) get_transient( $clave );

	if ( $intentos < MTB_INTENTOS ) {
		set_transient( $clave, $intentos + 1, MTB_ESPERA );
	}
}
add_action( 'wp_login_failed', 'mtb_contar_fallo' );

add_action(
	'wp_login',
	function () {
		delete_transient( mtb_clave_intentos() );
	}
);

// El mismo mensaje falle lo que falle: el de WordPress dice si el usuario existe.
add_filter(
	'login_errors',
	function () {
		return 'No se ha podido entrar. Revisa los datos. Tras varios intentos hay que esperar 15 minutos.';
	}
);

// Las otras dos puertas que aceptan contraseñas y que esta web no usa.
add_filter( 'xmlrpc_enabled', '__return_false' );
add_filter( 'wp_is_application_passwords_available', '__return_false' );

/**
 * Las páginas de autor no existen: enseñan el nombre de usuario. Antes de que WordPress corrija la
 * dirección (prioridad 10), porque la corregida lo lleva escrito.
 *
 * @return void
 */
function mtb_sin_paginas_de_autor() {
	global $wp_query;

	if ( is_author() ) {
		$wp_query->set_404();
		status_header( 404 );
		nocache_headers();
		remove_action( 'template_redirect', 'redirect_canonical' );
	}
}
add_action( 'template_redirect', 'mtb_sin_paginas_de_autor', 1 );

add_filter(
	'rest_endpoints',
	function ( $rutas ) {
		if ( ! is_user_logged_in() ) {
			unset( $rutas['/wp/v2/users'], $rutas['/wp/v2/users/(?P<id>[\d]+)'] );
		}

		return $rutas;
	}
);

add_filter(
	'oembed_response_data',
	function ( $datos ) {
		unset( $datos['author_name'], $datos['author_url'] );

		return $datos;
	}
);

// Ni la versión de WordPress.
remove_action( 'wp_head', 'wp_generator' );
add_filter( 'the_generator', '__return_empty_string' );

// Los complementos se actualizan solos: uno sin actualizar es la vía de entrada más común.
add_filter( 'auto_update_plugin', '__return_true' );
