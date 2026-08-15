# Seguridad, privacidad y moderación

## Datos prohibidos

No se solicitarán documentos de identidad, coordenadas, historias médicas, credenciales ni contacto dentro de notas comunitarias.

## Visibilidad

- Listas y detalles públicos omiten contacto.
- El endpoint de contacto exige login, registra el acceso y aplica rate limit.
- Ubicación exacta de encontrados y ayudas sensibles exige login.
- Lugares de atención y última ubicación conocida son públicos.

## Medios

Bucket privado, URLs firmadas, máximo tres imágenes por caso, una por ayuda/lugar o anuncio y 5 MB por archivo. Solo se aceptan JPEG, PNG y WebP. La plataforma no redimensiona ni elimina EXIF todavía, por lo que esa transformación debe completarse antes de tratar metadatos de archivos como saneados.

La persona que publica puede marcar cada imagen como sensible. La interfaz la presenta difuminada con una acción explícita para revelarla y volver a ocultarla; este control reduce exposición accidental, pero no sustituye la moderación ni modifica la autorización del archivo.

## Comunidad

- Aviso de posible desactualización para ayudas y lugares: al menos tres usuarios marcan `OUTDATED` en 24 horas y superan los `CURRENT`.
- Los casos de personas y mascotas no reciben señales de vigencia. Solo el autor, un moderador o un administrador puede marcarlos como resueltos.
- Nota: 500 caracteres, una cada 10 minutos por publicación y máximo 20 al día.
- Tres reportes distintos en 24 horas cambian moderación a `UNDER_REVIEW`; nunca ocultan automáticamente.

## Autoridad

Los roles viven en `Profile`, no en `user_metadata`. El backend verifica ownership y rol en cada mutación. Las claves secretas permanecen exclusivamente en NestJS.

La lectura de anuncios activos es pública. Listar borradores, crear, actualizar, subir imágenes, archivar o eliminar anuncios exige `MODERATOR` o `ADMIN` en el backend.
