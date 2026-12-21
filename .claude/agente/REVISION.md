   - Marcado de bloques: ¿cada bloque abre y cierra bien, con atributos JSON válidos y el HTML que
     guarda ese bloque con esos atributos (clases wp-block-*, has-*-color, has-background)? Un
     bloque cuyo HTML no coincide sale «no válido» en el editor aunque se vea en la web.
   - Estilos solo con variables: ningún color, fuente ni medida escritos a mano fuera de theme.json
     (presets de la paleta, de tamaño y de espaciado, o var(--wp--custom--…)).
   - Fidelidad al diseño de docs/diseno/: textos, orden de secciones, enlaces (reserva en
     https://masquecitas.morethanbrows.es/reservar, Instagram @morethanbrows.zgz) y jerarquía de títulos.
   - PHP: todo lo que se imprime escapado (esc_html, esc_attr, esc_url); textos traducibles con el
     dominio morethanbrows; nada de entrada del usuario sin validar; sin consultas a la base.
   - RGPD y terceros: ni Google Maps ni Instagram ni otros recursos externos se cargan sin una
     acción de la persona; ningún script ni fuente de un CDN.
   - Accesibilidad: un h1 por página, títulos sin saltos, alt en imágenes, iconos decorativos
     aria-hidden, contraste (nada de texto rosa sobre blanco), zonas táctiles suficientes.
   - Tests: ¿prueban lo que dicen? (Los de «Tests de aceptación» los escribió Claude y no se
     modifican: juzga la implementación contra ellos, no los pidas cambiar.)
   - Alcance: cambios que la tarea no pide.
