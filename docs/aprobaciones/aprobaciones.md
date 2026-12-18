---
title: Aprobaciones: revisión y publicación de cursos
owner: TBD
sources:
  - src/features/moderation/**
  - src/services/api/courses.ts
verified: 4b890d3
status: current
---

# Aprobaciones: revisión y publicación de cursos

**Estado:** Vigente
**Para qué sirve:** Revisa los cursos enviados por docentes y decide su publicación, o devuelve correcciones al autor.

## Qué es, en simple

Es la bandeja donde el administrador y el moderador revisan cursos completos antes de que lleguen al catálogo. Cada solicitud se puede aprobar, pedir cambios, rechazar, reasignar a otro revisor o suspender de la revisión.

## Cómo funciona, paso a paso

1. La bandeja lista las solicitudes por estado y curso; la insignia del menú cuenta las pendientes.
2. Al abrir una solicitud se revisa el curso completo: estructura, lecciones, tarjetas y juegos, con prueba móvil cuando aplica.
3. El revisor aprueba la publicación, solicita cambios con plantilla de observaciones, rechaza con motivo, reasigna a otro revisor o suspende temporalmente la revisión.
4. La decisión queda registrada y el docente la ve en **Mis Solicitudes**.

## Reglas de negocio

- Solo administradores y moderadores acceden a esta bandeja; el docente es redirigido a su espacio.
- Un curso solo llega al catálogo público tras la aprobación registrada en el servidor.
- Las solicitudes de cambio adjuntan las observaciones del dictamen; el docente corrige y reenvía desde el editor.
- Ver detalle operativo y de estados en el documento existente [Cursos: cambios pendientes y bandeja de aprobaciones](../cursos/aprobaciones-y-cambios.md).

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/moderation/components/approvals-table.tsx` | Tabla de solicitudes por estado |
| Web | `src/features/moderation/components/approval-audit-drawer.tsx` | Revisión completa del curso |
| Web | `src/features/moderation/components/request-changes-modal.tsx` | Dictamen con solicitudes de cambio |
| Web | `src/features/moderation/components/publish-course-modal.tsx` | Confirmación de publicación |
| Web | `src/features/moderation/components/reject-course-modal.tsx` | Rechazo con motivo |
| Web | `src/features/moderation/hooks/use-moderator-approvals.ts` | Datos y acciones de la bandeja |

## Uso por rol

### Administrador

- Bandeja completa en `course-approvals-view.tsx`: aprobar y publicar, pedir cambios, rechazar, reasignar revisor y suspender la revisión.

### Moderador

- Misma cola desde su vista propia (ver `cola-de-revisiones`).

### Docente

- Sin acceso: sus envíos se siguen en **Mis Solicitudes**.

## Inventario funcional completo

- Tabla por estado (pendientes, en revisión, aprobadas, rechazadas, correcciones) con búsqueda y selección de revisor.
- Drawer de auditoría curricular con pestaña de currícula e inspector de lecciones.
- Modales: publicar, pedir cambios (con plantillas), rechazar con motivo, reasignar revisor y suspender revisión.
- Historial de revisiones (`GET /admin/course-reviews/history`).

## Detalles técnicos

- Ruta: `/admin/approvals`. Vista: `src/features/moderation/views/course-approvals-view.tsx`.
- Servicio `src/services/api/courses.ts`: `GET /admin/course-reviews`, `GET /admin/course-reviews/history` y `POST /admin/course-reviews/{id}/decision`.
- La suspensión temporal de una revisión usa `POST /admin/courses/{courseId}/suspend-review`.
- Hooks de datos en `src/features/moderation/hooks/` (`use-moderator-approvals.ts`, `review-selection.ts`).

## Diagramas

Ciclo de una revisión:

```mermaid
stateDiagram-v2
    [*] --> Pendiente: el docente envía el curso
    Pendiente --> En revisión: un revisor abre la solicitud
    En revisión --> Aprobada: verificar y publicar
    En revisión --> Cambios pedidos: dictamen con observaciones
    En revisión --> Rechazada: motivo registrado
    En revisión --> Suspendida: pausa temporal de la revisión
    En revisión --> Reasignada: cambia el revisor responsable
    Cambios pedidos --> En revisión: el docente corrige y reenvía
    Aprobada --> [*]
    Rechazada --> [*]
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/moderation/views/course-approvals-view.tsx` — vista principal de la sección.
- `features/moderation/views/moderator-approvals-view.tsx` — vista principal de la sección.
- `features/moderation/views/moderator-reports-view.tsx` — vista principal de la sección.
- `features/moderation/views/teacher-reports-view.tsx` — vista principal de la sección.

### Componentes

- `features/moderation/components/approval-audit-drawer.tsx` — panel lateral.
- `features/moderation/components/approvals-table.tsx` — tabla de datos.
- `features/moderation/components/curriculum-preview-tab.tsx` — vista principal de la sección.
- `features/moderation/components/moderator-lesson-inspector.tsx` — inspector.
- `features/moderation/components/publish-course-modal.tsx` — modal de gestión/confirmación.
- `features/moderation/components/reassign-reviewer-modal.tsx` — modal de gestión/confirmación.
- `features/moderation/components/reject-course-modal.tsx` — modal de gestión/confirmación.
- `features/moderation/components/request-changes-modal.tsx` — modal de gestión/confirmación.
- `features/moderation/components/suspend-review-modal.tsx` — modal de gestión/confirmación.
- `features/moderation/components/teacher-approval-drawer.tsx` — panel lateral.

### Hooks

- `features/moderation/hooks/review-selection.ts` — vista principal de la sección.
- `features/moderation/hooks/use-moderator-approvals.ts` — hook de datos y acciones (moderator approvals).
- `features/moderation/hooks/use-teacher-approvals.ts` — hook de datos y acciones (teacher approvals).

### Utilidades

- `features/moderation/utils/diff-inspector.ts` — inspector.

### Datos

- `features/moderation/data/mock-moderator-data.ts` — utilidad, tipos o datos de apoyo.

### Tipos

- `features/moderation/types/index.ts` — utilidad, tipos o datos de apoyo.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: bandeja de revisión, dictamen y decisiones. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |
