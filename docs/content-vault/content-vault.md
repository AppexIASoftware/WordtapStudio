---
title: Content Vault: catálogo oficial de términos
owner: TBD
sources:
  - src/features/vault/**
  - src/services/api/vault.ts
verified: 4b890d3
status: current
---

# Content Vault: catálogo oficial de términos

**Estado:** Vigente
**Para qué sirve:** Administra el banco oficial de términos y notas pedagógicas que alimenta las lecciones y juegos de la plataforma.

## Qué es, en simple

Es la biblioteca oficial de vocabulario: cada término tiene palabra, pronunciación, traducción, ejemplo, nivel CEFR, etiquetas y nota pedagógica. Las lecciones pueden importar estos términos directamente.

## Cómo funciona, paso a paso

1. Se busca por texto, categoría, nivel o arquetipo y se filtra por estado (oficial, archivado).
2. Al abrir un término se edita su contenido y su nota pedagógica (perla o pin).
3. El administrador puede publicar términos oficiales, crear categorías nuevas y archivar los que ya no se usan.
4. Desde el editor de una lección se importan términos sólidos al curso sin duplicar su contenido.

## Reglas de negocio

- Los términos oficiales (`created_by` vacío en la base) son de la plataforma; los del docente viven en su biblioteca privada (ver `privada-docente.md`).
- Solo administrador y moderador publican al catálogo oficial; el docente propone y usa los oficiales existentes.
- Archivar un término no borra las lecciones que ya lo importaron: esas copias siguen en sus cursos.
- Categorías nuevas se crean desde el propio administrador del Vault y quedan disponibles para todo el catálogo.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/vault/views/admin-vault-view.tsx` | Vista principal del catálogo |
| Web | `src/features/vault/components/official-manager.tsx` | Gestión de términos oficiales |
| Web | `src/features/vault/components/item-card.tsx` | Tarjeta de término con su nota |
| Web | `src/features/vault/components/new-item-modal.tsx` | Alta y edición de término |
| Web | `src/features/vault/components/new-category-modal.tsx` | Creación de categorías |
| Web | `src/features/vault/hooks/use-vault-mutations.ts` | Altas, edición y archivo |

## Uso por rol

### Administrador

- Gestiona el catálogo oficial completo: publicar, editar, archivar términos y crear categorías.

### Moderador

- Misma vista oficial (`moderator-vault-view.tsx`) para auditar y publicar términos.

### Docente

- Usa el catálogo oficial en modo lectura/importación y su biblioteca privada (ver `privada-docente.md`).

## Inventario funcional completo

- Buscador con filtros por texto, categoría, nivel CEFR, tipo y estado.
- Ficha del término: palabra, pronunciación IPA, traducción, ejemplo, etiquetas semánticas y nota pedagógica (perla o pin).
- Alta/edición con campos lingüísticos agrupados (`linguistic-fields.tsx`, `language-fields.tsx`, `context-fields.tsx`).
- Categorías dinámicas (combobox + alta rápida) y configuración del cajón de selección.
- Despacho de un término a estudiantes (`dispatch-modal.tsx`).

## Detalles técnicos

- Rutas: `/admin/vault` y `/moderator/vault`. Vistas: `admin-vault-view.tsx` y `moderator-vault-view.tsx` en `src/features/vault/views/`.
- Servicio `src/services/api/vault.ts` (tipos `GET /vault/types` y CRUD de ítems, categorías y publicación).
- La importación a una lección copia el término al curso; el despacho a estudiantes usa `POST /vault/items/{itemId}/dispatch`.

## Diagramas

Del término oficial a la lección:

```mermaid
flowchart TD
    A[Admin o moderador publica el término oficial] --> B[Visible en el catálogo del Vault]
    B --> C[El docente lo importa en una lección]
    C --> D[La lección lo usa en tarjetas y juegos]
    B --> E[Editar o archivar desde el Vault]
    E --> F[Las lecciones ya importadas conservan su copia]
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/vault/views/admin-vault-view.tsx` — vista principal de la sección.
- `features/vault/views/moderator-vault-view.tsx` — vista principal de la sección.
- `features/vault/views/teacher-vault-view.tsx` — vista principal de la sección.

### Componentes

- `features/vault/components/category-combobox.tsx` — componente: category combobox.
- `features/vault/components/dispatch-modal.tsx` — modal de gestión/confirmación.
- `features/vault/components/drawer-config-bar.tsx` — panel lateral.
- `features/vault/components/drawer.tsx` — panel lateral.
- `features/vault/components/item-card.tsx` — tarjeta.
- `features/vault/components/item-modal/chrome.tsx` — componente: chrome.
- `features/vault/components/item-modal/context-fields.tsx` — componente: context fields.
- `features/vault/components/item-modal/language-fields.tsx` — componente: language fields.
- `features/vault/components/item-modal/linguistic-fields.tsx` — componente: linguistic fields.
- `features/vault/components/item-modal/metadata.ts` — utilidad, tipos o datos de apoyo.
- `features/vault/components/new-category-modal.tsx` — modal de gestión/confirmación.
- `features/vault/components/new-item-modal.tsx` — modal de gestión/confirmación.
- `features/vault/components/official-manager.tsx` — componente: official manager.
- `features/vault/components/pedagogical-note-card.tsx` — tarjeta.
- `features/vault/components/skeleton.tsx` — esqueleto de carga.

### Hooks

- `features/vault/hooks/use-vault-delete-confirm.ts` — hook de datos y acciones (vault delete confirm).
- `features/vault/hooks/use-vault-mutations.ts` — hook de datos y acciones (vault mutations).

### Tipos

- `features/vault/types/vault.ts` — utilidad, tipos o datos de apoyo.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: catálogo oficial, categorías y publicación de términos. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |
