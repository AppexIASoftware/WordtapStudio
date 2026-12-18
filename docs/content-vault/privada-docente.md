---
title: Content Vault: biblioteca privada del docente
owner: TBD
sources:
  - src/features/vault/**
  - src/services/api/vault.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Content Vault: biblioteca privada del docente

**Estado:** Vigente
**Para qué sirve:** Permite al docente guardar sus propios términos y notas, visibles solo para él, e importarlos a sus cursos y juegos.

## Qué es, en simple

Es el mismo Vault del administrador, pero en modo privado: el docente ve el catálogo oficial para reutilizar términos y su propia biblioteca para crear contenido a su medida.

## Cómo funciona, paso a paso

1. En la pestaña privada se crean términos propios con palabra, traducción, pronunciación y ejemplo.
2. Cada término propio puede llevar nota pedagógica para sus estudiantes.
3. Desde el editor de una lección se importan términos oficiales o privados al curso.
4. Los términos privados nunca aparecen en el catálogo oficial ni en los cursos de otros docentes.

## Reglas de negocio

- Un término privado pertenece a un solo docente; nadie más lo ve ni lo importa.
- Publicar un término privado al catálogo oficial requiere acción del administrador o moderador, no del docente.
- Al importar, el término se copia al curso: editar el original después no altera los cursos ya creados.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/vault/views/` | Vistas del Vault por rol (misma base parametrizada) |
| Web | `src/features/vault/components/drawer.tsx` | Cajón de selección de términos para importar |
| Web | `src/features/vault/components/pedagogical-note-card.tsx` | Nota pedagógica del término |
| Web | `src/features/vault/hooks/use-vault-mutations.ts` | Creación y edición de términos propios |

## Uso por rol

### Docente

- Crea y edita sus términos privados e importa oficiales y propios a sus lecciones.

### Administrador y moderador

- No ven la biblioteca privada en el Vault; solo auditando un curso ya importado.

## Inventario funcional completo

- Pestaña privada con los mismos filtros del catálogo oficial.
- Alta de término propio con nota pedagógica personal.
- Importación a lecciones desde el cajón de selección del editor.

## Detalles técnicos

- Ruta: `/teacher/vault`. Vista: `src/features/vault/views/teacher-vault-view.tsx`.
- Misma base parametrizada del Vault filtrada por docente (`created_by = teacher_id` en el backend).
- Hooks compartidos de mutación en `src/features/vault/hooks/use-vault-mutations.ts`.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: biblioteca privada del docente e importación a cursos. |
