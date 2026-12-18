---
title: Editor de curso: construcción curricular
owner: TBD
sources:
  - src/features/courses/components/builder/**
  - src/features/courses/hooks/use-builder-*.ts
  - src/services/api/lessons.ts
  - src/services/api/lesson-games.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Editor de curso: construcción curricular

**Estado:** Vigente
**Para qué sirve:** Construye el contenido de un curso —lecciones, tarjetas, juegos y ruta del estudiante— y permite probarlo antes de enviarlo a revisión.

## Qué es, en simple

Es la pantalla de trabajo del curso: a la izquierda la estructura curricular y a la derecha la edición de la lección seleccionada, con vista previa móvil y simulador de la ruta que verá el estudiante.

## Cómo funciona, paso a paso

1. Se crea la primera lección desde la estructura vacía o se selecciona una existente.
2. En cada lección se agregan tarjetas manualmente, se importan desde Content Vault o se crean por lote; cada tarjeta admite audio y nota pedagógica.
3. Los minijuegos se diseñan sobre el vocabulario de las tarjetas de la lección y quedan visibles en la pestaña de juegos.
4. La **Ruta del estudiante** muestra el recorrido completo y el **Simulador móvil** reproduce la experiencia en un teléfono.
5. Si el revisor pidió correcciones, el curso vuelve al editor con las observaciones; corregido, se reenvía a revisión.

## Reglas de negocio

- El editor se abre por curso; los cambios se guardan en el servidor, no solo en el navegador.
- Un curso sin lecciones o sin tarjetas completas no puede enviarse a revisión.
- La vista previa usa el vocabulario real del curso: si una tarjeta está incompleta, el juego asociado lo refleja.
- El borrador editable vuelve a estar disponible tras un dictamen de cambios; tras la aprobación, el curso publicado se edita desde el catálogo con los permisos del rol.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/courses/hooks/use-builder-loader.ts` | Carga del curso y su estructura |
| Web | `src/features/courses/hooks/use-card-editor.ts` | Edición de tarjetas de la lección |
| Web | `src/features/courses/hooks/use-builder-simulation.ts` | Simulación de la ruta del estudiante |
| Web | `src/features/courses/hooks/use-builder-reviews.ts` | Dictámenes y reenvío a revisión |
| Web | `src/features/courses/hooks/use-builder-modals.ts` | Modales del editor |

## Uso por rol

### Docente

- Autor del curso: crea lecciones, importa y edita tarjetas, diseña juegos y reenvía tras dictamen.

### Administrador y moderador

- Abren el mismo editor en modo auditoría/edición para supervisar o corregir; el workspace recibe capacidades y no compara roles por nombre dentro de los componentes.

## Inventario funcional completo

- Panel de estructura curricular: secciones, lecciones, alta/edición/eliminación de lecciones.
- Lienzo de tarjetas (`card-editor-canvas.tsx`, `card-strip.tsx`, pestaña de tarjetas) con editor por tarjeta y alta por lote.
- Juegos de la lección: crear, editar, eliminar y ordenar (servicio `lesson-games.ts`).
- Ruta del estudiante y simulador móvil (`course-journey-tab.tsx`, `use-builder-simulation.ts`).
- Dictámenes y reenvío (`use-builder-reviews.ts`), modales del editor y confirmaciones por acción (`use-step-action-confirms.ts`).

## Detalles técnicos

- Vista: `src/features/courses/views/course-builder-view.tsx`; workspace parametrizado por capacidades en `src/features/courses/components/builder/`.
- Servicio de lecciones `src/services/api/lessons.ts`: `GET/POST /courses/{courseId}/lessons`, `GET/PUT /lessons/{lessonId}` y CRUD de ítems en `/lessons/{lessonId}/items`.
- Juegos de lección: `src/services/api/lesson-games.ts` (`/lessons/{lessonId}/games`, crear, editar y eliminar).
- Simulación y ruta del estudiante: `use-builder-simulation.ts`; borradores de modales en `use-builder-modals.ts`.

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Componentes

- `features/courses/components/builder/card-editor-canvas.tsx` — tarjeta.
- `features/courses/components/builder/card-strip.tsx` — tarjeta.
- `features/courses/components/builder/cards-tab.tsx` — tarjeta.
- `features/courses/components/builder/course-selector-dropdown.tsx` — selector.
- `features/courses/components/builder/course-structure-panel.tsx` — panel.
- `features/courses/components/builder/export-json-modal.tsx` — modal de gestión/confirmación.
- `features/courses/components/builder/game-challenge-rules.tsx` — componente: game challenge rules.
- `features/courses/components/builder/game-designer.tsx` — componente: game designer.
- `features/courses/components/builder/header.tsx` — encabezado.
- `features/courses/components/builder/journey/course-journey-tab.tsx` — pestaña.
- `features/courses/components/builder/journey/journey-generator.ts` — utilidad, tipos o datos de apoyo.
- `features/courses/components/builder/journey/journey-node-inspector.tsx` — inspector.
- `features/courses/components/builder/journey/journey-path.tsx` — componente: journey path.
- `features/courses/components/builder/journey/journey-types.ts` — tipos del dominio.
- `features/courses/components/builder/lesson-game-picker.tsx` — selector.
- `features/courses/components/builder/lesson-games-list.tsx` — componente: lesson games list.
- `features/courses/components/builder/lesson-games-tab.tsx` — pestaña.
- `features/courses/components/builder/manual-card-modal.tsx` — modal de gestión/confirmación.
- `features/courses/components/builder/pricing-modal.tsx` — modal de gestión/confirmación.
- `features/courses/components/builder/simulator-tab.tsx` — pestaña.
- `features/courses/components/builder/simulator/bottom-tab-bar.tsx` — pestaña.
- `features/courses/components/builder/simulator/game-screen.tsx` — componente: game screen.
- `features/courses/components/builder/simulator/home-screen.tsx` — componente: home screen.
- `features/courses/components/builder/simulator/lesson-screen.tsx` — componente: lesson screen.
- `features/courses/components/builder/submit-review-modal.tsx` — modal de gestión/confirmación.
- `features/courses/components/builder/workspace.tsx` — componente: workspace.

### Hooks

- `features/courses/hooks/use-builder-loader.ts` — hook de datos y acciones (builder loader).
- `features/courses/hooks/use-builder-modals.ts` — modal de gestión/confirmación.
- `features/courses/hooks/use-builder-reviews.ts` — vista principal de la sección.
- `features/courses/hooks/use-builder-simulation.ts` — hook de datos y acciones (builder simulation).
- `features/courses/hooks/use-card-editor.ts` — hook de datos y acciones (card editor).
- `features/courses/hooks/use-course-builder.ts` — hook de datos y acciones (course builder).
- `features/courses/hooks/use-course-lesson-games.ts` — hook de datos y acciones (course lesson games).
- `features/courses/hooks/use-lesson-games.ts` — hook de datos y acciones (lesson games).

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: estructura curricular, tarjetas, juegos de lección, ruta y simulador. |
