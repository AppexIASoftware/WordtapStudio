---
title: Despliegue y reversión
owner: TBD
sources:
  - .github/workflows/ci.yml
  - package.json
verified: 4b890d3
status: current
---

# Despliegue y reversión

El detalle de construcción está en [Despliegue de Wordtap Studio](../architecture/deployment.md). Este documento cubre solo la salida segura ante un problema.

## Despliegue

1. Fusionar a `main` solo con el job `verify` de CI en verde (tipos, lint y build).
2. Construir el artefacto de producción con `pnpm build` en el entorno objetivo, con las variables `NEXT_PUBLIC_*` del entorno ya definidas (se embeben en el bundle).
3. Iniciar el servicio con `pnpm start` y verificar el acceso a `/login` y un ingreso de prueba por rol.

## Reversión

1. Si el despliegue falla o degrada el servicio, volver al artefacto anterior conocido bueno (el build del commit previo en verde).
2. Si el defecto está en el código y no en el entorno, revertir el commit en `main` y repetir el paso 1 del despliegue; CI debe quedar verde antes de publicar la reversión.
3. Verificar de nuevo el ingreso por rol y la carga del catálogo antes de cerrar el incidente.
