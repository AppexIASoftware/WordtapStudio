---
title: Documentación de WordtapStudio
owner: TBD
sources: []
verified: 4b890d3
status: current
---

# Documentación de WordtapStudio

Mapa de documentos del sistema. Un renglón por documento.
Actualizá este índice en el mismo cambio en que creás, actualizás o eliminás un documento.

Cada repositorio guarda sus documentos en su propio `docs/`, organizados por sección de navegación del producto. Este índice cubre los documentos que viven en este repositorio.

Estructura: una carpeta por sección de navegación del menú lateral. Dentro de cada sección, un documento principal compartido y, cuando un rol la usa distinto, un archivo por rol (`docente.md`, `moderador.md`, `admin.md`). Las funcionalidades transversales se documentan una sola vez en su sección principal.

Convención (skill `architecture-docs`): todo documento lleva front matter con `title`, `owner`, `sources` (rutas del código que describe), `verified` (commit de la última verificación) y `status`. Si cambia una ruta de `sources`, el documento debe re-verificarse en el mismo cambio. La verificación se corre con `node <skill>/scripts/docs-check.mjs` desde la raíz del repo.

| Sección | Documento | Estado |
|---|---|---|
| Auth | [Acceso y roles](auth/auth.md) | Vigente |
| Dashboard | [Dashboard por rol](dashboard/dashboard.md) | Vigente |
| Aprobaciones | [Aprobaciones de cursos](aprobaciones/aprobaciones.md) | Vigente |
| Creador de Cursos | [Creador de cursos](creador-de-cursos/creador-de-cursos.md) | Vigente |
| Creador de Cursos | [Editor de curso](creador-de-cursos/editor.md) | Vigente |
| Supervisión de Cursos | [Supervisión de cursos (moderador)](supervision-de-cursos/supervision-de-cursos.md) | Vigente |
| Content Vault | [Catálogo oficial](content-vault/content-vault.md) | Vigente |
| Content Vault | [Biblioteca privada del docente](content-vault/privada-docente.md) | Vigente |
| Minijuegos | [Catálogo global](minijuegos/minijuegos.md) | Vigente |
| Minijuegos | [Moderador](minijuegos/moderador.md) | Vigente |
| Minijuegos | [Docente](minijuegos/docente.md) | Vigente |
| Monetización | [Monetización (administrador)](monetizacion/monetizacion.md) | Vigente |
| Monetización | [Monetización (docente)](monetizacion/docente.md) | Vigente |
| Tutor IA | [Políticas por plan](tutor-ia/tutor-ia.md) | Vigente |
| Legal | [Documentos legales](legal/legal.md) | Vigente |
| Notificaciones | [Notificaciones (Studio)](notificaciones/notificaciones.md) | Vigente |
| Notificaciones | [Moderador](notificaciones/moderador.md) | Vigente |
| Roles & Permisos | [Roles y permisos](roles-permisos/roles-permisos.md) | Vigente |
| Alumnos | [Alumnos (administrador)](alumnos/alumnos.md) | Vigente |
| Alumnos | [Moderador](alumnos/moderador.md) | Vigente |
| Auditoría | [Auditoría y reportes](auditoria/auditoria.md) | Vigente |
| Métricas de Calidad | [Métricas de calidad (moderador)](metricas-de-calidad/metricas-de-calidad.md) | Vigente |
| Cola de Revisiones | [Cola de revisiones (moderador)](cola-de-revisiones/cola-de-revisiones.md) | Vigente |
| Reportes | [Reportes de contenido](reportes/reportes.md) | Vigente |
| Reportes | [Docente](reportes/docente.md) | Vigente |
| Aulas & Cohortes | [Aulas y cohortes (docente)](aulas-cohortes/aulas-cohortes.md) | Vigente |
| Mis Solicitudes | [Mis Solicitudes (docente)](monetizacion/mis-solicitudes.md) | Vigente |
| Mi Perfil Académico | [Mi Perfil Académico (docente)](mi-perfil-academico/mi-perfil-academico.md) | Vigente |
| Cursos | [Cursos: cambios pendientes y bandeja de aprobaciones](cursos/aprobaciones-y-cambios.md) | Vigente |
| Arquitectura | [Contexto del sistema (C4 nivel 1)](architecture/c4-context.md) | Vigente |
| Arquitectura | [Contenedores del sistema (C4 nivel 2)](architecture/c4-containers.md) | Vigente |
| Referencia | [Glosario de dominio](glossary.md) | Vigente |
| ADR | [0001. Workspaces compartidos por capacidades](adr/0001-workspaces-compartidos-por-capacidades.md) | Vigente |
| ADR | [0002. Documentación por sección de navegación](adr/0002-documentacion-por-seccion-de-navegacion.md) | Vigente |
| ADR | [0003. Vidas por contexto en los minijuegos](adr/0003-vidas-por-contexto-en-juegos.md) | Vigente |
| Arquitectura | [Despliegue de Wordtap Studio](architecture/deployment.md) | Vigente |
| Arquitectura | [Requerimientos no funcionales](architecture/nfr.md) | Vigente |
| Seguridad | [Clasificación de datos](security/data-classification.md) | Vigente |
| Seguridad | [Modelo de amenazas (resumen)](security/threat-model.md) | Vigente |
| Operaciones | [Preparación del entorno local](operations/local-setup.md) | Vigente |
| Operaciones | [Configuración y variables de entorno](operations/config.md) | Vigente |
| Operaciones | [Manejo de errores](operations/errors.md) | Vigente |
| Operaciones | [Despliegue y reversión](operations/deploy-and-rollback.md) | Vigente |
| API | [Contratos de API consumidos por Studio](api/contratos-api.md) | Vigente |
