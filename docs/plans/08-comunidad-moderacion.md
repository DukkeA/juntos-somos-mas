# Plan 08: comunidad y moderación

## Alcance

- Señales de vigencia para ayudas y lugares, notas, reportes, cola y auditoría.

## Restricciones

- Sin hilos ni validación oficial.
- Personas y mascotas no reciben votos de vigencia; su autor o moderación cierran el caso.
- Automatización solo marca `UNDER_REVIEW`; nunca oculta.

## Aceptación

- Umbrales usan usuarios únicos y ventana de 24 horas.
- El API rechaza señales para publicaciones `CASE` y mantiene `RESOLVED` limitado al autor o a roles de moderación.
- Rate limits sobreviven solicitudes concurrentes.
- Acciones administrativas son auditables.
