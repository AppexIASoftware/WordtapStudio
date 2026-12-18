---
title: Notificaciones: anuncios del moderador
owner: TBD
sources:
  - src/features/notifications/**
  - src/hooks/use-my-permissions.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Notificaciones: anuncios del moderador

**Estado:** Vigente
**Para qué sirve:** Permite al moderador con permiso enviar anuncios globales o difundir avisos a aulas desde Studio.

## Qué es, en simple

Es el mismo editor de anuncios del administrador, visible para el moderador solo con permiso de anuncios globales o de difusión a aulas.

## Cómo funciona, paso a paso

1. Sin permiso, el apartado no aparece en el menú del moderador.
2. Con permiso, redacta y previsualiza el anuncio igual que el administrador.
3. El envío queda en el mismo historial global de anuncios.

## Reglas de negocio

- El permiso se otorga desde **Roles & Permisos** (ver `roles-permisos`).
- El procedimiento completo está en el documento principal: [Notificaciones](notificaciones.md).

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/notifications/views/notifications-access-gate.tsx` | Control de acceso por permiso |
| Web | `src/hooks/use-my-permissions.ts` | Permisos de anuncios global y por aula |

## Uso por rol

### Moderador con permiso

- Envía anuncios si tiene permiso global o de difusión a aulas.

### Moderador sin permiso

- El apartado no aparece en el menú.

## Inventario funcional completo

- Mismo editor, vista previa e historial que el administrador, limitado por capacidades.
- Puerta de acceso dedicada (`notifications-access-gate.tsx`) mientras se resuelven los permisos.

## Detalles técnicos

- Ruta: `/moderator/notifications`, visible con permiso de anuncio global o de difusión a aulas.
- Control de acceso en `src/features/notifications/views/notifications-access-gate.tsx`.
- Reutiliza el editor y el historial del administrador.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: variante del moderador con permiso de anuncios. |
