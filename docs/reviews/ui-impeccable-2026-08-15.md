# Auditoría Impeccable de interfaz

Fecha: 2026-08-15

Alcance: `apps/web`, todas las rutas y estados disponibles

Método: critique dual independiente, audit de implementación y polish posterior

## Veredicto de integridad

La implementación entiende el objetivo del producto y el sistema de diseño. La arquitectura visual es coherente, las rutas responden bien en escritorio y móvil, los estados de consulta están ampliamente cubiertos y la identidad se mantiene específica. No se encontraron fallos P0, overflow horizontal ni errores de consola.

Las desviaciones importantes son operativas: información almacenada que no llega al detalle, una representación demasiado exacta de puntos aproximados, feedback desigual en mutaciones y excepciones al objetivo táctil de 44 px.

## Audit score

| Dimensión                    |   Puntaje | Evidencia                                                                                 |
| ---------------------------- | --------: | ----------------------------------------------------------------------------------------- |
| Jerarquía visual             |       4/4 | H1 único por ruta, tareas principales claras y densidad controlada.                       |
| Interacción y estados        |       3/4 | Consultas completas; feedback incompleto en mutaciones y edición parcial.                 |
| Responsive                   |       3/4 | Sin overflow y buen cambio lista/mapa; formularios protegidos muy largos.                 |
| Accesibilidad                |       3/4 | Semántica, focos y 44 px generales; mapa, skip link y algunos enlaces son excepciones.    |
| Integridad de implementación |       3/4 | Componentes/tokens coherentes; detalle y formulario no cierran todo el contrato de datos. |
| **Total**                    | **16/20** | **Apto como base; requiere correcciones P1 antes de producción.**                         |

## Matriz por página y estado

