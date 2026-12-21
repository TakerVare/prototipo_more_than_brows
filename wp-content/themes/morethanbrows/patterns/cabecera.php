<?php
/**
 * Title: Cabecera
 * Slug: morethanbrows/cabecera
 * Categories: header
 * Block Types: core/template-part/header
 * Inserter: no
 */
?>
<!-- wp:group {"className":"mtb-cabecera","layout":{"type":"constrained"}} -->
<div class="wp-block-group mtb-cabecera"><!-- wp:group {"align":"wide","style":{"spacing":{"padding":{"top":"var:preset|spacing|md","bottom":"var:preset|spacing|md"}}},"layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide" style="padding-top:var(--wp--preset--spacing--md);padding-bottom:var(--wp--preset--spacing--md)"><!-- wp:image {"sizeSlug":"full","linkDestination":"custom","className":"mtb-logo"} -->
<figure class="wp-block-image size-full mtb-logo"><a href="/"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/logo.png' ) ); ?>" alt="<?php esc_attr_e( 'More Than Brows, inicio', 'morethanbrows' ); ?>"/></a></figure>
<!-- /wp:image --><!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|lg"}},"layout":{"type":"flex","flexWrap":"wrap"}} -->
<div class="wp-block-group"><!-- wp:navigation {"overlayMenu":"mobile","hasIcon":false,"layout":{"type":"flex","flexWrap":"wrap"}} --><!-- wp:navigation-link {"label":"Servicios","url":"/servicios/","kind":"custom"} /--><!-- wp:navigation-link {"label":"El método","url":"/el-metodo/","kind":"custom"} /--><!-- wp:navigation-link {"label":"Instagram","url":"/#instagram","kind":"custom"} /--><!-- wp:navigation-link {"label":"Contacto","url":"/contacto/","kind":"custom"} /--><!-- /wp:navigation --><!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://citas.morethanbrows.es/reservar">Reserva tu cita</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
