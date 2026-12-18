---
title: Reportes: bandeja de contenido reportado
owner: TBD
sources:
  - src/features/admin-audit/**
  - src/features/moderation/views/moderator-reports-view.tsx
verified: 4b890d3
status: current
---

# Reportes: bandeja de contenido reportado

**Estado:** Vigente
**Para qué sirve:** Atiende los reportes que envían los estudiantes desde la app sobre lecciones, tarjetas o juegos con errores.

## Qué es, en simple

Es la mesa de incidentes de contenido: llega el reporte con el elemento reportado y el motivo, y el moderador lo resuelve corrigiendo el contenido, lo descarta con motivo o lo deriva al editor.

## Cómo funciona, paso a paso

1. La bandeja lista los reportes por estado (pendientes, resueltos, descartados) con curso, lección o juego y motivo.
2. Al abrir un reporte se ve el contenido exacto y quién lo reportó.
3. **Resolver** confirma la corrección; **Corregir** lleva al editor del curso o al diseñador del juego; **Descartar** cierra el reporte con motivo.
4. Toda decisión queda registrada y puede auditarse en el apartado **Auditoría**.

## Reglas de negocio

- Moderador y administrador atienden la bandeja; el docente ve solo los reportes de su contenido (ver `docente.md`).
- Resolver y descartar abren modal de confirmación; corregir navega al origen del contenido.
- Un reporte descartado no modifica el contenido reportado.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-audit/components/content-reports-table.tsx` | Bandeja de reportes |
| Web | `src/features/admin-audit/components/report-triage-modal.tsx` | Resolución, corrección o descarte |
| Web | `src/features/admin-audit/hooks/use-teacher-content-reports.ts` | Reportes según el rol |

## Uso por rol

### Moderador

- Bandeja principal de triage de reportes de estudiantes.

### Administrador

- Atiende los mismos reportes desde **Auditoría**.

### Docente

- Solo los reportes de su contenido (ver `docente.md`).

## Inventario funcional completo

- Listado por estado con curso/lección/juego, motivo y reportante.
- Apertura del contenido exacto reportado.
- Acciones: resolver, derivar a corregir (editor o diseñador) y descartar, con registro.

## Detalles técnicos

- Rutas: `/moderator/reports` (moderador) y la pestaña de reportes en `/admin/audit` (administrador).
- Vistas: `moderator-reports-view.tsx` y tabla `content-reports-table.tsx` compartida.
- La corrección deriva al editor (`course-builder-view`) o al diseñador de juegos según el origen.

## Diagramas

Triage de un reporte:

```mermaid
flowchart TD
    A[Estudiante reporta en la app] --> B[Bandeja de reportes]
    B --> C{Decisión}
    C -- Resolver --> D[Confirma la corrección aplicada]
    C -- Corregir --> E[Abre el editor del curso o el diseñador]
    E --> F[Corrige el contenido en el origen]
    F --> D
    C -- Descartar --> G[Cierra con motivo, sin cambios]
    D --> H[Queda registrado en Auditoría]
    G --> H
```

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: bandeja de reportes y triage de contenido. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |
