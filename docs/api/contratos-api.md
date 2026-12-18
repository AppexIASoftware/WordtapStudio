---
title: Contratos de API consumidos por Studio
owner: TBD
sources:
  - src/services/api/**
verified: 4b890d3
status: current
---

# Contratos de API consumidos por Studio

La fuente de verdad de los contratos es la especificación Swagger generada en el repositorio **WordtapAPI** (`internal/interface/api/rest/routes/docs/swagger_spec.go`, servida por su propio router de documentación) — no se copia aquí para evitar una segunda copia que se desactualice.

Este panel consume esa API desde `src/services/api/`, un cliente por dominio. El inventario completo de archivos, dominios y endpoints principales está en el anexo de [Contenedores del sistema](../architecture/c4-containers.md#anexo-inventario-de-servicios-api) y el detalle por funcionalidad en el documento de cada sección (`Detalles técnicos`).

## Reglas

- Toda llamada usa `API_V1_URL` (derivada de `NEXT_PUBLIC_API_URL`) con token Bearer y refresh automático ante 401 (`client.ts`).
- Los DTOs compartidos del frontend viven en `src/services/api/types.ts`; si la API cambia un contrato, se actualizan primero los tipos y luego los servicios.
- Ningún contrato se documenta en Studio antes de existir en la API: el orden correcto es API → tipos/servicio web → pantalla.