| Ruta                           | Estados revisados                                                                  | Resultado de audit                                                                                         |
| ------------------------------ | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/`                            | carga, anuncios, publicaciones pobladas, sensible, vacío/error por código          | Clara y específica. El carrusel no comunica carga/error y un enlace seed contradice su etiqueta.           |
| `/buscar`                      | carga, error, cero, poblado, filtros desktop/sheet, sensible                       | Buen patrón de recuperación; URL sincronizada, cero resultados accionable y sin overflow.                  |
| `/mapa`                        | carga, error, vacío, puntos, cluster, popup, filtros, ajuste, lista/mapa móvil     | Funcional y legible. Controles internos pequeños; departamento ausente del rail desktop.                   |
| `/publicaciones/[id]` CASE     | carga, error, sensible, notas, contacto protegido, resuelto                        | Omite atributos de reconocimiento y fecha del caso. Las notas no muestran carga/error propio.              |
| `/publicaciones/[id]` AID      | disponibilidad, vigencia, contacto, mapa                                           | Falta vencimiento visible; punto aproximado ofrece acciones de exactitud excesiva.                         |
| `/publicaciones/[id]` RESOURCE | horario, requisitos, fuente, vigencia, mapa                                        | La fuente y última confirmación existen en datos pero no se muestran.                                      |
| `/ingresar`                    | anónimo por código, autenticado por navegador, error OAuth                         | H1, salida y preservación de intención correctos.                                                          |
| `/publicar`                    | CASE/AID/RESOURCE, adjuntos, sensible, ubicación, validación, envío                | Completo pero muy largo; errores agregados al final y sin borrador.                                        |
| `/mis-publicaciones`           | carga, error, vacío, poblado por código, lifecycle, upload, borrar                 | Buen vacío. Cerrar sesión está duplicado y faltan mensajes de acción.                                      |
| `/moderacion`                  | permisos, tabs, anuncios carga/error/vacío/poblado, cola carga/error/vacío/poblado | Estructura clara; feedback de acciones incompleto y tabs móviles quedan bajo 44 px.                        |
| `/publicaciones/[id]/editar`   | carga, error, formulario, guardando                                                | Solo permite editar título, resumen y ubicación; no todo lo creado.                                        |
| `/acerca`                      | contenido                                                                          | Clara, breve y consistente.                                                                                |
| `/seguridad`                   | contenido                                                                          | Buen contexto de privacidad; 123 es texto dentro del artículo, aunque el header/footer sí son accionables. |
| `/offline`                     | sin conexión, recuperación                                                         | Mensaje seguro y CTA claro.                                                                                |

## P1

1. Mostrar en detalle los atributos de CASE, vencimiento de AID y fuente/confirmación de RESOURCE.
2. Diferenciar acciones de ubicación exacta y aproximada.
3. Completar feedback de notas, señales, cuenta y moderación.
4. Elevar controles propios del mapa y tabs a 44 px.
5. Añadir salto al contenido y revisar objetivos táctiles secundarios.

## P2

1. Llevar departamento al filtro desktop del mapa.
2. Eliminar cierre de sesión duplicado en `Mis publicaciones`.
3. Corregir advertencia LCP de la primera imagen de detalle.
4. Diseñar borrador/reanudación y errores por campo como paquete funcional.
5. Ampliar la edición a los campos específicos de cada tipo.
6. Actualizar el contexto de producto que aún niega la existencia del mapa.

## Evidencia técnica

- Detector Impeccable: 85 archivos, salida `[]`, cero reglas activadas.
- Viewports: 1440×900 y 390×844.
- Overflow: `scrollWidth === clientWidth` en todas las rutas medidas.
- Consola: cero errores; warning LCP de Next/Image y sprites ausentes de MapLibre.
- Frontend antes de polish: `lint`, `typecheck` y 25 pruebas pasan.
- Axe no estaba disponible en la superficie read-only del navegador.

## Restricciones de la revisión

No se enviaron formularios, reportes, votos, uploads ni acciones destructivas. Esos estados se auditaron desde el código para no alterar Supabase. El detector no pudo inyectar overlay en la pestaña read-only; se usaron JSON CLI, DOM, ARIA, geometría renderizada, interacción reversible y consola.

## Estado del polish

Completado después de preservar el baseline. Se aplicaron estos paquetes:

1. Accesibilidad y mapas:
   - salto al contenido principal;
   - objetivos táctiles de 44 px en controles del mapa, popup, menús y adjuntos;
   - tabs de moderación más altas;
   - filtro de departamento disponible también en desktop;
   - cierre de sesión eliminado de `Mis publicaciones` porque ya existe en el avatar;
   - ubicaciones aproximadas sin coordenadas crudas, copia ni ruta exacta.
2. Detalles y estados de consulta:
   - CASE muestra edad, señas particulares, vestimenta, especie, raza, color y fecha del evento;
   - AID muestra su vencimiento;
   - RESOURCE muestra última confirmación y fuente compartida;
   - lifecycle archivado y alias de autor visibles;
   - notas con carga, error y reintento;
   - carrusel con carga, error y reintento;
   - primera imagen del detalle priorizada para LCP.
3. Mutaciones y recuperación:
   - notas conservan el texto hasta confirmar éxito;
   - señales, cuenta, uploads, moderación y anuncios informan éxito/error;
   - acciones duplicadas quedan deshabilitadas mientras están pendientes;
   - resúmenes de error de publicar/anuncios reciben foco.

## Verificación posterior

- Detector Impeccable final, ejecutado una vez después de los cambios: `[]`.
- Next `/_next/mcp`: `get_compilation_issues` sin issues y `get_errors` sin errores de configuración o sesión.
- Browser: CASE, AID, RESOURCE y mapa verificados con contenido real; React DevTools confirmó los componentes esperados.
- Axe integrado de agent-browser no devolvió violaciones WCAG A/AA en portada, mapa y detalle CASE.
- Responsive: inspección visual final a 1440×900 y 390×844 sin overflow.
- Monorepo: 16 pruebas API + 25 pruebas web, `typecheck` completo y build de producción pasan.

## Trabajo futuro deliberado

Estas mejoras requieren ampliar comportamiento o contratos y no se mezclaron con el polish visual:

1. Borrador local seguro y reanudación del formulario largo.
2. Errores específicos junto a cada campo, además del resumen enfocado.
3. Edición de todos los campos propios de CASE/AID/RESOURCE; hoy el backend solo admite el subconjunto general.
4. Actualización de `PRODUCT.md` para reflejar mapas y coordenadas.
5. Revisar el estilo remoto de MapLibre para eliminar warnings de sprites y medir CLS/LCP en producción, no en dev.
6. Corregir el anuncio seed cuyo texto promete el mapa comunitario pero enlaza a Google Maps.
