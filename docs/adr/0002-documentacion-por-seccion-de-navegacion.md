---
title: 0002 — Documentación por sección de navegación
owner: TBD
sources: []
verified: 4b890d3
status: current
---

# 0002. Documentación por sección de navegación

- **Estado:** aceptado
- **Fecha:** 2026-12-18
- **Decisores:** equipo Wordtap (conversación de documentación, 2026-12-18)
- **Afecta a:** la carpeta `docs/` de este repositorio: estructura, índice y variantes por rol

## Contexto

La documentación técnica de Studio necesitaba un orden estable y compartido. Había dos criterios en discusión: carpetas por rol del usuario (`admin/`, `moderador/`, `docente/`) o carpetas por sección del menú lateral del producto. El punto decisivo es que los espacios más grandes —Content Vault, Creador de Cursos y Minijuegos— son los mismos componentes para los tres roles (ver ADR 0001): documentarlos por carpeta de rol obligaría a copiar el mismo flujo tres veces, con deriva garantizada en cuanto uno cambiara.

Hechos actuales: la documentación previa vivía en `docs/cursos/aprobaciones-y-cambios.md` con índice en `docs/index.md` (columnas Sección | Documento | Estado), y la skill del proyecto (`structured-docs`) ya prescribe organización por navegación del producto.

## Decisión

Documentaremos **una carpeta por sección de la navegación del producto**, espejo del menú lateral de Studio. Dentro de cada sección habrá un documento principal compartido y, cuando un rol la usa distinto, un archivo por rol con sufijo (`admin.md`, `moderador.md`, `docente.md`). El sistema de roles en sí —matriz de permisos, asignación y suspensiones— se documenta una sola vez en la sección `roles-permisos/`. El índice (`docs/index.md`) es el mapa vivo: se actualiza en el mismo cambio en que se crea, actualiza o elimina un documento. Cada documento declara además, en su front matter, las rutas del código que describe (`sources`) y el commit de su última verificación (`verified`).

Esto es verificable: ninguna carpeta de primer nivel bajo `docs/` corresponde a un rol; toda carpeta corresponde a una etiqueta del menú lateral.

## Alternativas consideradas

| Opción | Por qué perdió |
|---|---|
| Carpetas por rol (`admin/`, `moderador/`, `docente/`) | Obliga a triplicar los espacios compartidos (Vault, Creador, Minijuegos); cada cambio debe repetirse en tres documentos y divergen |
| Carpetas espejo de `src/features` | El lector busca por pantalla, no por nombre interno de módulo; además el código se refactoriza sin que cambie el producto, y la documentación quedaría huérfana de su ruta |

## Consecuencias

- **Bueno:** quien usa el producto encuentra el documento en la sección que ya conoce del menú; lo compartido se escribe una sola vez y se corrige en un solo lugar; el front matter permite detectar automáticamente qué documentos quedaron viejos cuando cambia el código que describen.
- **Malo:** para ver «todo lo de un rol» hay que seguir los enlaces de cada sección (el índice los agrupa), en vez de abrir una sola carpeta; y una funcionalidad compartida mal ubicada en su sección principal afecta a los tres roles.
- **Seguimientos:** mantener el índice actualizado en el mismo cambio; correr el verificador de la skill `architecture-docs` (`docs-check.mjs`) tras cada tanda documental; si una sección supera un tamaño cómodo, subdividirla en documentos detalle dentro de la misma carpeta, nunca en carpetas paralelas.

## Verificación

- `docs/index.md` lista los documentos por sección con su estado y enlaza cada archivo real.
- Las carpetas de primer nivel coinciden con las etiquetas de `src/components/layout/sidebar/admin-nav.tsx`, `moderator-nav.tsx` y `teacher-nav.tsx`.
