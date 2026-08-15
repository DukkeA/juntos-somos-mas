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

- Una señal `CURRENT` o `OUTDATED` por usuario y publicación de tipo `AID` o `RESOURCE`.
- Los casos `CASE` no admiten señales comunitarias. Solo su autor, un moderador o un administrador puede cambiar su ciclo a `RESOLVED`.
- Notas públicas, planas y no anidadas.
- Reportes privados y acciones administrativas auditadas.
- Las señales no cambian ni ocultan contenido automáticamente.

## Medios

`MediaAsset` pertenece a una publicación y conserva ruta privada, tipo MIME, tamaño, texto alternativo, posición y `isSensitive`. Los casos admiten hasta tres imágenes; ayudas y lugares, una. La censura es una decisión de presentación reversible: la imagen sensible se difumina hasta que cada visitante decide revelarla.

## Anuncios editoriales

`Announcement` pertenece al moderador o administrador que lo creó. Incluye título, mensaje, enlace opcional, una imagen privada opcional, prioridad, vigencia y estado `DRAFT`, `PUBLISHED` o `ARCHIVED`. Solo un anuncio publicado, iniciado y no vencido aparece en el inicio.
