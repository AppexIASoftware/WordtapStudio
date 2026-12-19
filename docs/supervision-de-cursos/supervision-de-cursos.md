---
title: Supervisión de cursos: auditoría del catálogo (moderador)
owner: TBD
sources:
  - src/features/moderation/**
  - src/features/courses/components/builder/**
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Supervisión de cursos: auditoría del catálogo (moderador)

**Estado:** Vigente
**Para qué sirve:** Permite al moderador revisar el catálogo completo de cursos con la misma herramienta del administrador, en modo de auditoría.

## Qué es, en simple

Es el Creador de Cursos del administrador visto con ojos de moderador: mismo catálogo y mismo editor, pero orientado a inspeccionar cursos de otros docentes y corregir inconsistencias antes de publicar.

## Cómo funciona, paso a paso

1. El moderador abre **Supervisión de Cursos** y filtra el catálogo por estado, nivel o modalidad.
2. Abre cualquier curso en el editor para inspeccionar su estructura, lecciones y juegos.
3. Si detecta observaciones, las registra en la revisión del curso (misma bandeja de aprobaciones).
4. El curso aprobado pasa a **Publicados** y aparece en la app.

## Reglas de negocio

- El moderador no se apropia del curso: las correcciones de contenido sensibles se devuelven al docente por dictamen.
- La cabecera del catálogo conserva la leyenda de modo administrador cuando se reutiliza el workspace.
- El acceso a esta sección es exclusivo de moderador y administrador (ver `auth`).

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/courses/components/builder/` | Workspace compartido del editor con flags de capacidad |
| Web | `src/features/moderation/components/approval-audit-drawer.tsx` | Inspección curricular durante la revisión |
| Web | `src/features/moderation/hooks/use-moderator-approvals.ts` | Datos de la cola y del catálogo supervisado |

## Uso por rol

### Moderador

- Entrada principal: inspecciona el catálogo completo y el editor en modo auditoría.

### Administrador

- Puede ingresar por la misma ruta (la guarda permite admin en `/moderator`), aunque su entrada habitual es el Creador de Cursos.

### Docente

- Sin acceso a cursos ajenos.

## Inventario funcional completo

- Catálogo supervisado con los mismos filtros de estado que el administrador.
- Editor completo del curso en modo inspección: currícula, tarjetas, juegos y vista previa móvil.
- Derivación a la cola de revisiones para dictaminar (aprobar, cambios o rechazo).

## Detalles técnicos

- Ruta: `/moderator/courses`. Reutiliza el catálogo y el editor del administrador con capacidad de auditoría.
- Dictámenes vía `src/services/api/courses.ts` (`/admin/course-reviews/{id}/decision`).
- Inspección curricular en el workspace compartido del editor (`src/features/courses/components/builder/`).

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: supervisión del catálogo en modo auditoría para el moderador. |
| 2026-12-19 | Actualizado: la inspección curricular se describe sobre el workspace compartido del editor. |
