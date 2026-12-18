---
title: Roles y permisos: RBAC, staff y postulaciones
owner: TBD
sources:
  - src/features/admin-roles/**
  - src/services/api/staff.ts
  - src/services/api/settings.ts
verified: 4b890d3
status: current
---

# Roles y permisos: RBAC, staff y postulaciones

**Estado:** Vigente
**Para qué sirve:** Administra quién entra a Studio con qué rol y permisos, aprueba postulaciones docentes, integra personal y aplica suspensiones.

## Qué es, en simple

Es el centro de gobernanza de cuentas: directorio del equipo con su rol y estado, matriz de permisos por rol, cola de postulaciones docentes y ajustes públicos de la plataforma.

## Cómo funciona, paso a paso

1. El directorio lista al personal autorizado con rol, estado y acciones; **Integrar** suma a una persona por correo.
2. La matriz de permisos muestra qué puede hacer cada rol y permite ajustar permisos finos (por ejemplo, ver directorio de alumnos o enviar anuncios para el moderador).
3. Las postulaciones docentes se revisan en detalle: se aprueban, rechazan o suspende al docente, siempre con modal de confirmación.
4. Los ajustes públicos de la plataforma (textos y datos visibles) se editan en la tarjeta de ajustes.

## Reglas de negocio

- Roles del sistema: administrador, moderador, docente (`instructor`) y postulante (`candidate`) (ver `auth`).
- El administrador actúa sobre todos los roles; el moderador no administra cuentas ni permisos.
- Suspender, aprobar, rechazar o eliminar son acciones de estado con confirmación explícita y registro en el servidor.
- Los permisos finos del moderador habilitan apartados extra en su menú (Minijuegos, Alumnos, Notificaciones); sin el permiso, el módulo no aparece.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-roles/components/staff-directory-table.tsx` | Directorio del equipo autorizado |
| Web | `src/features/admin-roles/components/rbac-matrix-console.tsx` | Matriz de permisos por rol |
| Web | `src/features/admin-roles/components/invite-staff-modal.tsx` | Integración de personal por correo |
| Web | `src/features/admin-roles/components/teacher-applications-table.tsx` | Cola de postulaciones docentes |
| Web | `src/features/admin-roles/components/application-decision-modal.tsx` | Aprobación, rechazo o suspensión |
| Web | `src/features/admin-roles/components/platform-settings-card.tsx` | Ajustes públicos de la plataforma |
| Web | `src/features/admin-roles/data/rbac-data.ts` | Definición de permisos del sistema |

## Uso por rol

### Administrador

- Único rol con acceso: directorio, matriz RBAC, postulaciones docentes y ajustes públicos.

### Moderador y docente

- Sin acceso; sus permisos se definen aquí (el moderador recibe permisos finos; el docente queda sujeto a su rol y a la aprobación de su postulación).

## Inventario funcional completo

- Directorio de personal autorizado con rol y estado; integración por correo (invitación de staff).
- Matriz RBAC editable por rol con confirmación de cambios (`use-rbac-matrix.ts`).
- Cola de postulaciones docentes: detalle, aprobación, rechazo, suspensión y eliminación de docente, todo con modal.
- Acciones sobre staff: suspender/reactivar, cambiar rol y eliminar, con confirmación.
- Ajustes públicos de plataforma y contacto institucional.

## Detalles técnicos

- Ruta: `/admin/roles`. Vista: `src/features/admin-roles/views/roles-view.tsx`.
- Servicio `src/services/api/staff.ts`: `GET/POST /admin/staff`, `POST /admin/staff/{userId}/status` y baja `DELETE /admin/staff/{userId}`.
- Permisos efectivos de la sesión: `GET /rbac/me` (`src/services/api/settings.ts`); ajustes de plataforma en `/admin/settings` y lectura pública en `/public-settings`.
- La matriz RBAC se consume en el menú del moderador vía `src/hooks/use-my-permissions.ts`.

## Diagramas

Acceso según rol y área:

```mermaid
flowchart TD
    A[Ingreso con Google] --> B{¿Postulante sin aprobar?}
    B -- Sí --> C[/pending-approval sin menú]
    B -- No --> D{Rol}
    D -- admin --> E[Panel completo + gobernanza]
    D -- moderator --> F[Calidad y cursos]
    D -- instructor --> G[Docencia y aulas]
    F --> H{¿Tiene el permiso fino?}
    H -- Sí --> I[Minijuegos / Alumnos / Notificaciones]
    H -- No --> J[Esos apartados ni aparecen en el menú]
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/admin-roles/views/roles-view.tsx` — vista principal de la sección.

### Componentes

- `features/admin-roles/components/application-decision-modal.tsx` — modal de gestión/confirmación.
- `features/admin-roles/components/delete-teacher-modal.tsx` — modal de gestión/confirmación.
- `features/admin-roles/components/invite-staff-modal.tsx` — modal de gestión/confirmación.
- `features/admin-roles/components/platform-settings-card.tsx` — tarjeta.
- `features/admin-roles/components/rbac-confirm-modal.tsx` — modal de gestión/confirmación.
- `features/admin-roles/components/rbac-matrix-console.tsx` — componente: rbac matrix console.
- `features/admin-roles/components/staff-action-modal.tsx` — modal de gestión/confirmación.
- `features/admin-roles/components/staff-directory-table.tsx` — tabla de datos.
- `features/admin-roles/components/suspend-teacher-modal.tsx` — modal de gestión/confirmación.
- `features/admin-roles/components/teacher-application-detail-modal.tsx` — modal de gestión/confirmación.
- `features/admin-roles/components/teacher-application-row.tsx` — componente: teacher application row.
- `features/admin-roles/components/teacher-applications-table.tsx` — tabla de datos.

### Hooks

- `features/admin-roles/hooks/use-rbac-matrix.ts` — hook de datos y acciones (rbac matrix).

### Datos

- `features/admin-roles/data/rbac-data.ts` — utilidad, tipos o datos de apoyo.

### Raíz del feature

- `features/admin-roles/types.ts` — tipos del dominio.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: directorio, matriz RBAC, postulaciones y ajustes públicos. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |
