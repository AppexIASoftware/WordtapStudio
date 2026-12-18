---
title: Alumnos: directorio con permiso (moderador)
owner: TBD
sources:
  - src/features/admin-students/**
  - src/hooks/use-my-permissions.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Alumnos: directorio con permiso (moderador)

**Estado:** Vigente
**Para qué sirve:** Permite al moderador con permiso consultar el directorio de estudiantes y aplicar refuerzos sin la vista administrativa completa.

## Qué es, en simple

Es el directorio de alumnos del administrador, visible para el moderador solo con el permiso de ver directorio de estudiantes.

## Cómo funciona, paso a paso

1. Sin el permiso, el apartado no aparece en el menú del moderador.
2. Con el permiso, consulta la ficha del estudiante y su diagnóstico SM-2.
3. Puede programar repasos de refuerzo igual que el administrador.

## Reglas de negocio

- El permiso se otorga desde **Roles & Permisos** (ver `roles-permisos`).
- El procedimiento completo está en el documento principal: [Alumnos](alumnos.md).

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-students/views/students-access-gate.tsx` | Control de acceso por permiso |
| Web | `src/hooks/use-my-permissions.ts` | Permiso de ver directorio de estudiantes |

## Uso por rol

### Moderador con permiso

- Consulta directorio, ficha y diagnóstico; envía refuerzos.

### Moderador sin permiso

- El apartado no aparece en el menú.

## Inventario funcional completo

- Mismo directorio y ficha que el administrador, limitados por capacidades.
- Puerta de acceso mientras se resuelve el permiso (`students-access-gate.tsx`).

## Detalles técnicos

- Ruta: `/moderator/students`, visible solo con el permiso de ver directorio.
- Control de acceso en `src/features/admin-students/views/students-access-gate.tsx`.
- Reutiliza el directorio y la ficha del administrador.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: variante del moderador con permiso de directorio. |
