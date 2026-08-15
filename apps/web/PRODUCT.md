# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Colombianos afectados por el terremoto del 10 de agosto de 2026, sus familiares, voluntarios y organizaciones comunitarias. La mayoría usará un teléfono, posiblemente bajo estrés, con conectividad inestable y poco tiempo para aprender una interfaz.

## Product Purpose

Juntos Somos Más reúne en un único flujo comunitario la búsqueda de personas y mascotas, las ofertas o solicitudes de ayuda y los lugares de atención. El éxito significa que una persona pueda encontrar o publicar información útil rápidamente, comprender qué tan reciente es y contactar a la fuente con controles básicos de privacidad.

## Positioning

La plataforma combina publicaciones estructuradas, filtros territoriales colombianos y señales comunitarias de vigencia. No sustituye a las autoridades ni presenta la participación comunitaria como verificación oficial.

## Operating Context

- La consulta es pública.
- Google OAuth es obligatorio para publicar, editar, comentar, reportar o revelar contacto y ubicaciones protegidas. También se exige para señalar la vigencia de ayudas y lugares.
- Las personas publican casos, ayudas y lugares desde formularios cortos.
- Las publicaciones cambian con rapidez; siempre se muestra su última actividad.
- El teléfono 123 y las rutas oficiales de búsqueda deben permanecer visibles.

## Capabilities and Constraints

- Casos de personas o mascotas desaparecidas y encontradas.
- Ofertas y solicitudes de comida, agua, transporte, alojamiento, atención, suministros, voluntariado y rescate animal.
- Centros de acopio, albergues, cocinas comunitarias y puntos de atención.
- Las señales comunitarias de vigencia aplican solo a ayudas y lugares. Los casos de personas o mascotas se cierran como encontrados o resueltos únicamente por su autor, moderación o administración.
- Imágenes opcionales con texto alternativo y aviso reversible de contenido sensible.
- Noticias y alertas temporales en portada, gestionadas por moderadores y administradores.
- Listas y filtros; no hay mapa interactivo ni coordenadas.
- Un enlace de Google Maps puede suministrarse o generarse desde la dirección.
- No hay chat interno, push notifications ni sincronización offline en v1.
- Supabase provee Auth, Storage y PostgreSQL. NestJS y Prisma son la única puerta de acceso al dominio.
- Prisma mantiene los modelos y las migraciones, aplicadas al proyecto Supabase remoto.

## Brand Commitments

- Nombre: Juntos Somos Más.
- Voz: directa, serena, humana y sin lenguaje promocional.
- Conservar la identidad verde ya definida en `globals.css`, ajustándola cuando la legibilidad lo requiera.
- Usar shadcn para controles y patrones existentes.

## Evidence on Hand

No existen métricas, testimonios, inventarios ni contenido real para poblar la interfaz. La aplicación no debe fabricarlos. Las imágenes de publicaciones serán aportadas por la ciudadanía; las del carrusel, por moderación o administración.

## Product Principles

1. La tarea principal debe ser evidente en segundos.
2. La vigencia se comunica; nunca se presume.
3. La privacidad aumenta con el riesgo de la ubicación o el contacto.
4. La comunidad aporta contexto, no certificaciones.
5. Una conexión inestable nunca debe hacer pasar datos antiguos por actuales.

## Accessibility & Inclusion

La interfaz debe cumplir WCAG 2.2 AA, funcionar con teclado y lector de pantalla, tener objetivos táctiles de al menos 44 px y emplear español colombiano claro.
