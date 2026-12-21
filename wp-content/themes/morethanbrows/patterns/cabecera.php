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
<div class="wp-block-group mtb-cabecera">
<!-- wp:group {"align":"wide","layout":{"type":"flex","justifyContent":"space-between","flexWrap":"wrap"},"style":{"spacing":{"padding":{"top":"var:preset|spacing|md","bottom":"var:preset|spacing|md"}}}} -->
<div class="wp-block-group alignwide" style="padding-top:var(--wp--preset--spacing--md);padding-bottom:var(--wp--preset--spacing--md)">
<!-- wp:image {"className":"mtb-logo","linkDestination":"custom"} -->
<figure class="wp-block-image mtb-logo"><a href="/"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/logo.png' ) ); ?>" alt="<?php esc_attr_e( 'More Than Brows, inicio', 'morethanbrows' ); ?>" /></a></figure>
<!-- /wp:image -->
<!-- wp:group {"layout":{"type":"flex","justifyContent":"flex-end","flexWrap":"wrap","verticalAlignment":"center"},"style":{"spacing":{"blockGap":"var:preset|spacing|lg"}}} -->
<div class="wp-block-group">
<!-- wp:navigation {"overlayMenu":"mobile","hasIcon":false,"style":{"spacing":{"blockGap":"var:preset|spacing|lg"}}} -->
<!-- wp:navigation-link {"label":"Servicios","url":"/servicios/","kind":"custom"} /-->
<!-- wp:navigation-link {"label":"El método","url":"/el-metodo/","kind":"custom"} /-->
<!-- wp:navigation-link {"label":"Instagram","url":"/#instagram","kind":"custom"} /-->
<!-- wp:navigation-link {"label":"Contacto","url":"/contacto/","kind":"custom"} /-->
<!-- /wp:navigation -->
<!-- wp:buttons -->
<div class="wp-block-buttons">
<!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://masquecitas.morethanbrows.es/reservar"><?php esc_html_e( 'Reserva tu cita', 'morethanbrows' ); ?></a></div>
<!-- /wp:button -->
</div>
<!-- /wp:buttons -->
</div>
<!-- /wp:group -->
</div>
<!-- /wp:group -->
</div>
<!-- /wp:group -->
