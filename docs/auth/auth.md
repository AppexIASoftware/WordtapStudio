---
title: Auth: acceso, sesión y roles
owner: TBD
sources:
  - src/features/auth/**
  - src/services/api/auth.ts
  - src/services/api/client.ts
verified: 4b890d3
status: current
---

# Auth: acceso, sesión y roles

**Estado:** Vigente
**Para qué sirve:** Permite ingresar a Wordtap Studio con la cuenta de Google, asigna el rol de la persona (administrador, moderador, docente o postulante) y protege cada módulo según el rol.

## Qué es, en simple

El ingreso es únicamente con cuenta de Google: no hay formulario de correo y contraseña. Según la cuenta, la persona entra a su panel (administración, moderación o docencia) o, si es su primer ingreso como docente, completa su postulación antes de acceder.

## Cómo funciona, paso a paso

1. En `/login`, la pantalla carga el botón oficial de Google. Al elegir la cuenta, se muestra el estado «Estamos verificando tu cuenta de Google…».
2. El frontend envía el token de Google al backend, que responde con la sesión y el rol de la persona.
3. La aplicación guarda la sesión y redirige según el rol: administrador a `/admin/dashboard`, moderador a `/moderator`, docente a `/teacher` y postulante a `/pending-approval`.
4. Si la cuenta es postulante y aún no tiene postulación, el sistema crea una solicitud inicial con la especialidad «Inglés General» y la presentación automática.
5. En `/pending-approval`, la persona completa su perfil académico (especialidades y presentación) y luego puede consultar el estado de su postulación con **Comprobar**.
6. Cuando la moderación aprueba la postulación, la pantalla actualiza el rol a docente y redirige al panel docente.
7. Al cerrar sesión, se limpia la sesión local, se revoca en el servidor y se vuelve a `/login`. La sesión también se cierra tras 1 hora de inactividad.

## Reglas de negocio

- Roles del sistema: `admin` (administrador), `moderator` (moderador), `instructor` (docente) y `candidate` (postulante en espera de aprobación). El estudiante no es un rol de Studio: pertenece solo a la aplicación móvil.
- El rol administrador puede ingresar a las áreas de administrador, moderador y docente.
- El moderador ingresa a su área y, solo si tiene el permiso correspondiente, ve Minijuegos, Alumnos y Notificaciones en su menú.
- El docente ingresa a su área y es redirigido a ella si intenta abrir un módulo de otro rol.
- Sin sesión, cualquier ruta protegida redirige a `/login` conservando la dirección de origen.
- Si el cliente de Google no está configurado o no carga, el acceso muestra el aviso «No se pudo cargar el acceso con Google. Recargá la página para volver a intentarlo.».
- Una cuenta suspendida muestra el banner «Acceso Bloqueado • Cuenta Suspendida» y no puede ingresar.
- El perfil académico se considera completo con al menos una especialidad y una presentación de 20 o más caracteres distinta de la automática.
- Estados de la postulación docente: en revisión, aprobada (acceso al panel docente), rechazada (muestra motivo) y suspendida (acceso restringido, muestra motivo).
- La sesión se renueva con el token de refresco y se invalida con el botón de salida o tras 1 hora de inactividad.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/app/(auth)/login/page.tsx` | Página pública de acceso |
| Web | `src/features/auth/components/login-form.tsx` | Formulario y botón de Google, mensajes de estado |
| Web | `src/features/auth/hooks/use-login.ts` | Carga del cliente de Google y envío del token |
| Web | `src/features/auth/auth-context.tsx` | Sesión, rol actual, ingreso, salida y renovación |
| Web | `src/features/auth/types/index.ts` | Roles del sistema y ruta inicial de cada rol |
| Web | `src/features/auth/components/role-guard.tsx` | Protección de rutas por rol |
| Web | `src/app/(auth)/pending-approval/page.tsx` | Postulación docente paso a paso y consulta de estado |
| Web | `src/features/auth/components/pending-profile-card.tsx` | Formulario de perfil académico del postulante |
| Web | `src/services/api/auth.ts` | Llamadas de acceso, sesión actual y salida |

## Uso por rol

### Administrador, moderador y docente

- Ingresan con el mismo botón de Google; el rol lo asigna el backend según la cuenta.
- Al entrar, cada rol va a su ruta inicial (`ROLE_HOME_PATH`) y queda sujeto a `role-guard.tsx`: sin sesión vuelve a `/login`; con rol insuficiente, a su propio inicio.
- El administrador además puede abrir las áreas de moderador y docente.

### Postulante (candidate)

- Sin menú ni panel: permanece en `/pending-approval` hasta la aprobación.
- Completa especialidades y presentación; el estado se consulta con **Comprobar**.
- Aprobado el rol pasa a `instructor` y se redirige a `/teacher`; rechazado o suspendido, permanece en la pantalla con el motivo.

## Inventario funcional completo

- Login con Google Identity Services (`login-form.tsx`, `use-login.ts`), con estado de verificación, errores y banner de cuenta suspendida.
- Sesión persistente con refresh automático (`client.ts`), renovación con `GET /users/me` y cierre con revocación (`POST /auth/logout`, con `keepalive`).
- Cierre automático por inactividad a la hora (`use-idle-session-timeout.ts`).
- Guarda por ruta según prefijo (`/admin`, `/moderator`, `/teacher`) con redirecciones y pantalla de acceso no autorizado.
- Postulación docente en 2 pasos: perfil académico (etiquetas + presentación ≥ 20 caracteres) y estado (pendiente, aprobada, rechazada, suspendida), con contacto institucional desde ajustes públicos.

## Detalles técnicos

- Rutas: `/login` (pública) y `/pending-approval` (postulante).
- Cliente HTTP compartido en `src/services/api/client.ts`: adjunta el token de acceso, renueva con `POST /auth/refresh` ante un 401 y limpia la sesión si el refresco falla.
- Perfil docente: `GET/PUT /api/v1/teacher/profile` (servicio `src/services/api/auth.ts`).
- Estado global en `AuthContext` (`src/features/auth/auth-context.tsx`); la protección por área vive en `role-guard.tsx` según el prefijo de la ruta.

## Diagramas

Secuencia de ingreso:

```mermaid
sequenceDiagram
    participant U as Usuario
    participant S as Studio (/login)
    participant G as Google
    participant A as WordtapAPI
    U->>G: Elige su cuenta de Google
    G-->>S: Token de Google (id_token)
    S->>A: POST /auth/google
    A-->>S: access_token + refresh_token + rol
    S->>S: Guarda la sesión y el rol
    S-->>U: Redirige según el rol (admin / moderador / docente / postulante)
```

Guardas por ruta y rol:

```mermaid
flowchart TD
    A[Visita una ruta protegida] --> B{¿Hay sesión?}
    B -- No --> C[/login]
    B -- Sí --> D{¿El rol puede entrar a esta área?}
    D -- Sí --> E[Muestra el módulo]
    D -- No --> F[Redirige al inicio de su propio rol]
    D -. Rol admin .-> E
```

Estados de la postulación docente:

```mermaid
stateDiagram-v2
    [*] --> En revisión: primer ingreso con Google (rol candidate)
    En revisión --> En revisión: completa perfil (especialidades + presentación ≥ 20 caracteres)
    En revisión --> Aprobada: moderación aprueba
    En revisión --> Rechazada: moderación rechaza con motivo
    Aprobada --> Docente: rol instructor, acceso a /teacher
    Rechazada --> En revisión: puede corregir y volver a postularse
    Docente --> Suspendida: el administrador suspende la cuenta
    Suspendida --> Docente: reactivación
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Componentes

- `features/auth/components/login-form.tsx` — formulario.
- `features/auth/components/pending-profile-card.tsx` — tarjeta.
- `features/auth/components/role-guard.tsx` — componente: role guard.

### Hooks

- `features/auth/hooks/use-idle-session-timeout.ts` — hook de datos y acciones (idle session timeout).
- `features/auth/hooks/use-login.ts` — hook de datos y acciones (login).

### Utilidades

- `features/auth/utils/map-user-profile.ts` — utilidad, tipos o datos de apoyo.

### Tipos

- `features/auth/types/index.ts` — utilidad, tipos o datos de apoyo.

### Raíz del feature

- `features/auth/auth-context.tsx` — componente: auth context.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: acceso con Google, roles del sistema, guardas por ruta, sesión e inactividad, y postulación docente. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |

## Anexo técnico (funcionalidad crítica: autenticación)

- Variables de entorno: `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — identificador público del cliente de Google; sin él, la pantalla muestra el aviso de Google no disponible.
- Contratos de API:
  - `POST /api/v1/auth/google` con `{ "id_token": "<token de Google>" }` responde la sesión (`access_token`, `refresh_token`, `user` con su rol).
  - `GET /api/v1/users/me` con el token de acceso renueva la sesión y puede devolver un token de acceso rotado.
  - `POST /api/v1/auth/logout` con `{ "refresh_token": "<token>" }` revoca la sesión en el servidor.
  - `GET` del estado de la postulación docente (`getMyApplicationStatusApi`) y ajustes públicos (`getPublicSettingsApi`) alimentan la pantalla de postulación.
- Manejo de errores e idempotencia: el envío del token se protege contra doble envío mientras una verificación está en curso; si el acceso falla, la pantalla muestra el error sin cerrar el formulario. La salida limpia los tokens locales antes de revocar en el servidor y funciona también con la pestaña cerrándose (`keepalive`).
- Base de datos: la sesión y el rol residen en el backend (WordtapAPI); el frontend solo guarda los tokens y el rol en el navegador. Las tablas concretas se documentan en el repositorio de la API.
