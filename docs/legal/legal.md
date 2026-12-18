---
title: Legal: documentos y versiones vigentes
owner: TBD
sources:
  - src/features/admin-legal/**
  - src/services/api/legal.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Legal: documentos y versiones vigentes

**Estado:** Vigente
**Para qué sirve:** Publica las versiones vigentes de los documentos legales que aceptan estudiantes y docentes al usar Wordtap.

## Qué es, en simple

Es el gestor de Política de privacidad, Términos y condiciones y Prácticas de seguridad. Cada documento tiene una versión vigente visible; al publicar una nueva versión, la app y Studio piden aceptar la actualización.

## Cómo funciona, paso a paso

1. La lista muestra cada documento con su versión vigente y fecha de publicación.
2. Se abre el editor para revisar el texto y, si corresponde, publicar una versión nueva con modal de confirmación.
3. La vista previa muestra cómo el documento se ve para el estudiante antes de publicar.
4. Al publicar, el sistema registra la versión y la aceptación se exige en el siguiente ingreso (ver `auth` y manual de la app).

## Reglas de negocio

- Solo el administrador publica documentos legales.
- Publicar una versión nueva no altera aceptaciones anteriores: cada persona acepta la versión vigente que se le presente.
- Los documentos se abren desde la app y desde Studio con la misma URL pública de cada documento.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-legal/views/legal-view.tsx` | Lista, editor y vista previa |
| Web | `src/features/admin-legal/components/publish-confirm-modal.tsx` | Confirmación de publicación de versión |
| Web | `src/features/admin-legal/markdown.tsx` | Render del texto del documento |

## Uso por rol

### Administrador

- Único rol que edita y publica versiones de documentos legales.

### Moderador y docente

- Sin apartado en Studio; aceptan las versiones vigentes al ingresar (ver `auth`).

## Inventario funcional completo

- Lista de documentos con versión vigente y fecha de publicación.
- Editor con render Markdown (`markdown.tsx`) y vista previa para el lector.
- Publicación con modal de confirmación y registro de la nueva versión.
- Documentos públicos por slug: `privacidad`, `terminos`, `seguridad`.

## Detalles técnicos

- Ruta: `/admin/legal`. Vista: `src/features/admin-legal/views/legal-view.tsx`.
- Servicio `src/services/api/legal.ts`: `GET /legal/current` (versiones vigentes) y `GET/POST /admin/legal/documents`.
- Slugs públicos: `privacidad`, `terminos`, `seguridad`; la aceptación requiere versión vigente por documento (ver `auth`).

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/admin-legal/views/legal-view.tsx` — vista principal de la sección.

### Componentes

- `features/admin-legal/components/publish-confirm-modal.tsx` — modal de gestión/confirmación.

### Raíz del feature

- `features/admin-legal/markdown.tsx` — componente: markdown.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: publicación de versiones legales y aceptación en el ingreso. |
