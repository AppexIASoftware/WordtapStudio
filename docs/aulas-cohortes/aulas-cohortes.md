---
title: Aulas y cohortes: gestión de clase (docente)
owner: TBD
sources:
  - src/features/classrooms/**
  - src/features/reinforcement/**
  - src/services/api/classroom.ts
verified: 4b890d3
status: current
---

# Aulas y cohortes: gestión de clase (docente)

**Estado:** Vigente
**Para qué sirve:** Gestiona las aulas del docente: alta con código, currícula asignada, seguimiento de estudiantes, avisos y refuerzos.

## Qué es, en simple

Es el espacio de clase del docente. Cada aula tiene estudiantes inscritos con un código de invitación, cursos asignados, meta semanal y tres frentes de trabajo: cursos, repaso reforzado y desafíos.

## Cómo funciona, paso a paso

1. Se crea el aula con nombre, nivel, meta y cursos asignados; el sistema genera el código de invitación para compartir.
2. En **Cursos** se revisa la currícula por asignado y el acceso de cada curso (activo o de pago único del docente).
3. En **Repaso** se ven las palabras por reforzar de la cohorte y se programa una sesión de refuerzo exprés.
4. En **Desafíos** se asignan juegos del catálogo global o propios a la clase.
5. Los avisos a la clase se envían desde Studio y llegan a la app del estudiante como notificación.

## Reglas de negocio

- Cada aula pertenece a un docente: solo él ve sus estudiantes y su diagnóstico.
- El estudiante se une únicamente con el código del aula; sin código no hay acceso a la clase.
- Los cursos de docente de pago único requieren compra del estudiante antes de abrir sus lecciones (ver `monetizacion`).
- La meta semanal y la precisión de la cohorte se calculan del progreso real registrada en la app.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/classrooms/components/cohort-creation-workspace.tsx` | Alta y configuración del aula |
| Web | `src/features/classrooms/components/cohort-curriculum-panel.tsx` | Currícula y cursos asignados |
| Web | `src/features/classrooms/components/cohort-games-tab.tsx` | Desafíos asignados a la clase |
| Web | `src/features/classrooms/components/cohort-auto-reinforce-card.tsx` | Refuerzo automático de la cohorte |
| Web | `src/features/classrooms/components/broadcast-classroom-modal.tsx` | Aviso a toda la clase |
| Web | `src/features/reinforcement/components/bulk-reinforce-workspace.tsx` | Sesión de refuerzo exprés |

## Uso por rol

### Docente

- Único rol con este apartado: crea aulas, asigna cursos y juegos, sigue estudiantes y envía avisos.

### Administrador y moderador

- No ven las aulas privadas del docente desde Studio; el administrador sí ve estudiantes en el directorio global (ver `alumnos`).

## Inventario funcional completo

- Alta de aula con identidad, nivel recomendado, selector de meta semanal y cursos (oficiales y propios) (`cohort-creation-workspace.tsx`).
- Panel de currícula por curso asignado con acceso y estado de compra cuando aplica.
- Pestaña de juegos del aula: desafíos globales y propios asignados (`cohort-games-tab.tsx`).
- Vista de progreso de estudiantes y alumnos del catálogo global asignados a la cohorte.
- Refuerzo exprés de cohorte y refuerzo automático por tropiezos (`bulk-reinforce-workspace.tsx`, `cohort-auto-reinforce-card.tsx`).
- Difusión de avisos a la clase con destino accionable (`broadcast-classroom-modal.tsx`).
- Cursos de docente: precio, estado comprado y acceso permanente al comprarlo (ver `monetizacion`).

## Detalles técnicos

- Ruta: `/teacher/students`. Vistas de progreso y refuerzo en `src/features/classrooms/views/`.
- Servicio `src/services/api/classroom.ts`: `GET/POST /teacher/classrooms`, detalle por id, tropiezos (`/stumbles`), refuerzo grupal (`/reinforce`) y alta del estudiante `POST /classrooms/join` con código.
- Difusión a la clase: `POST /teacher/classrooms/{classroomId}/broadcast`.

## Diagramas

Ciclo de un aula:

```mermaid
flowchart TD
    A[Docente crea el aula y asigna cursos] --> B[Comparte el código de invitación]
    B --> C[El estudiante se une con el código]
    C --> D[Estudia cursos asignados en la app]
    D --> E[El diagnóstico marca palabras por reforzar]
    E --> F{Refuerzo}
    F --> G[Sesión exprés programada por el docente]
    F --> H[Repaso automático según la cohorte]
    G --> D
    H --> D
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/classrooms/views/classroom-reinforce-view.tsx` — vista principal de la sección.
- `features/classrooms/views/students-progress-view.tsx` — vista principal de la sección.

### Componentes

- `features/classrooms/components/broadcast-action-step.tsx` — componente: broadcast action step.
- `features/classrooms/components/broadcast-classroom-modal.tsx` — modal de gestión/confirmación.
- `features/classrooms/components/classrooms-header.tsx` — encabezado.
- `features/classrooms/components/cohort-auto-reinforce-card.tsx` — tarjeta.
- `features/classrooms/components/cohort-cards-grid.tsx` — tarjeta.
- `features/classrooms/components/cohort-course-card.tsx` — tarjeta.
- `features/classrooms/components/cohort-course-selector.tsx` — selector.
- `features/classrooms/components/cohort-creation-workspace.tsx` — componente: cohort creation workspace.
- `features/classrooms/components/cohort-curriculum-panel.tsx` — panel.
- `features/classrooms/components/cohort-games-tab.tsx` — pestaña.
- `features/classrooms/components/cohort-goal-selector.tsx` — selector.
- `features/classrooms/components/cohort-identity-card.tsx` — tarjeta.
- `features/classrooms/components/cohort-level-recommender.tsx` — componente: cohort level recommender.
- `features/classrooms/components/cohort-preview-card.tsx` — vista principal de la sección.
- `features/classrooms/components/cohort-student-table.tsx` — tabla de datos.
- `features/classrooms/components/cohort-stumble-cards.tsx` — tarjeta.
- `features/classrooms/components/cohort-workspace-header.tsx` — encabezado.
- `features/classrooms/components/cohorts-skeleton.tsx` — esqueleto de carga.
- `features/classrooms/components/course-groups.ts` — utilidad, tipos o datos de apoyo.
- `features/classrooms/components/global-students-table.tsx` — tabla de datos.
- `features/classrooms/components/notifications/detail-drawer.tsx` — panel lateral.
- `features/classrooms/components/notifications/entity-combobox.tsx` — componente: entity combobox.
- `features/classrooms/components/notifications/filter-bar.tsx` — componente: filter bar.
- `features/classrooms/components/notifications/format.ts` — formulario.
- `features/classrooms/components/notifications/panel.tsx` — panel.
- `features/classrooms/components/notifications/refresh-button.tsx` — componente: refresh button.
- `features/classrooms/components/notifications/row.tsx` — componente: row.
- `features/classrooms/components/notifications/skeleton.tsx` — esqueleto de carga.

### Hooks

- `features/classrooms/hooks/use-classroom-courses.ts` — hook de datos y acciones (classroom courses).
- `features/classrooms/hooks/use-cohort-form.ts` — hook de datos y acciones (cohort form).
- `features/classrooms/hooks/use-cohort-games.ts` — hook de datos y acciones (cohort games).
- `features/classrooms/hooks/use-global-students.ts` — hook de datos y acciones (global students).
- `features/classrooms/hooks/use-notification-entity-options.ts` — hook de datos y acciones (notification entity options).
- `features/classrooms/hooks/use-notification-history.ts` — hook de datos y acciones (notification history).
- `features/classrooms/hooks/use-students-progress.ts` — hook de datos y acciones (students progress).

### Tipos

- `features/classrooms/types/index.ts` — utilidad, tipos o datos de apoyo.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: aulas con código, currícula, meta, refuerzo exprés y desafíos. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |
