# Reglas de colaboración

## Paquetes de trabajo y commits

- Divide la implementación en paquetes de trabajo pequeños y revisables.
- Al terminar cada paquete, revisa el diff y ejecuta la verificación proporcional a su riesgo.
- Después de una revisión satisfactoria, crea un commit Conventional Commit antes de iniciar el siguiente paquete.
- Mantén las pruebas y la documentación específica en el mismo commit que el comportamiento que verifican o explican.
- No mezcles refactors o cambios ajenos al propósito del paquete.
- Nunca incluyas archivos `.env`, credenciales ni secretos en Git.
