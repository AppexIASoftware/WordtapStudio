---
title: Requerimientos no funcionales
owner: TBD
sources:
  - src/features/auth/hooks/use-idle-session-timeout.ts
  - src/components/ui/page-skeleton.tsx
  - .github/workflows/ci.yml
verified: 4b890d3
status: current
---

# Requerimientos no funcionales

Los objetivos cuantitativos de rendimiento no están definidos en este repositorio.

| Área | Exigencia verificable | Dónde |
|---|---|---|
| Sesión | Cierre automático tras 1 hora de inactividad, con revocación en el servidor | `src/features/auth/hooks/use-idle-session-timeout.ts` |
| Carga visual | Esqueletos de página/tarjetas en listas y dashboards; sin spinners aislados ni textos «Cargando…» | `src/components/ui/page-skeleton.tsx`, `*/components/skeleton.tsx` |
| Calidad | CI bloqueante: typegen + `tsc --noEmit`, ESLint y build en cada push/PR a `main` | `.github/workflows/ci.yml` |
| Mantenibilidad | Presupuesto de tamaño por archivo (~400 líneas; ideal 150–300) y vistas como orquestadores de layout | Convención del equipo (guía local de trabajo, no versionada en este repo) |
| Seguridad de sesión | Tokens con refresh ante 401, revocación al salir y guardas por rol en cliente (la autorización efectiva está en la API) | `src/services/api/client.ts`, `role-guard.tsx` |
| Accesibilidad | Controles con rol y etiqueta accesible en componentes interactivos (botones, switches, casillas) | `src/features/**` (convención del código) |
