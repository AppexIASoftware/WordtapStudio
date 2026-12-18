---
title: Contenedores del sistema (C4 nivel 2)
owner: TBD
sources:
  - src/services/api/**
  - src/app/**
  - src/features/**
verified: 4b890d3
status: current
---

# Contenedores del sistema

```mermaid
flowchart TB
    subgraph studio["Wordtap Studio (este repo)"]
        web["App Next.js<br/>Panel admin / moderador / docente<br/>src/app + src/features"]
    end
    subgraph prod["Plataforma Wordtap"]
        api["WordtapAPI (Go, CQRS)<br/>Auth, cursos, juegos, pagos, tutor"]
        db[("MySQL<br/>Sesiones, cursos, progreso, vidas, pagos")]
        mob["App móvil Wordtap<br/>React Native (repo Wordtap)"]
    end
    goo["Google Identity (GSI)"]
    pay["PayPal"]
    web -->|"REST /api/v1 (Bearer + refresh)"| api
    mob -->|"REST /api/v1 (Bearer + refresh)"| api
    api --> db
    api -->|"Valida id_token"| goo
    api -->|"Crea y confirma cobros/suscripciones"| pay
    web -->|"Carga el botón y script de Google"| goo
```

| Contenedor | Tecnología | Responsabilidad | Repo |
|---|---|---|---|
| Studio web | Next.js (este repo) | Panel por rol: dashboards, cursos, Vault, juegos, aulas, monetización, tutor, gobernanza | WordtapStudio |
| App móvil | React Native | Consumo del estudiante: lecciones, juegos, aulas, Tutor IA, pagos | Wordtap |
| API | Go (CQRS) | Auth, catálogos, revisiones, vidas, pagos PayPal, cupos del Tutor, auditoría | WordtapAPI |
| Base de datos | MySQL | Usuarios y roles, cursos, progreso SM-2, vidas, sesiones, órdenes y liquidaciones | WordtapAPI |
| Google Identity | GSI (script oficial) | Emite el `id_token` que la API valida en `POST /auth/google` | Externo |
| PayPal | Flujo oficial de aprobación | Autoriza suscripciones y pagos únicos; la confirmación la registra la API | Externo |

## Notas de integración

- El cliente web centraliza las llamadas en `src/services/api/client.ts` (token de acceso, refresh ante 401 y limpieza de sesión); cada dominio tiene su servicio (`courses.ts`, `games.ts`, `vault.ts`, `monetization.ts`, `classroom.ts`, …).
- La sesión vence por inactividad a la hora en el cliente y se revoca en el servidor al cerrar sesión.
- Los pagos nunca se confirman solo en el cliente: la API registra la confirmación antes de habilitar el acceso.

## Anexo: inventario de servicios API

Todos los clientes HTTP del frontend viven en `src/services/api/` y consumen la base `/api/v1` (`API_V1_URL` en `client.ts`):

| Archivo | Dominio y endpoints principales |
|---|---|
| `client.ts` | Transporte compartido: token, refresh ante 401 (`POST /auth/refresh`) y limpieza de sesión |
| `auth.ts` | `POST /auth/google`, `GET /users/me`, `POST /auth/logout`, perfil docente `/teacher/profile` |
| `health.ts` | `GET /health` (estado de la API para el toast de desarrollo) |
| `dashboard.ts` | `GET /admin/dashboard`, `GET /teacher/dashboard`, `GET /teacher/global-students`, estado de estudiante |
| `courses.ts` | Cursos CRUD, `submit-review`, `withdraw-review`, revisiones admin (`decision`, `history`, `suspend-review`) |
| `admin.ts` | Catálogo admin `GET /admin/courses` |
| `lessons.ts` | Lecciones e ítems: `/courses/{courseId}/lessons`, `/lessons/{lessonId}/items` |
| `lesson-games.ts` | Juegos de lección: `/lessons/{lessonId}/games` (crear, editar, eliminar) |
| `games.ts` | Juegos globales (`/admin/games`) y propios (`/teacher/games`, `/teacher/games/global`) |
| `vault.ts` | `/vault/types`, `/vault/categories`, `/vault/items` y privados `/teacher/vault/items` |
| `classroom.ts` | `/teacher/classrooms` (+ detalle, tropiezos, refuerzo), alta `POST /classrooms/join`, difusión |
| `admin-diagnostics.ts` | Diagnóstico SM-2, política, tropiezos y `POST /admin/students/reinforce` |
| `monetization.ts` | `/admin/monetization/overview`, `payments`, liquidaciones (`settle`) |
| `notifications.ts` | `/admin/announcements`, estadísticas, difusión a aula y despacho del Vault |
| `legal.ts` | `GET /legal/current`, `GET/POST /admin/legal/documents` |
| `settings.ts` | `/public-settings`, ajustes admin y `GET /rbac/me` |
| `staff.ts` | `/admin/staff` (directorio, alta, estado, baja) |
| `teacher-applications.ts` | Postulaciones: `my-status`, aprobar, rechazar, suspender y reactivar |
| `audit.ts` | `GET /admin/audit-logs` con filtros |
| `index.ts` | Barrel de exportaciones de la capa de servicios |
| `types.ts` | DTOs compartidos de la API |
| `owner-type.ts` | Tipos de propietario para entidades del sistema |
