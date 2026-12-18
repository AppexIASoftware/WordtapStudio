---
title: Configuración y variables de entorno
owner: TBD
sources:
  - .env.example
  - src/services/api/client.ts
  - src/features/auth/hooks/use-login.ts
verified: 4b890d3
status: current
---

# Configuración y variables de entorno

## Variables públicas (se embeben en el build)

| Variable | Para qué sirve | Valor de ejemplo (`.env.example`) |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL base de WordtapAPI; el cliente deriva `API_V1_URL` quitando el sufijo `/api/v1` | `http://localhost:8080` |
| `NEXT_PUBLIC_STUDIO_URL` | URL pública/origen de Studio para OAuth y redirecciones | `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Client ID de Google Identity Services para el botón de ingreso | `your-google-client-id.apps.googleusercontent.com` |

## Reglas

- Sin `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, la pantalla de acceso muestra el aviso de Google no disponible en vez del botón.
- Cambiar cualquiera de estas variables exige reconstruir: viajan dentro del bundle del cliente.
- Ninguna clave secreta vive en este repositorio frontend; los secretos de pago y de tokens los custodia la API.

## Configuración de plataforma (sin variables)

- Ajustes públicos y de plataforma: `/public-settings` (lectura) y `/admin/settings` (escritura) — ver `roles-permisos`.
- Política del Tutor IA: configuración única `tutor_policy_config` editada desde `tutor-ia`.
- Textos y datos visibles configurables por el administrador se editan en `roles-permisos` → ajustes públicos.
