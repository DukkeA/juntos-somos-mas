# Juntos somos más

Plataforma web y PWA para coordinar búsquedas, hallazgos, ayudas y lugares de apoyo durante una emergencia en Colombia.

## Estructura

- `apps/web`: Next.js 16, Supabase SSR Auth, TanStack Query y shadcn/ui.
- `apps/api`: NestJS 11, Prisma 7, JWT de Supabase y Storage privado.
- `shared`: contratos Zod y tipos compartidos.
- `docs`: arquitectura, seguridad y doce planes de trabajo con criterios de aceptación.

## Inicio local

1. Copia `.env.example` a `.env` y completa las variables. Los procesos locales también leen `apps/web/.env.local` y `apps/api/.env.local`.
2. Ejecuta `pnpm install`.
3. Ejecuta `pnpm dev`.
4. Abre `http://localhost:3000`; el API queda en `http://localhost:3001/api/v1` y Swagger en `/api/docs`.

No se requiere ni se admite PostgreSQL local: `DATABASE_URL` y `MIGRATION_DATABASE_URL` apuntan al proyecto remoto de Supabase.

## Calidad

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Base de datos

Las migraciones Prisma viven en `apps/api/prisma/migrations`. El esquema inicial fue aplicado al proyecto remoto mediante el conector de Supabase y las dos migraciones locales ya están baselineadas en `app._prisma_migrations`. `pnpm --filter api prisma:status` debe indicar que el esquema está actualizado antes de desplegar.

La conexión persistente usa Supavisor en modo sesión (puerto 5432) con el rol dedicado `prisma`. En Node se añade `uselibpqcompat=true&sslmode=require` para exigir cifrado sin activar la validación incompatible de la cadena del pooler.

## Contenedores

`docker compose up --build` inicia web y API; Compose no levanta una base local. Las migraciones se ejecutan como paso explícito del despliegue, nunca durante el arranque de una réplica.

Consulta [el estado de implementación](docs/implementation-status.md) y [los planes detallados](docs/plans/README.md).
