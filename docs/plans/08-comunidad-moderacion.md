# Plan 08: comunidad y moderación

## Alcance

- Señales de vigencia, notas, reportes, cola y auditoría.

## Restricciones

- Sin hilos ni validación oficial.
- Automatización solo marca `UNDER_REVIEW`; nunca oculta.

## Aceptación

- Umbrales usan usuarios únicos y ventana de 24 horas.
- Rate limits sobreviven solicitudes concurrentes.
- Acciones administrativas son auditables.
