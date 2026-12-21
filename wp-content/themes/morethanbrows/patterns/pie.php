<?php
/**
 * Title: Pie
 * Slug: morethanbrows/pie
 * Categories: footer
 * Block Types: core/template-part/footer
 * Inserter: no
 */
?>
<!-- wp:group {"align":"full","backgroundColor":"contrast","textColor":"base","style":{"spacing":{"padding":{"top":"var:preset|spacing|xl","right":"var:preset|spacing|md","bottom":"var:preset|spacing|lg","left":"var:preset|spacing|md"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull has-contrast-background-color has-base-color has-background has-text-color" style="padding-top:var(--wp--preset--spacing--xl);padding-right:var(--wp--preset--spacing--md);padding-bottom:var(--wp--preset--spacing--lg);padding-left:var(--wp--preset--spacing--md)">
<!-- wp:group {"align":"wide","layout":{"type":"default"},"style":{"spacing":{"blockGap":"var:preset|spacing|lg"}}} -->
<div class="wp-block-group alignwide">
<!-- wp:group {"layout":{"type":"flex","justifyContent":"space-between","flexWrap":"wrap"},"style":{"spacing":{"blockGap":"var:preset|spacing|lg"}}} -->
<div class="wp-block-group" style="gap:var(--wp--preset--spacing--lg)">
<!-- wp:group {"layout":{"type":"flex","orientation":"vertical"},"style":{"spacing":{"blockGap":"var:preset|spacing|sm"}}} -->
<div class="wp-block-group" style="gap:var(--wp--preset--spacing--sm)">
<!-- wp:image {"className":"mtb-logo mtb-logo-invertido","linkDestination":"custom"} -->
<figure class="wp-block-image mtb-logo mtb-logo-invertido"><a href="/"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/logo.png' ) ); ?>" alt="<?php esc_attr_e( 'More Than Brows, inicio', 'morethanbrows' ); ?>" /></a></figure>
<!-- /wp:image -->
<!-- wp:paragraph {"textColor":"on-dark-muted","fontSize":"small"} -->
<p class="has-on-dark-muted-color has-text-color has-small-font-size"><?php esc_html_e( 'Diseño de cejas personalizado · Zaragoza', 'morethanbrows' ); ?></p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->
<!-- wp:navigation {"overlayMenu":"never","hasIcon":false,"fontSize":"small"} -->
<!-- wp:navigation-link {"label":"Servicios","url":"/servicios/","kind":"custom"} /-->
<!-- wp:navigation-link {"label":"El método","url":"/el-metodo/","kind":"custom"} /-->
<!-- wp:navigation-link {"label":"Contacto","url":"/contacto/","kind":"custom"} /-->
<!-- wp:navigation-link {"label":"Reserva tu cita","url":"https://citas.morethanbrows.es/reservar","kind":"custom"} /-->
<!-- /wp:navigation -->
</div>
<!-- /wp:group -->
<!-- wp:group {"className":"mtb-pie-legal","layout":{"type":"flex","justifyContent":"space-between","flexWrap":"wrap"},"style":{"spacing":{"blockGap":"var:preset|spacing|sm","padding":{"top":"var:preset|spacing|md"}}}} -->
<div class="wp-block-group mtb-pie-legal" style="gap:var(--wp--preset--spacing--sm);padding-top:var(--wp--preset--spacing--md)">
<!-- wp:paragraph {"textColor":"on-dark-muted","fontSize":"small"} -->
<p class="has-on-dark-muted-color has-text-color has-small-font-size">© <?php echo esc_html( gmdate( 'Y' ) ); ?> More Than Brows</p>
<!-- /wp:paragraph -->
<!-- wp:group {"layout":{"type":"flex","flexWrap":"wrap"},"style":{"spacing":{"blockGap":"var:preset|spacing|md"}}} -->
<div class="wp-block-group" style="gap:var(--wp--preset--spacing--md)">
<!-- wp:paragraph {"textColor":"on-dark-muted","fontSize":"small"} -->
<p class="has-on-dark-muted-color has-text-color has-small-font-size"><a href="/aviso-legal/"><?php esc_html_e( 'Aviso legal', 'morethanbrows' ); ?></a></p>
<!-- /wp:paragraph -->
<!-- wp:paragraph {"textColor":"on-dark-muted","fontSize":"small"} -->
<p class="has-on-dark-muted-color has-text-color has-small-font-size"><a href="/privacidad/"><?php esc_html_e( 'Privacidad', 'morethanbrows' ); ?></a></p>
<!-- /wp:paragraph -->
<!-- wp:paragraph {"textColor":"on-dark-muted","fontSize":"small"} -->
<p class="has-on-dark-muted-color has-text-color has-small-font-size"><a href="/cookies/"><?php esc_html_e( 'Cookies', 'morethanbrows' ); ?></a></p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->
</div>
<!-- /wp:group -->
</div>
<!-- /wp:group -->
</div>
<!-- /wp:group -->
