---
title: Minijuegos: juegos personalizados (docente)
owner: TBD
sources:
  - src/features/games/**
  - src/services/api/games.ts
  - src/services/api/lesson-games.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Minijuegos: juegos personalizados (docente)

**Estado:** Vigente
**Para qué sirve:** Permite al docente crear juegos personalizados desde su vocabulario, probarlos y asignarlos a sus cursos y aulas.

## Qué es, en simple

Es el espacio de juegos propios del docente: diseña actividades con sus palabras, las prueba en el simulador móvil y las vincula a una lección o las ofrece como desafíos de su aula.

## Cómo funciona, paso a paso

1. Se crea el juego eligiendo arquetipo y fuente de vocabulario (términos propios, del Vault o de un curso).
2. El diseñador contextual ajusta vocabulario, objetivo, tiempo, vidas y recompensa.
3. La vista previa y el simulador móvil muestran cómo lo jugará el estudiante.
4. El juego se vincula a la lección desde el editor del curso o se asigna como desafío del aula (ver `aulas-cohortes`).

## Reglas de negocio

- Los juegos del docente son privados por defecto: solo sus estudiantes con acceso al curso o al aula los ven.
- Las vidas configuradas aquí son las que la app descuenta por error en el contexto del aula o del curso.
- Archivar un juego propio lo retira de cursos y aulas sin borrar los resultados ya registrados.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/games/components/game-creation-workspace.tsx` | Diseñador de juegos del docente |
| Web | `src/features/games/components/gamification-custom-card.tsx` | Tarjeta de juego personalizado |
| Web | `src/features/games/components/game-preview-card.tsx` | Vista previa del juego |
| Web | `src/features/games/components/playtest-drawer.tsx` | Prueba en simulador móvil |

## Uso por rol

### Docente

- Crea juegos personalizados, los prueba y los vincula a lecciones o los asigna como desafíos de aula.

### Administrador y moderador

- Pueden inspeccionar los juegos del docente desde el curso o el aula en supervisión.

## Inventario funcional completo

- Biblioteca de juegos propios con estado (activo/archivado) y buscador.
- Diseñador contextual (`game-creation-workspace.tsx`): arquetipo, vocabulario extraído de tarjetas, objetivo automático y ajustes de desafío.
- Selector de audiencia y fuente de vocabulario (`audience-picker.tsx`).
- Vista previa en teléfono y prueba inmediata (`game-preview-card.tsx`, `playtest-drawer.tsx`).
- Eliminación con confirmación y retiro de curso/aula.

## Detalles técnicos

- Ruta: `/teacher/gamification`. Vista: `src/features/games/views/gamification-view.tsx`.
- Servicio `src/services/api/games.ts`: CRUD en `/teacher/games` y detalle en `/teacher/games/{id}`.
- El diseñador vincula el juego a la lección vía `src/services/api/lesson-games.ts`.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: juegos personalizados del docente y su asignación a cursos y aulas. |
