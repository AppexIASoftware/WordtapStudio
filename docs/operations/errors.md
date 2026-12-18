---
title: Manejo de errores
owner: TBD
sources:
  - src/services/api/client.ts
  - src/features/auth/components/login-form.tsx
  - src/components/ui/**
verified: 4b890d3
status: current
---

# Manejo de errores

## Qué es, en simple

Cómo el panel responde cuando algo falla: la sesión se renueva o se cierra, los formularios muestran el error sin perderse y las acciones de estado se confirman con modal.

## Patrones verificados

- **Cliente HTTP (`apiRequest`)**: devuelve `{ data, error }`; ante un 401 intenta renovar con el refresh token una sola vez y, si falla, limpia la sesión. El llamador decide el mensaje visible.
- **Ingreso**: los estados se muestran en el propio formulario (verificando, error genérico, cuenta suspendida con banner propio, Google no disponible con instrucción de recargar).
- **Modales de confirmación**: las acciones de estado y destructivas muestran el error dentro del modal, con los botones deshabilitados mientras la API responde; nunca se cierra en silencio ante un fallo.
- **Carga**: esqueletos de página/tarjetas en vez de spinners aislados, para no perder el layout ante respuestas lentas.
- **Sesión vencida**: con refresh fallido se limpian tokens y la app vuelve a `/login` (conservando el destino en `from`).
