# Estado de implementación

Actualizado: 15 de agosto de 2026.

## Completado

- Contexto de producto, arquitectura, dominio, seguridad y planes por paquete.
- Monorepo pnpm con contratos Zod compartidos.
- Prisma 7 con modelos, migraciones e índices aplicados al Supabase remoto.
- Usuario remoto dedicado `prisma`, conexión por Supavisor y baseline de las dos migraciones locales completado.
- Bucket privado `publication-media` con límite de 5 MB y MIME restringidos.
- API versionada con autenticación JWT, roles, CRUD, contactos protegidos, medios, señales, notas, reportes y moderación.
- Imágenes adjuntas durante la creación, portada en listados, galería en detalle y difuminado reversible por contenido sensible.
- Anuncios con estado, prioridad, vigencia e imagen; carrusel público y panel editorial para moderadores/administradores.
- Frontend responsive con búsqueda, publicación, detalle, cuenta, moderación, OAuth y estados de recuperación.
- Navegación reducida a Explorar, Publicar y cuenta; el 123 permanece accionable en todas las rutas.
- Portada destilada a una búsqueda principal, búsqueda compartible por URL y filtros móviles bajo demanda.
- PWA instalable con shell mínimo y política de no cachear datos de emergencia.
- Dockerfiles y Compose sin PostgreSQL local.
- Google OAuth verificado hasta el consentimiento: Supabase redirige a Google con retorno configurado por `/auth/callback`.
- Storage privado configurado localmente con una clave secreta del backend.
- Cuenta administradora configurada mediante `ADMIN_EMAILS`, sin versionar su dirección.

## Despliegue inicial

- Repositorio público: `https://github.com/DukkeA/juntos-somos-mas`.
- Frontend Next.js: `https://juntos-somos-mas-web-dukkes-projects.vercel.app`.
- API NestJS: `https://juntos-somos-mas-api-dukkes-projects.vercel.app`.
- Ambos proyectos de Vercel están conectados a `main` y generan despliegues automáticos al recibir pushes.
- La API usa el preset oficial de NestJS; el healthcheck remoto en `/api/v1/health` responde con servicio y base de datos activos.
- Las variables se configuraron en Vercel para Producción y Preview sin versionar sus valores. El frontend solo recibe la URL y la clave publicable de Supabase; la clave secreta permanece exclusivamente en la API.

## Configuración externa pendiente

1. En Supabase Auth, establecer el Site URL de producción y permitir `https://juntos-somos-mas-web-dukkes-projects.vercel.app/auth/callback`. CORS de la API ya usa el dominio de producción.
2. Diseñar políticas antes de habilitar RLS si el esquema `app` llega a exponerse mediante Data API.

## Verificaciones remotas

- Security Advisor de Supabase: solo advierte que la protección de contraseñas filtradas está desactivada; no afecta el flujo actual, que usa exclusivamente Google OAuth.
- Performance Advisor: solo informa índices sin uso, esperado con tablas vacías; no recomienda retirarlos antes de tráfico real.
- El esquema `app` no está expuesto por PostgREST y sus permisos para `anon` y `authenticated` fueron revocados. La API es el único acceso de dominio.
- El inspector genérico de tablas marca RLS desactivado en `app`. No se habilitó automáticamente: requiere decidir políticas antes de exponer el esquema mediante Data API.

## Verificaciones locales de UI

- Crítica Impeccable inicial guardada en `.impeccable/critique/` y usada como línea base.
- Detector final de integridad Impeccable: cero hallazgos sobre `apps/web`.
- Axe WCAG 2 A/AA: cero violaciones en inicio, búsqueda e ingreso.
- Next.js/Turbopack: sin problemas de compilación ni errores de sesión en las rutas verificadas.
- Formato, typecheck, build y 41 pruebas del monorepo completados correctamente.
- Carrusel validado con datos efímeros en el runtime real: cero errores de consola y cero violaciones Axe en `main`; el registro de prueba se eliminó al finalizar.
