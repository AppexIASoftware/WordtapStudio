---
title: Dashboard: indicadores por rol
owner: TBD
sources:
  - src/features/dashboard/**
  - src/services/api/dashboard.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Dashboard: indicadores por rol

**Estado:** Vigente
**Para qué sirve:** Muestra a cada rol el resumen de su trabajo del día: indicadores, pendientes y accesos directos de su panel.

## Qué es, en simple

Es la pantalla de entrada de cada rol. Administrador, moderador y docente ven el mismo apartado con contenido distinto según su función: supervisión de plataforma, calidad de contenido o pipeline de sus cursos.

## Cómo funciona, paso a paso

1. Al ingresar, el sistema redirige a la ruta inicial del rol (ver `auth`).
2. La vista carga los indicadores del rol con esqueletos mientras responden las consultas.
3. Desde las tarjetas se accede a los pendientes: revisiones de cursos, postulaciones docentes o reportes abiertos, según el rol.
4. En el dashboard docente se puede abrir el perfil académico público y editarlo con el mismo formulario de tags de especialidad.

## Reglas de negocio

- Cada rol solo ve sus indicadores: el docente no ve métricas globales de plataforma y el administrador no ve el pipeline privado de un docente.
- Los contadores de pendientes (revisiones y reportes) también aparecen como insignias en el menú lateral del administrador y del moderador.
- Los datos se consultan en vivo al entrar; no se guardan copias en el navegador.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/dashboard/components/admin-dashboard.tsx` | Dashboard del administrador |
| Web | `src/features/dashboard/components/moderator-dashboard.tsx` | Métricas de calidad del moderador |
| Web | `src/features/dashboard/components/instructor-dashboard.tsx` | Pipeline y KPIs del docente |
| Web | `src/features/dashboard/components/teacher-kpi-grid.tsx` | Tarjetas de indicadores docentes |
| Web | `src/features/dashboard/components/teacher-pipeline.tsx` | Embudo de cursos del docente |
| Web | `src/features/dashboard/components/specialty-tags-input.tsx` | Editor de especialidades del perfil docente |

## Uso por rol

### Administrador

- Ve el dashboard de supervisión de plataforma (`admin-dashboard.tsx`, `admin-domain-panels.tsx`) con indicadores globales y accesos a aprobaciones y auditoría.

### Moderador

- Ve **Métricas de Calidad** (`moderator-metrics-view.tsx`): pendientes de revisión y reportes abiertos, con insignias en el menú.

### Docente

- Ve su panel (`instructor-dashboard.tsx`): KPIs, pipeline de cursos por estado, mapa de dificultad y acceso a su perfil académico (`teacher-profile-modal.tsx`, `teacher-profile-view.tsx`).

## Inventario funcional completo

- Indicadores por rol con esqueletos de carga dedicados (`admin-dashboard-skeleton.tsx`).
- Pipeline docente por estados del curso y grilla de KPIs (`teacher-kpi-grid.tsx`).
- Mapa de calor de dificultad de términos (`teacher-difficulty-heatmap.tsx`).
- Borrador y validación del perfil docente (`use-teacher-profile-draft.ts`, `teacher-profile-validation.ts`).

## Detalles técnicos

- Rutas: `/admin/dashboard`, `/moderator`, `/teacher`.
- Servicio `src/services/api/dashboard.ts`: `GET /admin/dashboard`, `GET /teacher/dashboard?period=`, `GET /teacher/global-students` y estado del estudiante `POST /admin/students/{id}/status`.
- Vistas por rol en `src/features/dashboard/views/` (métricas del moderador y perfil docente) y componentes en `src/features/dashboard/components/`.
- Mientras cargan los datos se muestran esqueletos de página completa, sin saltos de layout.

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/dashboard/views/moderator-metrics-view.tsx` — vista principal de la sección.
- `features/dashboard/views/teacher-profile-view.tsx` — vista principal de la sección.

### Componentes

- `features/dashboard/components/admin-dashboard-skeleton.tsx` — esqueleto de carga.
- `features/dashboard/components/admin-dashboard.tsx` — componente: admin dashboard.
- `features/dashboard/components/admin-domain-panels.tsx` — panel.
- `features/dashboard/components/instructor-dashboard.tsx` — componente: instructor dashboard.
- `features/dashboard/components/moderator-dashboard.tsx` — componente: moderator dashboard.
- `features/dashboard/components/specialty-tags-input.tsx` — componente: specialty tags input.
- `features/dashboard/components/teacher-difficulty-heatmap.tsx` — componente: teacher difficulty heatmap.
- `features/dashboard/components/teacher-kpi-grid.tsx` — grilla.
- `features/dashboard/components/teacher-pipeline.tsx` — componente: teacher pipeline.
- `features/dashboard/components/teacher-profile-modal.tsx` — modal de gestión/confirmación.

### Hooks

- `features/dashboard/hooks/use-teacher-profile-draft.ts` — hook de datos y acciones (teacher profile draft).

### Utilidades

- `features/dashboard/utils/teacher-profile-validation.ts` — utilidad, tipos o datos de apoyo.

### Datos

- `features/dashboard/data/mock-moderator-kpis.ts` — utilidad, tipos o datos de apoyo.
- `features/dashboard/data/mock-teacher-metrics.ts` — utilidad, tipos o datos de apoyo.

### Tipos

- `features/dashboard/types/index.ts` — utilidad, tipos o datos de apoyo.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: dashboards por rol e indicadores principales. |
