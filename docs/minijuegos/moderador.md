---
title: Minijuegos: ajuste de niveles (moderador)
owner: TBD
sources:
  - src/features/games/**
  - src/hooks/use-my-permissions.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Minijuegos: ajuste de niveles (moderador)

**Estado:** Vigente
**Para qué sirve:** Permite al moderador con permiso ajustar niveles y reglas de los juegos globales sin administrar el catálogo completo.

## Qué es, en simple

Es el apartado Minijuegos del administrador, visible para el moderador solo cuando tiene el permiso de ajuste de niveles (`GAMES_TUNE_LEVELS`).

## Cómo funciona, paso a paso

1. Sin el permiso, el apartado no aparece en el menú del moderador.
2. Con el permiso, el moderador abre el mismo catálogo global y revisa sus juegos.
3. Puede ajustar la configuración de niveles y reglas de desafío que ya existen.

## Reglas de negocio

- El permiso se otorga desde **Roles & Permisos** (ver `roles-permisos`).
- El procedimiento completo del catálogo es el principal: [Minijuegos](minijuegos.md).
- Las reglas de vidas, estrellas y desbloqueo que ve el estudiante son las mismas que en la app (ver manual de la app).

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/games/components/gamification-global-panel.tsx` | Catálogo reutilizado con capacidades |
| Web | `src/hooks/use-my-permissions.ts` | Permiso `GAMES_TUNE_LEVELS` que habilita el apartado |

## Uso por rol

### Moderador con permiso

- Ve el catálogo global y ajusta niveles/reglas de juegos existentes (`GAMES_TUNE_LEVELS`).

### Moderador sin permiso y docente

- El apartado no aparece en el menú.

## Inventario funcional completo

- Mismo panel global del administrador, limitado por capacidades.
- Ajuste de niveles de juegos ya creados; sin alta de juegos nuevos desde esta entrada.

## Detalles técnicos

- Ruta: `/moderator/games`, visible solo con el permiso `GAMES_TUNE_LEVELS` (`src/hooks/use-my-permissions.ts`).
- Reutiliza `gamification-global-panel.tsx` con capacidades de solo ajuste.
- El menú del moderador muestra esqueletos mientras se resuelve el permiso.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: variante del moderador con permiso de niveles. |
