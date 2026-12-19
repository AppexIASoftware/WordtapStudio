---
title: Métricas de calidad: portada del moderador
owner: TBD
sources:
  - src/features/dashboard/components/admin-dashboard.tsx
  - src/features/moderation/hooks/use-moderator-approvals.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Métricas de calidad: portada del moderador

**Estado:** Vigente
**Para qué sirve:** Resume el estado de la cola de revisión y de los reportes para que el moderador priorice su trabajo del día.

## Qué es, en simple

Es la portada del moderador (`/moderator`): indicadores de solicitudes pendientes, reportes abiertos y accesos directos a la cola de revisiones y a reportes.

## Cómo funciona, paso a paso

1. Al ingresar se muestran los conteos vivos de revisiones y reportes.
2. Desde las tarjetas se entra a la **Cola de Revisiones** o a **Reportes**.
3. Los contadores también aparecen como insignias en el menú lateral.

## Reglas de negocio

- Solo moderador y administrador acceden a esta pantalla.
- Los conteos se calculan en el servidor al cargar; no se guardan en el navegador.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/dashboard/components/admin-dashboard.tsx` | Dashboard de plataforma en modo solo lectura (`readOnly`) |
| Web | `src/features/moderation/hooks/use-moderator-approvals.ts` | Pendientes de revisión |

## Uso por rol

### Moderador

- Vista principal de trabajo del día con accesos a la cola y a reportes.

### Administrador

- Puede ingresar (la guarda de `/moderator` lo admite), aunque su entrada habitual es su propio dashboard.

### Docente

- Sin acceso.

## Inventario funcional completo

- Indicadores en vivo de revisiones pendientes y reportes abiertos.
- Insignias de conteo sincronizadas con el menú lateral.
- Accesos directos a los dos apartados de trabajo del moderador.

## Detalles técnicos

- Ruta: `/moderator`. Vista: `src/features/dashboard/components/admin-dashboard.tsx` en modo solo lectura (`readOnly`).
- Insignias del menú con conteos en vivo de revisiones y reportes abiertos.
- Sin escritura: solo lectura y accesos directos.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: indicadores y accesos del moderador. |
| 2026-12-19 | Actualizado: la portada `/moderator` reutiliza `AdminDashboard` en modo solo lectura. |
