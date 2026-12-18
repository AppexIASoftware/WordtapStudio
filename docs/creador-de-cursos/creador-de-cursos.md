---
title: Creador de cursos: catálogo y ciclo de vida
owner: TBD
sources:
  - src/features/courses/**
  - src/services/api/courses.ts
  - src/services/api/lessons.ts
verified: 4b890d3
status: current
---

# Creador de cursos: catálogo y ciclo de vida

**Estado:** Vigente
**Para qué sirve:** Permite crear y ordenar cursos, lecciones, tarjetas y juegos, y enviarlos a revisión para su publicación en la app.

## Qué es, en simple

Es el taller de cursos de la plataforma. Administrador, moderador y docente comparten el mismo espacio de trabajo parametrizado por capacidades: el docente crea y envía a revisión; el moderador y el administrador además supervisan y publican.

## Cómo funciona, paso a paso

1. En el catálogo (`Todos`, `Publicados`, `Borradores`, `En revisión` o `Archivados`) se crea un curso con título, categoría, nivel, idioma, modalidad de acceso y, si es de pago único, su tarifa.
2. Al abrirlo, el editor muestra la estructura curricular: secciones y lecciones con sus tarjetas de estudio.
3. Cada lección se compone de tarjetas (término, pronunciación, traducción y ejemplo) que pueden crearse, importarse desde Content Vault o editarse en lote.
4. Los minijuegos de la lección se diseñan en el lienzo del editor y se vinculan al vocabulario de sus tarjetas.
5. Con el curso completo se pulsa **Enviar a revisión**; tras la aprobación pasa a **Publicados** y aparece en la app (salvo los cursos de docente de pago único, que requieren compra).

## Reglas de negocio

- El docente solo gestiona sus cursos; el catálogo público completo es de administrador y moderador. El acceso del docente a cursos ajenos se limita a lo que el sistema le asigna.
- Un curso de pago único de docente exige tarifa mínima vigente; sin precio válido no puede enviarse a revisión.
- El orden de cursos y lecciones en Studio (`sort_order`) es el mismo orden en que la app los muestra dentro de cada grupo de prioridad (ver manual de la app).
- Enviar a revisión, publicar, archivar y eliminar son acciones de estado: se confirman en modal de validación y quedan registradas en el servidor.
- Estados del curso: `draft` (borrador editable), `in_review` (en revisión, no editable para el docente hasta el dictamen), `published` (visible en la app según su modalidad) y `archived` (fuera del catálogo).
- Estados de la revisión asociada: `pending`/`in_review` (en cola), `approved` (publicable), `changes_requested` (vuelve como borrador con observaciones), `rejected` (rechazado con motivo) y revisión suspendida temporalmente.
- El orden de publicación (`sort_order`) de cursos y lecciones es el que la app muestra; en el catálogo de la app, además, los cursos se priorizan por progreso del estudiante (completados, en curso, por comenzar).

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/courses/hooks/use-admin-catalog.ts` | Catálogo y filtros por estado |
| Web | `src/features/courses/components/new-course-modal.tsx` | Alta de curso con tarifa de pago único |
| Web | `src/features/courses/components/pricing-tier-fields.tsx` | Campos de tarifa compartidos |
| Web | `src/features/courses/components/edit-course-modal.tsx` | Edición de datos del curso |
| Web | `src/features/courses/components/sort-order-field.tsx` | Orden visible en la app |
| Web | `src/features/courses/components/builder/` | Workspace del editor (ver `editor.md`) |

## Uso por rol

### Administrador

- Catálogo completo de plataforma y de docentes (`admin-courses-catalog-view.tsx`): todos los estados, orden global de publicación y edición de cualquier curso.

### Moderador

- Supervisa el mismo catálogo desde su apartado (ver `supervision-de-cursos`).

### Docente

- Catálogo propio (`teacher-courses-catalog-view.tsx`): solo sus cursos, con filtros por estado y alta con tarifa de pago único cuando aplica.

## Inventario funcional completo

- Pestañas de catálogo por estado (publicados, borradores, en revisión, archivados) y por origen (plataforma/docentes).
- Alta y edición de curso: título, categoría, nivel CEFR, idioma, modalidad de pago y orden (`sort_order`).
- Orden de publicación visible en la app (`catalog-order.ts`) y estructura curricular (`course-structure-panel.tsx`).
- Acciones de estado con confirmación: enviar a revisión, retirar de revisión, archivar y eliminar.

## Detalles técnicos

- Rutas: `/admin/courses` y `/teacher/courses`. Vistas: `admin-courses-catalog-view.tsx` y `teacher-courses-catalog-view.tsx` en `src/features/courses/views/`.
- Servicio `src/services/api/courses.ts`: `GET/POST /courses`, `GET/PUT /teacher/courses/{id}`, `POST /courses/{id}/submit-review` y `POST /courses/{id}/withdraw-review`.
- Estados del curso: `draft`, `in_review`, `published`, `archived`; la pestaña de orden solo opera sobre publicados.
- La tarifa de pago único se captura con `pricing-tier-fields.tsx` y se valida en cliente y servidor.

## Diagramas

Flujo de creación hasta publicación:

```mermaid
flowchart TD
    A[Crear curso: título, categoría, nivel, modalidad] --> B{¿Pago único de docente?}
    B -- Sí --> C[Definir tarifa en soles, mínimo vigente]
    B -- No --> D[Abrir el editor]
    C --> D
    D --> E[Lecciones y tarjetas]
    E --> F[Juegos de cada lección]
    F --> G[Probar en simulador móvil y ruta del estudiante]
    G --> H{¿Listo para revisión?}
    H -- No --> E
    H -- Sí --> I[Enviar a revisión]
    I --> J{Dictamen}
    J -- Cambios pedidos --> E
    J -- Rechazado --> K[Corregir o archivar]
    J -- Aprobado --> L[Publicado en la app]
```

Estados del curso (`status`):

```mermaid
stateDiagram-v2
    [*] --> Borrador: alta del curso
    Borrador --> En revisión: enviar a revisión
    En revisión --> Publicado: aprobación del revisor
    En revisión --> Borrador: cambios pedidos (vuelve editable)
    Publicado --> Archivado: retirar del catálogo
    Borrador --> Archivado: descartar
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/courses/views/admin-courses-catalog-view.tsx` — vista principal de la sección.
- `features/courses/views/course-builder-view.tsx` — vista principal de la sección.
- `features/courses/views/teacher-courses-catalog-view.tsx` — vista principal de la sección.

### Componentes

- `features/courses/components/add-lesson-modal.tsx` — modal de gestión/confirmación.
- `features/courses/components/catalog/catalog-header.tsx` — encabezado.
- `features/courses/components/catalog/catalog-tabs.tsx` — pestaña.
- `features/courses/components/catalog/course-card.tsx` — tarjeta.
- `features/courses/components/catalog/courses-table.tsx` — tabla de datos.
- `features/courses/components/catalog/order-list.tsx` — componente: order list.
- `features/courses/components/edit-course-modal.tsx` — modal de gestión/confirmación.
- `features/courses/components/edit-lesson-modal.tsx` — modal de gestión/confirmación.
- `features/courses/components/new-course-modal.tsx` — modal de gestión/confirmación.
- `features/courses/components/pricing-tier-fields.tsx` — componente: pricing tier fields.
- `features/courses/components/skeleton.tsx` — esqueleto de carga.
- `features/courses/components/sort-order-field.tsx` — componente: sort order field.

### Hooks

- `features/courses/hooks/use-admin-catalog.ts` — hook de datos y acciones (admin catalog).
- `features/courses/hooks/use-course-crud.ts` — hook de datos y acciones (course crud).
- `features/courses/hooks/use-lesson-draft-value.ts` — hook de datos y acciones (lesson draft value).
- `features/courses/hooks/use-step-action-confirms.ts` — hook de datos y acciones (step action confirms).
- `features/courses/hooks/use-teacher-catalog.ts` — hook de datos y acciones (teacher catalog).

### Utilidades

- `features/courses/utils/catalog-order.ts` — utilidad, tipos o datos de apoyo.
- `features/courses/utils/course-mapper.ts` — utilidad, tipos o datos de apoyo.

### Datos

- `features/courses/data/mock-courses.ts` — utilidad, tipos o datos de apoyo.

### Tipos

- `features/courses/types/index.ts` — utilidad, tipos o datos de apoyo.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: catálogo, alta de cursos, tarifas y envío a revisión. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |
