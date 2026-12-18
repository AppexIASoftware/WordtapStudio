---
title: Monetización: ingresos del docente
owner: TBD
sources:
  - src/features/admin-monetization/**
  - src/services/api/monetization.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Monetización: ingresos del docente

**Estado:** Vigente
**Para qué sirve:** Muestra al docente sus ingresos, el detalle de compras directas de sus cursos y el resumen por curso.

## Qué es, en simple

Es la versión del docente del apartado Monetización: sigue cuánto ganó con sus cursos de pago único y con el reparto de la plataforma, sin acceso a la configuración de planes ni a las liquidaciones de otros docentes.

## Cómo funciona, paso a paso

1. El resumen muestra los ingresos del periodo y el total acumulado.
2. El **Historial de Compras Directas** lista cada venta de sus cursos con fecha y monto.
3. El **Resumen por curso** compara ventas e ingresos de cada curso publicado.
4. Las liquidaciones las registra el administrador desde su panel; el docente solo las consulta.

## Reglas de negocio

- El docente solo ve sus propios ingresos y cursos; no accede a planes, pasarelas ni publicidad.
- El cálculo sigue el reparto configurado por el administrador en **Planes & Paywalls** (ver documento principal).
- El precio de cada curso de pago único lo define el docente al crearlo, respetando la tarifa mínima vigente.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-monetization/components/earnings-tab.tsx` | Resumen de ingresos reutilizado con capacidades |
| Web | `src/features/admin-monetization/components/course-purchases-table.tsx` | Compras directas de cursos |
| Web | `src/features/admin-monetization/components/teacher-published-courses-table.tsx` | Resumen por curso publicado |

## Uso por rol

### Docente

- Ve resumen de ingresos, historial de compras directas y rendimiento por curso.

### Administrador

- Registra las liquidaciones desde su panel; el docente no las edita.

## Inventario funcional completo

- Tarjetas de resumen del periodo y acumulado.
- Tabla de compras directas (fecha, curso, monto).
- Tabla de cursos publicados con ventas e ingresos por curso.
- Detalle financiero del docente (`teacher-finance-detail-view.tsx`).

## Detalles técnicos

- Ruta: `/teacher/monetization`. Vistas: `teacher-monetization-view.tsx` y `teacher-finance-detail-view.tsx`.
- Mismo servicio `src/services/api/monetization.ts`, filtrado por el docente autenticado.
- Sin acceso a endpoints `/admin/monetization/*` de configuración; la liquidación la registra el administrador.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: ingresos del docente, compras directas y resumen por curso. |
