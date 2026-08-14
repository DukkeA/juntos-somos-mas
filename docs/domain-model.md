# Modelo de dominio

## Publicación base

`Publication` concentra autor, clase, título, resumen, ubicación, visibilidad, ciclo y moderación. `CASE`, `AID` y `RESOURCE` tienen una relación uno a uno con su detalle.

- Ciclo: `ACTIVE`, `RESOLVED`, `ARCHIVED`.
- Moderación: `VISIBLE`, `UNDER_REVIEW`, `HIDDEN`.
- Ubicación: códigos DIVIPOLA, barrio, dirección, indicaciones, enlace Maps y visibilidad.

## Casos

- Sujeto: `PERSON` o `PET`.
- Situación: `MISSING` o `FOUND`.
- La última ubicación conocida de un desaparecido es pública.
- La dirección actual de una persona o mascota encontrada exige login.

## Ayudas

- Dirección: `OFFER` o `REQUEST`.
- Categorías: agua, comida, transporte, alojamiento, atención médica, insumos, voluntariado, rescate animal y otros.
- Vencen por defecto en 24 horas y como máximo en 7 días.

## Lugares

Centros de acopio, albergues, cocinas comunitarias, puntos médicos, veterinarios y de distribución. La dirección es pública y se muestra la última confirmación.

## Confianza comunitaria

- Una señal `CURRENT` o `OUTDATED` por usuario/publicación.
- Notas públicas, planas y no anidadas.
- Reportes privados y acciones administrativas auditadas.
- Las señales no cambian ni ocultan contenido automáticamente.
