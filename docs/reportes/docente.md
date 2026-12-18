---
title: Reportes: contenido propio (docente)
owner: TBD
sources:
  - src/features/moderation/views/teacher-reports-view.tsx
  - src/features/admin-audit/hooks/use-teacher-content-reports.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Reportes: contenido propio (docente)

**Estado:** Vigente
**Para qué sirve:** Muestra al docente los reportes de estudiantes sobre su propio contenido para corregirlos en el editor.

## Qué es, en simple

Es la misma mesa de reportes del moderador, limitada al contenido del docente: ve qué lección, tarjeta o juego fue reportado y con qué motivo.

## Cómo funciona, paso a paso

1. La bandeja lista solo reportes de cursos y juegos del docente.
2. Al abrir un reporte se identifica el elemento exacto.
3. Con **Corregir** vuelve al editor del curso o al diseñador del juego para arreglarlo.
4. Tras corregir y reenviar el curso a revisión, el reporte queda atendido.

## Reglas de negocio

- El docente no ve reportes de cursos ajenos ni resuelve reportes de la plataforma.
- El procedimiento general de triage está en el documento principal: [Reportes](reportes.md).

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-audit/hooks/use-teacher-content-reports.ts` | Reportes filtrados por docente |
| Web | `src/features/admin-audit/components/content-reports-table.tsx` | Bandeja reutilizada por rol |

## Uso por rol

### Docente

- Ve únicamente reportes sobre sus cursos y juegos y los corrige en el editor.

### Moderador y administrador

- Atienden la bandeja completa (ver documento principal).

## Inventario funcional completo

- Bandeja filtrada por docente con el mismo modal de triage.
- Enlace directo a la corrección en el editor del curso o diseñador de juegos.

## Detalles técnicos

- Ruta: `/teacher/reports`. Vista: `src/features/moderation/views/teacher-reports-view.tsx`.
- Datos filtrados por docente con `use-teacher-content-reports.ts`.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: reportes del docente sobre su contenido. |
