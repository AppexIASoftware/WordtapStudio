---
title: Notificaciones: anuncios desde Studio
owner: TBD
sources:
  - src/features/notifications/**
  - src/services/api/notifications.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Notificaciones: anuncios desde Studio

**Estado:** Vigente
**Para qué sirve:** Envía anuncios a estudiantes desde Studio y arma el mensaje con destino, título y vista previa del dispositivo.

## Qué es, en simple

Es el editor de avisos: se redacta el anuncio, se elige a quién llega (global, por aula o por curso) y se ve cómo se verá en el teléfono antes de enviarlo al historial.

## Cómo funciona, paso a paso

1. Se redacta título y mensaje y se elige el destino con el selector de acciones (abrir un curso, una lección, el tutor, etc.).
2. La vista previa del dispositivo muestra el aviso tal como llegará.
3. Al enviar, el anuncio queda en el **Historial Global** con su fecha y alcance.
4. En la app, el estudiante lo ve en su bandeja y puede marcarlo como leído (ver manual de la app).

## Reglas de negocio

- El administrador envía anuncios globales y por audiencia según su permiso.
- El moderador solo ve este apartado si tiene permiso de anuncios globales o de difusión a aulas (ver `moderador.md`).
- Un anuncio enviado no se edita: para corregirlo se envía uno nuevo.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/notifications/views/admin-notifications-view.tsx` | Editor e historial de anuncios |
| Web | `src/features/notifications/components/announcement-form.tsx` | Formulario del anuncio |
| Web | `src/features/notifications/components/action-target-picker.tsx` | Destino y acción del aviso |
| Web | `src/features/notifications/components/device-preview.tsx` | Vista previa en dispositivo |

## Uso por rol

### Administrador

- Redacta, previsualiza y envía anuncios globales o por audiencia; consulta estadísticas e historial.

### Moderador

- Solo con permiso de anuncios (ver `moderador.md`).

### Docente

- No ve este apartado: difunde avisos a su clase desde Aulas (ver `aulas-cohortes`).

## Inventario funcional completo

- Formulario con título, mensaje, audiencia y acción al pulsar (selector de destino: curso, lección, tutor, sin acción).
- Vista previa del aviso en dispositivo.
- Estadísticas de envío e historial global de anuncios.

## Detalles técnicos

- Ruta: `/admin/notifications`. Vista: `src/features/notifications/views/admin-notifications-view.tsx`.
- Servicio `src/services/api/notifications.ts`: `POST /admin/announcements` y `GET /admin/notifications/stats`.
- Difusión a una clase: `POST /teacher/classrooms/{classroomId}/broadcast`.

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/notifications/views/admin-notifications-view.tsx` — vista principal de la sección.
- `features/notifications/views/notifications-access-gate.tsx` — componente: notifications access gate.

### Componentes

- `features/notifications/components/action-target-picker.tsx` — selector.
- `features/notifications/components/announcement-form.tsx` — formulario.
- `features/notifications/components/device-preview.tsx` — vista principal de la sección.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: redacción, destino, vista previa e historial de anuncios. |
