---
title: Minijuegos: catálogo global y diseñador
owner: TBD
sources:
  - src/features/games/**
  - src/services/api/games.ts
verified: 4b890d3
status: current
---

# Minijuegos: catálogo global y diseñador

**Estado:** Vigente
**Para qué sirve:** Administra los juegos globales de la plataforma que los estudiantes practican desde la pestaña Juegos de la app.

## Qué es, en simple

Es el catálogo de desafíos de la app: cada juego usa un arquetipo (emparejar, ordenar letras, memoria, trivia, escucha), un conjunto de palabras, nivel CEFR, tiempo, vidas permitidas y recompensa en XP.

## Cómo funciona, paso a paso

1. El catálogo muestra los juegos con su estado, nivel y resultado (estrellas del estudiante se ven en la app).
2. Un juego nuevo se diseña eligiendo arquetipo, fuente de vocabulario (manual, del Vault o de un curso) y audiencia.
3. El **Sandbox** y la vista previa permiten probarlo antes de publicarlo.
4. Con **Ordenar en la app** se define la secuencia en que los juegos aparecen para el estudiante.
5. Los juegos archivados salen de la ruta sin borrar el historial de resultados.

## Reglas de negocio

- Las vidas y el tiempo de cada juego se configuran en Studio; en la app, cada error descuenta una vida del saldo del contexto y las estrellas dependen de los errores (ver manual de la app).
- Un juego Pro (`access_tier` de suscripción) queda bloqueado para cuentas sin suscripción; la app muestra el aviso de plan.
- El orden de la Ruta de Juegos respeta el orden definido aquí dentro de cada nivel.
- Estrellas de una partida: hasta 1 error = 3 estrellas; hasta 3 errores = 2; hasta 5 errores = 1.
- El saldo de vidas es por contexto (global, curso o aula) y lo confirma el servidor en cada partida; la renovación es diaria.
- Un juego bloqueado por progresión exige completar juegos del nivel anterior (el aviso indica cuántos); un juego Pro exige suscripción activa.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/games/components/gamification-global-panel.tsx` | Panel del catálogo global |
| Web | `src/features/games/components/game-creation-workspace.tsx` | Diseñador de juegos |
| Web | `src/features/games/components/game-sandbox-modal.tsx` | Prueba interactiva del juego |
| Web | `src/features/games/components/order-list.tsx` | Orden de los juegos en la app |
| Web | `src/features/games/components/archetypes.ts` | Definición de arquetipos |
| Web | `src/features/games/components/levels.ts` | Niveles CEFR de los juegos |

## Uso por rol

### Administrador

- Catálogo global completo: crear, diseñar, probar (sandbox), ordenar, archivar y eliminar juegos.

### Moderador

- Solo con permiso de niveles (ver `moderador.md`).

### Docente

- No administra el catálogo global; crea juegos propios (ver `docente.md`).

## Inventario funcional completo

- Panel global con filtros por estado, categoría y nivel; tarjeta con arquetipo, reglas y resultado.
- Diseñador completo (`game-creation-workspace.tsx`): arquetipo, fuente de vocabulario, audiencia, vidas, tiempo y XP.
- Sandbox interactivo, vista previa y teléfono de prueba (`phone-frame.tsx`, `playtest-drawer.tsx`).
- Orden en la app (`order-list.tsx`), archivado y eliminación con confirmación.
- Registro de arquetipos y niveles (`archetypes.ts`, `engine-registry.ts`, `levels.ts`).

## Detalles técnicos

- Ruta: `/admin/games`. Vista: `src/features/games/views/admin-gamification-view.tsx`.
- Servicio `src/services/api/games.ts`: `GET/POST /admin/games`, `PUT/DELETE /admin/games/{id}` y `GET /teacher/games/global` para el consumo de la app.
- Cada juego registra `base_archetype`, `level`, `time_limit_seconds`, `allowed_mistakes`, `reward_xp`, `access_tier` y `sort_order`.
- Sandbox y prueba móvil: `game-sandbox-modal.tsx` y `playtest-drawer.tsx`.

## Diagramas

Partida y vidas (regla que ve el estudiante en la app):

```mermaid
flowchart TD
    A[Abrir un juego] --> B{¿Saldo de vidas del contexto > 0?}
    B -- No --> C[Derrota por límite diario: muestra cuándo se renuevan]
    B -- Sí --> D[Jugar]
    D --> E{¿Error?}
    E -- Sí --> F[Descuenta 1 vida del saldo]
    F --> G{¿Quedan vidas?}
    G -- No --> H[Derrota de la partida]
    G -- Sí --> D
    E -- No --> I{¿Completado?}
    I -- No --> D
    I -- Sí --> J[Victoria: estrellas según errores + XP]
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/games/views/admin-gamification-view.tsx` — vista principal de la sección.
- `features/games/views/gamification-view.tsx` — vista principal de la sección.

### Componentes

- `features/games/components/archetypes.ts` — tipos del dominio.
- `features/games/components/confirm-remove-modal.tsx` — modal de gestión/confirmación.
- `features/games/components/creation/audience-picker.tsx` — selector.
- `features/games/components/creation/vault-picker.tsx` — selector.
- `features/games/components/creation/vocab-source.tsx` — componente: vocab source.
- `features/games/components/delete-game-modal.tsx` — modal de gestión/confirmación.
- `features/games/components/game-creation-workspace.tsx` — componente: game creation workspace.
- `features/games/components/game-preview-card.tsx` — vista principal de la sección.
- `features/games/components/game-sandbox-modal.tsx` — modal de gestión/confirmación.
- `features/games/components/gamification-custom-card.tsx` — tarjeta.
- `features/games/components/gamification-global-panel.tsx` — panel.
- `features/games/components/gamification-header.tsx` — encabezado.
- `features/games/components/levels.ts` — utilidad, tipos o datos de apoyo.
- `features/games/components/order-list.tsx` — componente: order list.
- `features/games/components/phone-frame.tsx` — componente: phone frame.
- `features/games/components/playtest-drawer.tsx` — panel lateral.
- `features/games/components/sandbox-modes/engine-registry.ts` — utilidad, tipos o datos de apoyo.
- `features/games/components/sandbox-modes/index.ts` — utilidad, tipos o datos de apoyo.
- `features/games/components/sandbox-modes/sandbox-crossword.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-fillin.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-hangman.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-listening.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-match.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-memory.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-phrasal.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-scramble.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-sentence.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-speed.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-trivia.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-types.ts` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/sandbox-modes/sandbox-wordsearch.tsx` — motor de prueba (sandbox) del arquetipo.
- `features/games/components/skeleton.tsx` — esqueleto de carga.

### Hooks

- `features/games/hooks/use-game-form.ts` — hook de datos y acciones (game form).
- `features/games/hooks/use-teacher-games.ts` — hook de datos y acciones (teacher games).

### Tipos

- `features/games/types/index.ts` — utilidad, tipos o datos de apoyo.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: catálogo global, diseñador, sandbox y orden en la app. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |
