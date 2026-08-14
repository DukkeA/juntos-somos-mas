# Estado de implementación

Actualizado: 14 de agosto de 2026.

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

## Configuración externa pendiente

1. Añadir los dominios de producción a las URLs permitidas de Supabase Auth y a CORS cuando se defina el hosting.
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
- Formato, typecheck, lint y las 7 pruebas del frontend completados correctamente.
- Carrusel validado con datos efímeros en el runtime real: cero errores de consola y cero violaciones Axe en `main`; el registro de prueba se eliminó al finalizar.
