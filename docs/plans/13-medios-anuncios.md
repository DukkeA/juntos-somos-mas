# Plan 13: medios sensibles y anuncios

## Objetivo

Permitir que la información de emergencia incluya evidencia visual sin exponer contenido sensible de forma accidental, y habilitar un canal editorial breve para noticias y alertas prioritarias.

## Paquetes de trabajo

1. Datos: `MediaAsset.isSensitive`, modelo `Announcement`, contratos Zod y migración Prisma remota.
2. API: metadato sensible en publicaciones, portada en listados y CRUD de anuncios protegido por rol.
3. Publicaciones: selector shadcn Attachment, subida posterior a la creación, imágenes en listas/detalle y blur reversible.
4. Anuncios: carrusel público sin autoavance y panel editorial dentro de Moderación.
5. Cierre: documentación, checks integrales, runtime, accesibilidad y limpieza de datos efímeros.

## Restricciones

- PostgreSQL local no participa; la migración se aplica al proyecto Supabase configurado.
- Storage permanece privado y las descargas usan URLs firmadas.
- Máximo 5 MB; JPEG, PNG o WebP; tres imágenes en casos y una en ayudas, lugares o anuncios.
- El blur no convierte contenido prohibido en contenido aceptable ni actúa como control de acceso.
- El carrusel no autoavanza y no reserva espacio cuando no hay anuncios vigentes.
- Solo `MODERATOR` y `ADMIN` gestionan anuncios; la validación decisiva vive en NestJS.
- Una falla de imagen no debe inducir al usuario a crear un registro duplicado.

## Criterios de aceptación

- La creación usa Attachment con vista previa, texto alternativo, eliminación y marca sensible por imagen.
- Listas y detalles muestran imágenes; las sensibles nacen difuminadas y pueden revelarse y ocultarse de nuevo.
- Un anuncio público cumple simultáneamente estado publicado, inicio alcanzado y fin no vencido.
- El panel permite crear con imagen, publicar, volver a borrador, archivar y eliminar.
- Cambios editoriales invalidan las consultas públicas y administrativas de TanStack Query.
- Prisma, shared, API y web pasan formato, typecheck, tests y build.
- La ruta de inicio no presenta errores de consola ni violaciones Axe con un anuncio activo.

## Resultado

Completado el 14 de agosto de 2026 en cuatro commits funcionales y un cierre documental. La migración remota está reconciliada en la historia de Prisma; los datos usados para revisar el carrusel fueron eliminados después de la validación.
