# Plan 12: QA y preparación de despliegue

## Alcance

- Pruebas unitarias, integración, E2E, Dockerfiles, Compose y runbook.

## Restricciones

- Compose contiene web y API, no PostgreSQL.
- Migraciones son un paso explícito, no ocurren al iniciar réplicas.
- No se despliega automáticamente a un proveedor.

## Aceptación

- Builds y pruebas en verde.
- Contenedores conectan al Supabase remoto y pasan healthchecks.
- Migraciones y advisors quedan limpios.
