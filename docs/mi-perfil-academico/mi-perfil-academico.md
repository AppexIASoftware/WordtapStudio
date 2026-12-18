---
title: Mi Perfil Académico: perfil público del docente
owner: TBD
sources:
  - src/features/dashboard/components/teacher-profile-modal.tsx
  - src/features/dashboard/components/specialty-tags-input.tsx
  - src/services/api/auth.ts
verified: 4b890d3
status: current
---

| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
# Mi Perfil Académico: perfil público del docente

**Estado:** Vigente
**Para qué sirve:** Mantiene el perfil público del docente que ven los estudiantes en sus cursos y aulas.

## Qué es, en simple

Es la tarjeta de presentación del docente: especialidades, biografía breve y vista previa de cómo se muestra en la app del estudiante.

## Cómo funciona, paso a paso

1. El docente edita sus especialidades como etiquetas y su biografía breve.
2. El contador muestra la extensión utilizada frente al máximo permitido.
3. La vista previa en vivo refleja avatar, nombre, rol, correo de contacto, etiquetas y biografía.
4. Al guardar, el perfil actualizado se refleja en las aulas y cursos del docente.

## Reglas de negocio

- La biografía exige un mínimo de caracteres; el mismo criterio se aplica en la postulación inicial (ver `auth`).
- Las especialidades son obligatorias para que el perfil se considere completo.
- El perfil es público para estudiantes con acceso a sus cursos o aulas; no muestra datos privados de la cuenta.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/dashboard/components/specialty-tags-input.tsx` | Editor de especialidades por etiquetas |
| Web | `src/features/dashboard/hooks/use-teacher-profile-draft.ts` | Borrador y validación del perfil |
| Web | `src/features/dashboard/components/teacher-profile-modal.tsx` | Vista previa y edición del perfil |
| Web | `src/features/auth/components/pending-profile-card.tsx` | Alta del perfil durante la postulación |

## Uso por rol

### Docente

- Edita y previsualiza su perfil público; es el mismo perfil que completa en la postulación.

### Moderador y administrador

- Lo revisan dentro de la ficha de postulación en **Roles & Permisos**, sin apartado propio.

## Inventario funcional completo

- Editor de especialidades por etiquetas con alta rápida.
- Biografía con contador y validación de mínimo.
- Vista previa en vivo (avatar, nombre, rol, correo de contacto, etiquetas y biografía).
- Guardado con validación compartida con la postulación (`teacher-profile-validation.ts`).

## Detalles técnicos

- Ruta: `/teacher/profile`. Vista: `src/features/dashboard/views/teacher-profile-view.tsx`.
- Lectura/escritura vía `GET/PUT /api/v1/teacher/profile` (servicio `src/services/api/auth.ts`).
- Validación compartida con la postulación: especialidades no vacías y biografía mínima de 20 caracteres.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: perfil académico público y su vista previa. |
