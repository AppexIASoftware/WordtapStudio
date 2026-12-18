---
title: Modelo de amenazas (resumen)
owner: TBD
sources:
  - src/features/auth/components/role-guard.tsx
  - src/services/api/client.ts
  - src/features/auth/hooks/use-login.ts
verified: 4b890d3
status: current
---

# Modelo de amenazas (resumen)

## Activos y superficie

- **Activos:** sesiones de staff/docentes, catálogo y cursos por publicar, datos de estudiantes (progreso y diagnósticos), configuración de planes y liquidaciones, documentos legales.
- **Superficie:** rutas del panel por rol (guardas en cliente + autorización en API), cliente HTTP con refresh automático, carga del script de Google Identity (GSI) y enlaces de documentos legales.

## Amenazas principales y controles verificados

| Amenaza | Control en el código |
|---|---|
| Acceso sin sesión a un módulo | `role-guard.tsx` redirige a `/login` conservando el destino; la API exige token válido |
| Escalada de rol por navegación directa | La guarda redirige al inicio del rol propio; la autorización efectiva (403) ocurre en la API |
| Robo de sesión (XSS) | Tokens en `localStorage` con refresco y revocación al salir; riesgo residual indicado abajo |
| Sesión abandonada en equipo compartido | Cierre automático tras 1 hora de inactividad con revocación en el servidor |
| Doble envío del token de ingreso | `submissionPending` en `use-login.ts` ignora credenciales duplicadas mientras verifica |
| Fuga de datos en capturas/documentación | Difuminado obligatorio de nombres, correos y códigos de aula en el proceso de manuales |
| Cobro sin confirmación real | El acceso pago solo se habilita con la confirmación registrada por la API tras PayPal |

> Riesgo residual: al guardar tokens en `localStorage`, cualquier XSS en el origen podría leerlos. Mitigación actual verificable: revocación al salir, expiración por inactividad y rotación vía refresh. Endurecer con cookies `httpOnly` requeriría cambio en API + cliente: TBD (owner: —).
