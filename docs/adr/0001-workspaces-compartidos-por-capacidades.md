---
title: 0001 — Workspaces compartidos por capacidades
owner: TBD
sources:
  - src/features/courses/components/builder/**
  - src/features/vault/**
  - src/features/games/components/game-creation-workspace.tsx
verified: 4b890d3
status: current
---

# 0001. Workspaces compartidos por capacidades

- **Estado:** aceptado
- **Fecha:** 2026-12-18
- **Decisores:** equipo Wordtap (decisión de arquitectura del proyecto)
- **Afecta a:** Creador de Cursos, Content Vault y Minijuegos

## Contexto

Administrador, moderador y docente necesitan casi las mismas pantallas de catálogo y edición: el Content Vault, el Creador de Cursos y los Minijuegos existen en los tres roles. Si cada rol tuviera su propia interfaz, cualquier corrección debería repetirse tres veces y las pantallas divergirían con el tiempo (comportamientos distintos para la misma tarea). Además, la lógica de datos (paginación, filtros, llamadas a la API) quedaría atrapada en cada clon, sin posibilidad de reutilizarla en la app móvil.

Hechos actuales en el código: ya existe un único workspace de builder en `src/features/courses/components/builder/`, un único `game-creation-workspace.tsx` para los juegos y vistas del Vault por rol (`admin-vault-view.tsx`, `moderator-vault-view.tsx`, `teacher-vault-view.tsx`) sobre la misma base de componentes (`item-card.tsx`, `drawer.tsx`, `official-manager.tsx`).

## Decisión

Construiremos **un único componente núcleo parametrizable por espacio compartido** —un único catálogo del Vault, un único workspace del builder y un único catálogo de motores de juego— y diferenciaremos el comportamiento con **capacidades booleanas explícitas** (`canApprove`, `canPublishOfficial`, `canDelete`, `isReadOnly`). La vista de cada ruta (`views/*-view.tsx`) traduce el rol y los permisos de la sesión a esas capacidades; los componentes internos jamás comparan el nombre del rol (`user.role`). La lógica de datos vive en hooks reutilizables (por ejemplo `use-vault-catalog.ts` y los hooks del builder), desacoplados del JSX.

Esto es verificable en revisión de código: un componente compartido no debe contener comparaciones contra valores de rol; toda diferencia por rol aparece como prop de capacidad.

## Alternativas consideradas

| Opción | Por qué perdió |
|---|---|
| Una interfaz clonada por rol | Triplica código, pruebas y documentación; cada corrección debe repetirse tres veces y los clones divergen |
| Condicionales por nombre de rol dentro de los componentes | Acopla el workspace a la identidad del usuario, rompe la reutilización entre roles y bloquea portar la misma lógica a la app móvil |

## Consecuencias

- **Bueno:** una sola corrección arregla los tres roles; el comportamiento es idéntico salvo las capacidades declaradas; los hooks son reutilizables fuera de Studio.
- **Malo:** el workspace recibe más props y exige disciplina: toda diferencia nueva debe expresarse como capacidad nueva, no como excepción por rol. Las vistas crecen como orquestadores que mapean rol → capacidades.
- **Seguimientos:** mantener la documentación de estos espacios una sola vez (documento principal por sección), con variantes por rol solo donde el flujo realmente difiere; auditar componentes compartidos nuevos contra esta decisión en cada revisión.

## Verificación

- `src/features/courses/components/builder/` concentra el workspace del editor usado por administrador, moderador y docente.
- `src/features/games/components/game-creation-workspace.tsx` y el registro de motores (`engine-registry.ts`) son únicos para los tres roles.
- Las guardas de ruta (`src/features/auth/components/role-guard.tsx`) aplican el rol en el borde; los componentes internos reciben capacidades.
