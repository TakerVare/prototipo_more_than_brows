<?php
/**
 * Title: Pie
 * Slug: morethanbrows/pie
 * Categories: footer
 * Block Types: core/template-part/footer
 * Inserter: no
 */
?>
<!-- wp:group {"align":"full","style":{"spacing":{"padding":{"top":"var:preset|spacing|xl","bottom":"var:preset|spacing|lg"}}},"backgroundColor":"contrast","textColor":"base","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull has-base-color has-text-color has-contrast-background-color has-background" style="padding-top:var(--wp--preset--spacing--xl);padding-bottom:var(--wp--preset--spacing--lg)"><!-- wp:group {"align":"wide","style":{"spacing":{"blockGap":"var:preset|spacing|lg"}},"layout":{"type":"default"}} -->
<div class="wp-block-group alignwide"><!-- wp:group {"layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between","verticalAlignment":"top"}} -->
<div class="wp-block-group"><!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|sm"}},"layout":{"type":"flex","orientation":"vertical"}} -->
<div class="wp-block-group"><!-- wp:image {"sizeSlug":"full","linkDestination":"custom","className":"mtb-logo mtb-logo-invertido"} -->
<figure class="wp-block-image size-full mtb-logo mtb-logo-invertido"><a href="/"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/logo.png' ) ); ?>" alt="<?php esc_attr_e( 'More Than Brows, inicio', 'morethanbrows' ); ?>"/></a></figure>
<!-- /wp:image --><!-- wp:paragraph {"textColor":"on-dark-muted","fontSize":"small"} -->
<p class="has-on-dark-muted-color has-text-color has-small-font-size">Diseño de cejas personalizado · Zaragoza</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --><!-- wp:navigation {"overlayMenu":"never","layout":{"type":"flex","flexWrap":"wrap"}} --><!-- wp:navigation-link {"label":"Servicios","url":"/servicios/","kind":"custom"} /--><!-- wp:navigation-link {"label":"El método","url":"/el-metodo/","kind":"custom"} /--><!-- wp:navigation-link {"label":"Contacto","url":"/contacto/","kind":"custom"} /--><!-- wp:navigation-link {"label":"Reserva tu cita","url":"https://citas.morethanbrows.es/reservar","kind":"custom"} /--><!-- /wp:navigation --></div>
<!-- /wp:group --><!-- wp:group {"className":"mtb-pie-legal","style":{"spacing":{"padding":{"top":"var:preset|spacing|md"}}},"layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between"}} -->
<div class="wp-block-group mtb-pie-legal" style="padding-top:var(--wp--preset--spacing--md)"><!-- wp:paragraph {"textColor":"on-dark-muted","fontSize":"small"} -->
<p class="has-on-dark-muted-color has-text-color has-small-font-size">© <?php echo esc_html( gmdate( 'Y' ) ); ?> More Than Brows</p>
<!-- /wp:paragraph --><!-- wp:paragraph {"textColor":"on-dark-muted","fontSize":"small"} -->
<p class="has-on-dark-muted-color has-text-color has-small-font-size"><a href="/aviso-legal/">Aviso legal</a> · <a href="/privacidad/">Privacidad</a> · <a href="/cookies/">Cookies</a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
