---
title: Monetización: planes, ingresos y liquidaciones (administrador)
owner: TBD
sources:
  - src/features/admin-monetization/**
  - src/services/api/monetization.ts
verified: 4b890d3
status: current
---

# Monetización: planes, ingresos y liquidaciones (administrador)

**Estado:** Vigente
**Para qué sirve:** Configura planes, precios y pasarelas de pago de la plataforma y registra las liquidaciones a docentes.

## Qué es, en simple

Es el centro de ingresos de Wordtap Studio: define cuánto cuesta la suscripción WordTap Pro, qué incluye cada nivel de acceso, cómo se reparte el ingreso con el docente autor y cuándo se le liquida.

## Cómo funciona, paso a paso

1. En **Planes & Paywalls** se fijan los niveles de acceso (gratuito, prueba, cursos comprados, suscripción) y el reparto de ingresos del curso.
2. La pestaña de publicidad controla frecuencia de anuncios, banners y videos recompensados según el plan del estudiante.
3. **Ingresos & Liquidaciones** resume suscripciones y compras por periodo y registra liquidaciones manuales a docentes.
4. Al registrar una liquidación se genera el comprobante con el periodo, el monto y el estado del pago al docente.

## Reglas de negocio

- Todo pago de la app se procesa con PayPal; la tarifa visible (soles y referencia en dólares) sale de la configuración vigente al momento de la compra.
- La prueba gratuita valida el método de pago sin cobro el primer día; el primer cobro ocurre al vencer el período de prueba si no se cancela.
- Un curso de docente de pago único no tiene renovaciones: el acceso comprado es permanente e independiente de la suscripción.
- Las liquidaciones manuales requieren confirmación con el detalle del periodo y el monto antes de registrarse.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-monetization/components/plans-tab.tsx` | Planes y paywalls |
| Web | `src/features/admin-monetization/components/plan-tiers-grid.tsx` | Niveles de acceso |
| Web | `src/features/admin-monetization/components/revenue-split-box.tsx` | Reparto de ingresos |
| Web | `src/features/admin-monetization/components/admob-tab.tsx` | Publicidad por plan |
| Web | `src/features/admin-monetization/components/earnings-tab.tsx` | Ingresos y compras |
| Web | `src/features/admin-monetization/components/settle-payout-modal.tsx` | Registro de liquidación a docente |
| Web | `src/features/admin-monetization/components/gateways-section.tsx` | Pasarelas de pago activas |

## Uso por rol

### Administrador

- Configura planes, paywalls, publicidad, pasarelas y liquidaciones de todos los docentes.

### Docente

- Solo consulta sus ingresos (ver `docente.md`).

### Moderador

- Sin acceso a este apartado.

## Inventario funcional completo

- Pestañas de planes (niveles y precios), publicidad (AdMob: frecuencia, banners, videos recompensados) e ingresos.
- Reparto de ingresos entre plataforma y docente autor (`revenue-split-box.tsx`).
- Tabla de compras directas por curso y pagos de suscripción.
- Liquidaciones: detalle por docente, registro manual con modal y estado del pago.
- Helpers de pago y formato (`payments-helpers.ts`) y datos base del panel (`monetization-data.ts`).

## Detalles técnicos

- Ruta: `/admin/monetization`. Vista: `src/features/admin-monetization/views/monetization-view.tsx`.
- Servicio `src/services/api/monetization.ts`: `GET /admin/monetization/overview`, `GET /admin/monetization/payments` y liquidaciones `POST /admin/monetization/orders/{orderId}/settle` y `POST /admin/monetization/teachers/{teacherId}/settle`.
- El detalle financiero por docente vive en `teacher-finance-detail-view.tsx`.

## Diagramas

Compra con PayPal (suscripción o curso):

```mermaid
sequenceDiagram
    participant E as Estudiante (app)
    participant P as Pantalla de pago
    participant PP as PayPal
    participant A as WordtapAPI
    E->>P: Revisa el recibo (S/ y referencia USD)
    P->>PP: Abre la autorización oficial
    PP-->>E: Usuario aprueba en PayPal
    E->>P: Vuelve a la app
    P->>A: Confirma la operación
    A-->>P: Acceso habilitado (suscripción o curso permanente)
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/admin-monetization/views/monetization-view.tsx` — vista principal de la sección.
- `features/admin-monetization/views/teacher-finance-detail-view.tsx` — vista principal de la sección.
- `features/admin-monetization/views/teacher-monetization-view.tsx` — vista principal de la sección.

### Componentes

- `features/admin-monetization/components/admob-tab.tsx` — pestaña.
- `features/admin-monetization/components/course-purchases-table.tsx` — tabla de datos.
- `features/admin-monetization/components/earnings-tab.tsx` — pestaña.
- `features/admin-monetization/components/gateways-section.tsx` — componente: gateways section.
- `features/admin-monetization/components/monetization-header.tsx` — encabezado.
- `features/admin-monetization/components/plan-tiers-grid.tsx` — grilla.
- `features/admin-monetization/components/plans-tab.tsx` — pestaña.
- `features/admin-monetization/components/revenue-split-box.tsx` — componente: revenue split box.
- `features/admin-monetization/components/settle-payout-modal.tsx` — modal de gestión/confirmación.
- `features/admin-monetization/components/teacher-published-courses-table.tsx` — tabla de datos.
- `features/admin-monetization/components/teacher-settlements-section.tsx` — componente: teacher settlements section.

### Utilidades

- `features/admin-monetization/utils/payments-helpers.ts` — utilidad, tipos o datos de apoyo.

### Datos

- `features/admin-monetization/data/monetization-data.ts` — utilidad, tipos o datos de apoyo.

### Raíz del feature

- `features/admin-monetization/types.ts` — tipos del dominio.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: planes, publicidad, ingresos y liquidaciones. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |

## Anexo técnico (funcionalidad crítica: pagos)

- Método único de cobro en la app: PayPal. La pantalla de pago muestra el precio en soles y la referencia en dólares con la tasa de cambio configurada; el monto final lo confirma PayPal.
- Suscripción: la prueba gratuita se valida sin cobro el primer día y el cobro periódico se autoriza en PayPal; al volver a la app, la confirmación puede completarse con el botón «Ya completé el pago en PayPal».
- Curso de docente: pago único en PayPal, sin renovaciones; el acceso queda permanente tras la confirmación registrada por el backend.
- Errores: si el pago no se confirma en el servidor, el acceso no se habilita. Las liquidaciones a docentes se registran como operación manual confirmada, con periodo y monto.
- Base de datos: este repositorio es solo el panel de configuración; los cargos, suscripciones y liquidaciones viven en WordtapAPI y se documentan en su repositorio.
