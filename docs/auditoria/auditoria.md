---
title: Auditoría: registro de actividad y reportes
owner: TBD
sources:
  - src/features/admin-audit/**
  - src/services/api/audit.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Auditoría: registro de actividad y reportes

**Estado:** Vigente
**Para qué sirve:** Revisa el registro de actividad de la plataforma y atiende los reportes de contenido enviados por los estudiantes.

## Qué es, en simple

Es el libro de registro del sistema: quién hizo qué y cuándo, con filtros por usuario, acción y fecha, más la bandeja de reportes de contenido para resolverlos.

## Cómo funciona, paso a paso

1. Los registros se consultan por pestañas con filtros y paginación; cada fila se inspecciona en detalle.
2. Los reportes de estudiantes llegan con el contenido reportado, el motivo y quién lo reportó.
3. Cada reporte se resuelve (corregir el contenido), se descarta con motivo, o se deriva al editor o al diseñador de juegos.
4. Las decisiones quedan registradas en el mismo registro de auditoría.

## Reglas de negocio

- Solo el administrador accede a la auditoría completa; el moderador trabaja los reportes desde su apartado **Reportes**.
- Resolver un reporte puede corregir el contenido en el origen (curso o juego); descartar no modifica nada y queda registrado.
- Los filtros combinan usuario, acción, entidad y rango de fechas; los resultados se paginan.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-audit/views/audit-view.tsx` | Vista principal de auditoría |
| Web | `src/features/admin-audit/components/audit-logs-table.tsx` | Tabla de registros |
| Web | `src/features/admin-audit/components/audit-inspector-modal.tsx` | Detalle de un registro |
| Web | `src/features/admin-audit/components/content-reports-table.tsx` | Bandeja de reportes de contenido |
| Web | `src/features/admin-audit/components/report-triage-modal.tsx` | Resolución o descarte del reporte |
| Web | `src/features/admin-audit/hooks/use-admin-audit.ts` | Datos y filtros de auditoría |

## Uso por rol

### Administrador

- Acceso completo al registro de actividad y a la bandeja de reportes.

### Moderador

- Sin este apartado: atiende reportes desde **Reportes** y revisión desde **Cola de Revisiones**.

### Docente

- Sin acceso; ve solo sus reportes de contenido (ver `reportes/docente.md`).

## Inventario funcional completo

- Cinta de KPIs de actividad y pestañas de registros/reportes.
- Filtros por usuario, acción, entidad y fechas, con paginación.
- Inspector de un registro (diff de cambios cuando aplica).
- Bandeja de reportes de contenido con triage completo.

## Detalles técnicos

- Ruta: `/admin/audit`. Vista: `src/features/admin-audit/views/audit-view.tsx`.
- Servicio `src/services/api/audit.ts`: `GET /admin/audit-logs` con filtros y paginación.
- Reportes de contenido con el hook `use-teacher-content-reports.ts` según el rol.

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/admin-audit/views/audit-view.tsx` — vista principal de la sección.

### Componentes

- `features/admin-audit/components/audit-header.tsx` — encabezado.
- `features/admin-audit/components/audit-inspector-modal.tsx` — modal de gestión/confirmación.
- `features/admin-audit/components/audit-kpi-ribbon.tsx` — componente: audit kpi ribbon.
- `features/admin-audit/components/audit-logs-filters.tsx` — filtros.
- `features/admin-audit/components/audit-logs-table.tsx` — tabla de datos.
- `features/admin-audit/components/audit-pagination.tsx` — paginación.
- `features/admin-audit/components/audit-skeleton.tsx` — esqueleto de carga.
- `features/admin-audit/components/audit-tabs.tsx` — pestaña.
- `features/admin-audit/components/content-reports-table.tsx` — tabla de datos.
- `features/admin-audit/components/report-triage-modal.tsx` — modal de gestión/confirmación.

### Hooks

- `features/admin-audit/hooks/use-admin-audit.ts` — hook de datos y acciones (admin audit).
- `features/admin-audit/hooks/use-teacher-content-reports.ts` — hook de datos y acciones (teacher content reports).

### Raíz del feature

- `features/admin-audit/types.ts` — tipos del dominio.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: registro de actividad, inspección y triage de reportes. |
