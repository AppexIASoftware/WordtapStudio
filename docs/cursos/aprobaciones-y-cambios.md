---
title: Cursos: cambios pendientes y bandeja de aprobaciones
owner: TBD
sources:
  - src/features/courses/**
  - src/features/moderation/**
verified: 4b890d3
status: current
---

# Cursos: cambios pendientes y bandeja de aprobaciones

**Estado:** Vigente
**Para qué sirve:** Muestra en el builder cuándo un curso publicado tiene cambios sin publicar, y en la bandeja de aprobaciones qué cambió exactamente en cada solicitud, para que el revisor apruebe con evidencia.

## Qué es, en simple

Cuando el docente edita un curso publicado, el editor trabaja sobre una copia borrador (lo publicado sigue visible para los alumnos). La interfaz lo marca al instante —sin recargar— y ofrece enviar esos cambios a revisión. Del lado del revisor, cada solicitud muestra una fila por cambio con su acción, su lección de origen y el antes/después cuando aplica.

## Cómo funciona, paso a paso

### Lado docente (builder)

1. Al guardar una tarjeta, lección, juego vinculado o dato de un curso publicado, el curso queda marcado con cambios pendientes en la sesión.
2. El encabezado muestra el botón ámbar «Enviar cambios a revisión» en lugar del sello «Aprobado», y el catálogo muestra el distintivo «Cambios pendientes».
3. Al confirmar el envío, el modal aclara que lo publicado sigue activo hasta que el administrador apruebe.
4. Si retira la revisión, el builder recarga el curso desde el servidor: la copia descartada desaparece y no quedan lecciones fantasma editables.

### Lado revisor (bandeja de aprobaciones)

1. La nota del docente («Resumen o notas para el equipo revisor») se ve en el subtítulo de la solicitud, junto a su nombre y correo. No forma parte del hilo de feedback.
2. El inspector de cambios lista una fila por modificación: tarjeta agregada/eliminada/modificada/reordenada, lección nueva/eliminada, o dato del curso (precio, título, nivel) con antes → después.
3. Cada fila lleva insignia por tipo, la lección de origen en texto atenuado y el contenido legible (`en (es)`), nunca el JSON crudo del editor.
4. El contador «Aprobaciones» del menú lateral es dinámico: refleja las solicitudes pendientes reales y se actualiza al decidir, sin recargar.

## Reglas de negocio

- Un curso publicado sin cambios pendientes muestra «Aprobado» y ningún botón de envío.
- Con cambios pendientes, el botón de envío está siempre visible; la solicitud pasa a «Cambios en Revisión» al enviar y bloquea nuevas ediciones hasta la decisión.
- Las solicitudes antiguas guardadas con JSON crudo de tarjeta se limpian al mostrarse: el revisor nunca ve el objeto completo.
- Una solicitud sin cambios detectados lo dice explícitamente en el inspector, en vez de mostrarse vacía.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `WordtapStudio/src/features/courses/components/builder/header.tsx` | Botón «Enviar cambios a revisión» y estados del encabezado |
| Web | `WordtapStudio/src/features/courses/hooks/use-card-editor.ts` y `use-course-crud.ts` | Marcan cambios pendientes al guardar contenido de un curso publicado |
| Web | `WordtapStudio/src/features/courses/hooks/use-builder-reviews.ts` | Envío/retiro de revisión; al retirar recarga el contenido autoritativo |
| Web | `WordtapStudio/src/features/moderation/components/approval-audit-drawer.tsx` | Inspector de diff con insignias por tipo, lección y detalle |
| Web | `WordtapStudio/src/features/moderation/utils/diff-inspector.ts` | Clasifica cada cambio y limpia JSON legado a etiquetas legibles |
| Web | `WordtapStudio/src/components/layout/sidebar/admin-nav.tsx` | Contador dinámico de aprobaciones pendientes |

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-11 | Creado: documenta la detección de cambios pendientes en el builder, el inspector de diff específico de la bandeja y el contador dinámico, verificados en la interfaz. |
