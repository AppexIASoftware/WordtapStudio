---
title: Mis Solicitudes: seguimiento de revisiones (docente)
owner: TBD
sources:
  - src/features/moderation/**
  - src/services/api/courses.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Mis Solicitudes: seguimiento de revisiones (docente)

**Estado:** Vigente
**Para qué sirve:** Permite al docente seguir el estado de sus cursos enviados a revisión y atender los dictámenes.

## Qué es, en simple

Es la bandeja espejo de la cola de revisión: cada curso enviado aparece con su estado, el dictamen del revisor cuando existe y el acceso directo al editor para corregir.

## Cómo funciona, paso a paso

1. La lista muestra los cursos del docente por estado de revisión.
2. Al abrir una solicitud se leen las observaciones del dictamen (cambios pedidos, rechazo o suspensión).
3. Con **Corregir** se abre el editor del curso; corregido, se reenvía a revisión.
4. Al aprobarse, el curso pasa a **Publicados** en el Creador de Cursos.

## Reglas de negocio

- El docente solo ve sus propias solicitudes.
- Un curso en revisión no se edita hasta que vuelve con dictamen de cambios o termina la revisión.
- El detalle del dictamen incluye las plantillas y el texto libre del revisor.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/moderation/hooks/use-teacher-approvals.ts` | Solicitudes del docente |
| Web | `src/features/moderation/components/teacher-approval-drawer.tsx` | Detalle y dictamen de la solicitud |
| Web | `src/features/moderation/components/suspend-review-modal.tsx` | Aviso de revisión suspendida |

## Uso por rol

### Docente

- Sigue solo sus solicitudes: pendientes, en revisión, con cambios pedidos, aprobadas y rechazadas.

### Moderador y administrador

- Gestionan la cola desde **Cola de Revisiones** / **Aprobaciones**.

## Inventario funcional completo

- Pestañas por estado y detalle del dictamen con observaciones y plantillas aplicadas.
- Botón de corrección que abre el editor del curso.
- Avisos de revisión suspendida y de rechazo con motivo.

## Detalles técnicos

- Ruta: `/teacher/approvals`. Hook: `src/features/moderation/hooks/use-teacher-approvals.ts`.
- Servicio `src/services/api/courses.ts`: `GET /teacher/course-reviews`.
- Pestañas por estado: todas, correcciones, pendientes, aprobadas, rechazadas y atención.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: seguimiento de revisiones y atención de dictámenes. |
