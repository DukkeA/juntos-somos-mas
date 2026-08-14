# Arquitectura

## Límites

- `apps/web`: Next.js App Router, Supabase SSR, TanStack Query y UI shadcn.
- `apps/api`: NestJS REST `/api/v1`, autorización, reglas de dominio, Prisma y Supabase Storage.
- `shared`: paquete `@juntos/shared` con Zod, contratos, enums y DIVIPOLA.
- Supabase: Google Auth, PostgreSQL remoto y bucket privado `publication-media`.

El navegador nunca consulta tablas de dominio por PostgREST. Next reenvía `/api/v1/*` al backend. Las lecturas públicas no requieren sesión; las operaciones protegidas envían el access token Supabase como Bearer token.

## Flujo de identidad

1. Next inicia Google OAuth con Supabase.
2. `/auth/callback` intercambia el código y guarda cookies SSR.
3. `proxy.ts` refresca tokens mediante `getClaims()`.
4. Nest valida ES256 con el JWKS del proyecto y resuelve el rol en `Profile`.

## Flujo de datos

1. Los Server Components prefetchean listas o detalle público.
2. TanStack Query hidrata el resultado y administra filtros/mutaciones.
3. Nest valida entradas con `@juntos/shared`, aplica reglas y usa Prisma.
4. Los contactos y medios privados se obtienen por endpoints autenticados.

## Datos remotos

No existe PostgreSQL local. Desarrollo, migraciones y pruebas usan el proyecto Supabase actual. Las pruebas generan IDs propios, corren en serie y limpian únicamente sus registros.
