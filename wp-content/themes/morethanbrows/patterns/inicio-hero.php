<?php
/**
 * Title: Inicio: presentación
 * Slug: morethanbrows/inicio-hero
 * Categories: morethanbrows
 */
?>
<!-- wp:group {"tagName":"section","align":"full","style":{"spacing":{"padding":{"top":"var:preset|spacing|xxl","bottom":"var:preset|spacing|section"}}},"layout":{"type":"constrained"}} -->
<section class="wp-block-group alignfull" style="padding-top:var(--wp--preset--spacing--xxl);padding-bottom:var(--wp--preset--spacing--section)">
<!-- wp:group {"align":"wide","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide">
<!-- wp:columns {"verticalAlignment":"center","style":{"spacing":{"blockGap":{"top":"var:preset|spacing|xxl","left":"var:preset|spacing|xxl"}}}} -->
<div class="wp-block-columns are-vertically-aligned-center">
<!-- wp:column {"verticalAlignment":"center","width":"50%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis: 50%">
<!-- wp:group {"layout":{"type":"flex","orientation":"vertical"}} -->
<div class="wp-block-group">
<!-- wp:paragraph {"className":"is-style-antetitulo"} -->
<p class="is-style-antetitulo"><?php esc_html_e( 'Estudio de cejas · Zaragoza', 'morethanbrows' ); ?></p>
<!-- /wp:paragraph -->
<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading"><?php esc_html_e( 'Diseño de cejas personalizado', 'morethanbrows' ); ?></h1>
<!-- /wp:heading -->
<!-- wp:paragraph {"className":"mtb-medida","fontSize":"lead","textColor":"text-soft"} -->
<p class="mtb-medida has-text-soft-color has-text-color has-lead-font-size"><?php esc_html_e( 'Estudiamos la forma de tu rostro y tu ceja natural para diseñar la que de verdad te favorece. Y después la cuidamos contigo, mes a mes.', 'morethanbrows' ); ?></p>
<!-- /wp:paragraph -->
<!-- wp:buttons {"style":{"spacing":{"blockGap":"var:preset|spacing|sm"}}} -->
<div class="wp-block-buttons">
<!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://masquecitas.morethanbrows.es/reservar"><?php esc_html_e( 'Reserva tu cita', 'morethanbrows' ); ?></a></div>
<!-- /wp:button -->
<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="/servicios/"><?php esc_html_e( 'Ver servicios', 'morethanbrows' ); ?></a></div>
<!-- /wp:button -->
</div>
<!-- /wp:buttons -->
</div>
<!-- /wp:group -->
</div>
<!-- /wp:column -->
<!-- wp:column {"verticalAlignment":"center","width":"50%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis: 50%">
<!-- wp:image {"aspectRatio":"4/5","className":"mtb-foto mtb-foto--hero","scale":"cover"} -->
<figure class="wp-block-image mtb-foto mtb-foto--hero"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/foto-pendiente.svg' ) ); ?>" alt="<?php esc_attr_e( 'Foto pendiente: el estudio o un diseño de cejas', 'morethanbrows' ); ?>" style="aspect-ratio:4/5;object-fit:cover" /></figure>
<!-- /wp:image -->
</div>
<!-- /wp:column -->
</div>
<!-- /wp:columns -->
</div>
<!-- /wp:group -->
</section>
<!-- /wp:group -->
