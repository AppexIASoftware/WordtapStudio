---
title: Preparación del entorno local
owner: TBD
sources:
  - package.json
  - .env.example
  - .github/workflows/ci.yml
verified: 4b890d3
status: current
---

# Preparación del entorno local

## Qué es, en simple

Cómo levantar Wordtap Studio en una máquina de desarrollo y qué comandos replican la verificación de CI.

## Cómo funciona, paso a paso

1. Instalar dependencias con pnpm (versión fijada en CI: 12.10.1; Node 22): `pnpm install --frozen-lockfile`.
2. Crear `.env.local` desde `.env.example` y completar las tres variables públicas (ver `config.md`).
3. Levantar desarrollo con `pnpm dev` (`next dev`) y abrir la URL local de Studio.
4. Antes de entregar cambios, correr la misma puerta que CI: typegen + tipos, lint y build.

## Comandos verificados

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo de Next.js |
| `pnpm build` | Build de producción (`next build --webpack`) |
| `pnpm start` | Sirve el build de producción |
| `pnpm lint` | ESLint del repo |
| `pnpm exec next typegen && pnpm exec tsc --noEmit` | Genera tipos de rutas y chequea TypeScript (paso exacto de CI) |

## Detalles técnicos

- La API local por defecto es `http://localhost:8080` (`NEXT_PUBLIC_API_URL`); sin API disponible, el ingreso con Google falla en la verificación del token.
- El documento de referencia del framework vive en `node_modules/next/dist/docs/` de esta instalación; debe consultarse antes de cambiar comportamiento del framework.
