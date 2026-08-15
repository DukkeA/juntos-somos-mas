# Mapas y ubicaciones

## Decisión

La plataforma usa MapLibre GL con el estilo público de OpenFreeMap para los
mapas propios. Los enlaces universales de Google Maps se conservan para abrir
una ubicación o iniciar indicaciones, pero no son la fuente de datos del mapa.

Cada publicación puede guardar latitud, longitud, origen y precisión. El enlace
de Google Maps es opcional y se almacena por separado. La primera versión usa
columnas `Decimal` compatibles con Prisma; PostGIS queda reservado para cuando
el volumen requiera búsquedas por distancia o índices espaciales.

## Privacidad

- El endpoint público de mapa solo entrega coordenadas de publicaciones con
  ubicación `PUBLIC`.
- Las ubicaciones `AUTHENTICATED` nunca aparecen en consultas masivas, aunque
  quien consulta haya iniciado sesión. Se revelan únicamente en el detalle o
  flujo de contacto permitido.
- Los casos resueltos, publicaciones archivadas, moderación oculta y ayudas
  expiradas no aparecen en el mapa predeterminado.
- Las señales comunitarias de vigencia aplican solo a ayudas y lugares; nunca a
  casos de personas o mascotas.

## Proveedores y degradación

- El estilo de mapa será configurable y no quedará acoplado a un proveedor.
- La atribución de OpenFreeMap, OpenMapTiles y OpenStreetMap debe permanecer
  visible.
- La vista de lista es equivalente al mapa. Si las teselas fallan o no hay
  conexión, la búsqueda y el detalle textual siguen funcionando.
- No se precargan ni almacenan masivamente teselas desde el service worker.

## Implementación actual

- El frontend usa el estilo `bright` de OpenFreeMap y MapLibre GL 5.x.
- El worker CSP de MapLibre se sirve desde `/maplibre-worker.js` en el mismo
  origen y queda incluido en el bundle standalone de Next.js.
- `/mapa` consulta solo el rectángulo visible cuando la persona confirma
  "Buscar en esta zona"; la carga inicial usa los límites reales del mapa.
- Los puntos cercanos se agrupan en clusters. La lista lateral conserva acceso
  equivalente a cada publicación y funciona aunque el mapa no termine de cargar.
- Las coordenadas exactas de personas, mascotas y ayudas no se publican de forma
  masiva. Los lugares de apoyo sí pueden mostrarse con ubicación exacta cuando
  fueron marcados como públicos.
