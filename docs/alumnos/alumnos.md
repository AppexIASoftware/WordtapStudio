---
title: Alumnos: directorio global y diagnóstico SM-2
owner: TBD
sources:
  - src/features/admin-students/**
  - src/features/reinforcement/**
  - src/services/api/admin-diagnostics.ts
verified: 4b890d3
status: current
---

# Alumnos: directorio global y diagnóstico SM-2

**Estado:** Vigente
**Para qué sirve:** Consulta el diagnóstico completo de cada estudiante y programa refuerzos personalizados desde Studio.

## Qué es, en simple

Es el directorio global de estudiantes con su progreso, diagnóstico por palabra (modelo SM-2) y herramientas de refuerzo: enviar repasos individuales o campañas de refuerzo para la cohorte.

## Cómo funciona, paso a paso

1. El directorio lista estudiantes con progreso, precisión y última actividad; cada fila abre su ficha completa.
2. La ficha muestra métricas, vocabulario por estado (dominadas, por reforzar), lecciones y juegos.
3. **Enviar repaso** programa una sesión de refuerzo para el estudiante con los términos y el modo de juego elegidos.
4. La política SM-2 visible en el panel indica cómo se programan los repasos automáticos.

## Reglas de negocio

- El administrador ve el directorio completo; el moderador solo si tiene el permiso de ver directorio (ver `moderador.md`).
- Suspender o reactivar a un estudiante es una acción de estado con confirmación; el cambio aplica en la app y en Studio.
- Los refuerzos programados quedan registrados y le llegan al estudiante como actividad pendiente en la app.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-students/views/students-view.tsx` | Directorio global de estudiantes |
| Web | `src/features/admin-students/views/student-full-view.tsx` | Ficha completa del estudiante |
| Web | `src/features/admin-students/components/reinforce-modal.tsx` | Envío de repaso individual |
| Web | `src/features/admin-students/components/sm2-policy-card.tsx` | Política de repaso automático |
| Web | `src/features/reinforcement/components/reinforce-campaign-panel.tsx` | Campañas de refuerzo de cohorte |

## Uso por rol

### Administrador

- Directorio global completo con ficha, diagnóstico SM-2 y refuerzos individuales y de cohorte.

### Moderador

- Solo con permiso de directorio (ver `moderador.md`).

### Docente

- No usa este directorio global: sigue a sus estudiantes dentro de **Aulas & Cohortes**, incluida la vista de alumnos del catálogo para sus cohortes.

## Inventario funcional completo

- KPIs del directorio y grillas de métricas e inscripciones completas.
- Ficha del estudiante: progreso, vocabulario por estado SM-2, lecciones, juegos y racha.
- Diagnóstico por palabra con tropiezos frecuentes y política SM-2 visible.
- Envío de repaso individual (términos y modo de juego) y campañas de refuerzo de cohorte.
- Cambio de estado del estudiante (suspender/reactivar) con confirmación.

## Detalles técnicos

- Ruta: `/admin/students`. Vistas: `students-view.tsx`, `student-full-view.tsx` y `global-reinforce-view.tsx`.
- Servicio `src/services/api/dashboard.ts`: `GET /admin/students/{id}` y cambio de estado `POST /admin/students/{id}/status`.
- Diagnóstico y refuerzo: `src/services/api/admin-diagnostics.ts` (`/admin/students/diagnostics`, `/sm2-policy`, `/stumbles`, `POST /admin/students/reinforce`).

## Diagramas

Diagnóstico y refuerzo:

```mermaid
flowchart TD
    A[El estudiante practica en la app] --> B[El sistema registra aciertos y errores por palabra]
    B --> C[Diagnóstico SM-2: dominada o por reforzar]
    C --> D{¿Necesita refuerzo?}
    D -- Sí --> E[Repaso inteligente en la app]
    E --> F[Enviar repaso desde Studio]
    F --> E
    D -- No --> G[Continúa su ruta normal]
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/admin-students/views/global-reinforce-view.tsx` — vista principal de la sección.
- `features/admin-students/views/student-full-view.tsx` — vista principal de la sección.
- `features/admin-students/views/students-access-gate.tsx` — componente: students access gate.
- `features/admin-students/views/students-view.tsx` — vista principal de la sección.

### Componentes

- `features/admin-students/components/diagnostics-panel.tsx` — panel.
- `features/admin-students/components/full-enrollments-grid.tsx` — grilla.
- `features/admin-students/components/full-metrics-grid.tsx` — grilla.
- `features/admin-students/components/kpis.tsx` — componente: kpis.
- `features/admin-students/components/reinforce-modal.tsx` — modal de gestión/confirmación.
- `features/admin-students/components/sm2-policy-card.tsx` — tarjeta.
- `features/admin-students/components/status-modal.tsx` — modal de gestión/confirmación.
- `features/admin-students/components/vocabulary-table.tsx` — tabla de datos.
- `features/reinforcement/components/bulk-reinforce-workspace.tsx` — componente: bulk reinforce workspace.
- `features/reinforcement/components/collapse-toggle-button.tsx` — componente: collapse toggle button.
- `features/reinforcement/components/reinforce-campaign-panel.tsx` — panel.

### Raíz del feature

- `features/reinforcement/constants.ts` — constantes del dominio.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: directorio, diagnóstico SM-2 y refuerzos. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |
