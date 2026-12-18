---
title: Cola de revisiones: dictamen de cursos (moderador)
owner: TBD
sources:
  - src/features/moderation/**
  - src/services/api/courses.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Cola de revisiones: dictamen de cursos (moderador)

**Estado:** Vigente
**Para qué sirve:** Revisa los cursos enviados por docentes y decide su aprobación, cambios o rechazo.

## Qué es, en simple

Es la bandeja de trabajo del moderador: la misma cola de aprobaciones del administrador, con dictamen, reasignación y publicación autorizada.

## Cómo funciona, paso a paso

1. La cola lista las solicitudes por estado; la insignia del menú cuenta las pendientes.
2. Al abrir una solicitud se inspecciona el curso completo (currícula, lecciones y juegos) con la vista previa móvil.
3. El moderador aprueba (con verificación de publicación), solicita cambios con plantilla, rechaza con motivo, reasigna a otro revisor o suspende la revisión.
4. La decisión llega al docente en **Mis Solicitudes**; si pidió cambios, el docente corrige y reenvía.

## Reglas de negocio

- Las plantillas de dictamen agregan texto a las observaciones; el docente recibe el detalle completo.
- Reasignar cambia al revisor responsable sin alterar el contenido del curso.
- Suspender una revisión la aparta temporalmente de la cola activa.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/moderation/components/approvals-table.tsx` | Tabla de la cola por estado |
| Web | `src/features/moderation/components/teacher-approval-drawer.tsx` | Revisión de la solicitud |
| Web | `src/features/moderation/components/publish-course-modal.tsx` | Autorización de publicación |
| Web | `src/features/moderation/components/request-changes-modal.tsx` | Dictamen con plantillas |
| Web | `src/features/moderation/components/reassign-reviewer-modal.tsx` | Reasignación de revisor |
| Web | `src/features/moderation/hooks/use-moderator-approvals.ts` | Datos y acciones de la cola |

## Uso por rol

### Moderador

- Cola propia con pestañas «Mis revisiones» y «Todas», dictamen completo y reasignación.

### Administrador

- Usa su bandeja de **Aprobaciones**; puede entrar a esta ruta por la guarda.

### Docente

- Sin acceso: sigue sus envíos en **Mis Solicitudes**.

## Inventario funcional completo

- Tabla por estado con búsqueda y selección de revisor asignado.
- Inspector curricular por lección y comparador de cambios (`diff-inspector.ts`).
- Modales: publicar, pedir cambios (plantillas), rechazar, reasignar y suspender revisión.
- Vista previa móvil del curso durante la revisión.

## Detalles técnicos

- Ruta: `/moderator/approvals`. Vista: `src/features/moderation/views/moderator-approvals-view.tsx`.
- Decisiones vía `POST /admin/course-reviews/{id}/decision` (`src/services/api/courses.ts`).
- Selección de pestañas (`mis`, `todas`) en `src/features/moderation/hooks/review-selection.ts`.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: cola del moderador, dictamen, reasignación y publicación. |
