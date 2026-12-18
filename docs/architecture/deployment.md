---
title: Despliegue de Wordtap Studio
owner: TBD
sources:
  - package.json
  - .github/workflows/ci.yml
  - .env.example
  - next.config.ts
verified: 4b890d3
status: current
---

# Despliegue de Wordtap Studio

## Qué es, en simple

Studio es una aplicación Next.js sin infraestructura como código en este repositorio: se construye con pnpm y se sirve con el servidor de producción de Next (`next start`). La verificación de calidad ocurre en CI antes de publicar.

## Cómo funciona, paso a paso

1. En cada push o pull request a `main`, GitHub Actions ejecuta el job `verify` (Node 22, pnpm 12.10.1): instalación con lockfile, typegen + TypeScript, ESLint y build.
2. El build de producción corre con `next build --webpack` (script `build` del `package.json`).
3. El servicio se inicia con `next start` (script `start`) escuchando el puerto configurado por la plataforma.
4. Las variables públicas se inyectan en tiempo de build: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STUDIO_URL` y `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (ver `operations/config.md`).

## Reglas de negocio

- Sin CI en verde (tipos, lint o build) no se despliega: el job `verify` es la puerta.
- Este repositorio no incluye un `Dockerfile` ni manifiestos de despliegue, y no define el destino ni el procedimiento de publicación.
- Las variables `NEXT_PUBLIC_*` quedan embebidas en el cliente al compilar: cambiar la URL de la API u OAuth exige reconstruir.

## Detalles técnicos

- Scripts (`package.json`): `dev` (`next dev`), `build` (`next build --webpack`), `start` (`next start`), `lint` (`eslint`).
- Dependencias clave: Next.js 16.4.6 y React 19.2.8 según `package.json` en el commit verificado.
- Configuración del framework en `next.config.ts`.
