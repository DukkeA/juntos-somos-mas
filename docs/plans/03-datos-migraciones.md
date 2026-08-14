# Plan 03: datos y migraciones Supabase

## Alcance

- Modelar perfiles, publicaciones, subtipos, contactos, medios y comunidad.
- Mantener migraciones Prisma reproducibles y aplicarlas al Supabase remoto.
- Crear Storage privado y corregir advisors.

## Restricciones

- Prohibidos `migrate reset`, truncados globales y limpieza ambigua.
- Las pruebas remotas corren en serie y borran solo sus IDs.
- El dominio no se expone por PostgREST.

## Aceptación

- Historial de migraciones sin drift.
- Índices de búsqueda y filtros presentes.
- Advisors sin hallazgos nuevos no documentados.
