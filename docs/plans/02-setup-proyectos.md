# Plan 02: setup de proyectos

## Alcance

- Convertir `shared` en workspace compilable.
- Añadir React Query, Supabase SSR, Prisma, Swagger, seguridad y validación.
- Definir scripts raíz y `.env.example`.

## Restricciones

- Sin PostgreSQL local.
- Sin esquemas Zod duplicados.
- Ningún secreto en variables `NEXT_PUBLIC_*`.

## Aceptación

- Web, API y shared compilan.
- `/api/v1/health` responde por el proxy de Next.
- Entorno incompleto falla con mensajes accionables.
