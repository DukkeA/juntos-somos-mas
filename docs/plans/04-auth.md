# Plan 04: autenticación

## Alcance

- Google OAuth, callback, cookies SSR, logout y guard JWT en Nest.
- Perfil, roles y matriz de acceso.

## Restricciones

- Navegación pública.
- Autorización siempre en backend.
- No usar `user_metadata` para roles.

## Aceptación

- Sesión se crea, refresca y elimina.
- Tokens inválidos producen 401 y ownership inválido 403.
- Contacto y ubicación protegida nunca aparecen sin login.
