# Seguridad, privacidad y moderación

## Datos prohibidos

No se solicitarán documentos de identidad, coordenadas, historias médicas, credenciales ni contacto dentro de notas comunitarias.

## Visibilidad

- Listas y detalles públicos omiten contacto.
- El endpoint de contacto exige login, registra el acceso y aplica rate limit.
- Ubicación exacta de encontrados y ayudas sensibles exige login.
- Lugares de atención y última ubicación conocida son públicos.

## Medios

Bucket privado, URLs firmadas, máximo tres imágenes por caso, una por ayuda/lugar, 5 MB de entrada, redimensión a 1600 px, WebP y eliminación de EXIF.

## Comunidad

- Aviso de posible desactualización: al menos tres usuarios marcan `OUTDATED` en 24 horas y superan los `CURRENT`.
- Nota: 500 caracteres, una cada 10 minutos por publicación y máximo 20 al día.
- Tres reportes distintos en 24 horas cambian moderación a `UNDER_REVIEW`; nunca ocultan automáticamente.

## Autoridad

Los roles viven en `Profile`, no en `user_metadata`. El backend verifica ownership y rol en cada mutación. Las claves secretas permanecen exclusivamente en NestJS.
