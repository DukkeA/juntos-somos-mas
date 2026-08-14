# Plan 05: API backend

## Alcance

- REST `/api/v1` para publicaciones, medios, contacto, señales, notas, reportes y moderación.
- Errores, paginación, Swagger y logs estructurados.

## Restricciones

- Controladores delgados; Prisma solo desde servicios/repositorios.
- Máximo 50 elementos por página.
- Mutaciones transaccionales e idempotentes donde corresponda.

## Aceptación

- Contratos compartidos y Swagger coinciden.
- Pruebas cubren filtros, ownership y transiciones.
- Payloads públicos no contienen campos sensibles.
