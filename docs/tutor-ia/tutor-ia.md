---
title: Tutor IA: políticas de cupos por plan
owner: TBD
sources:
  - src/features/admin-tutor/**
verified: 4b890d3
status: current
---

# Tutor IA: políticas de cupos por plan

**Estado:** Vigente
**Para qué sirve:** Configura los cupos y capacidades del Tutor IA de la app según el acceso de cada estudiante (gratuito, prueba, comprador de curso, suscriptor).

## Qué es, en simple

Es el panel donde el administrador fija cuántos mensajes diarios puede enviar cada plan, si puede usar voz en vivo y voces personalizadas, y los límites globales de la plataforma.

## Cómo funciona, paso a paso

1. Cada nivel de acceso tiene su tarjeta: habilitado o no, mensajes diarios, voz en la nube, voz en vivo, voces personalizadas y máximo de caracteres por mensaje.
2. Los valores por defecto son: gratuito 5 mensajes/día sin voz en vivo ni personalización (400 caracteres); prueba 20/día con voz en vivo y personalización (800); comprador de curso 30/día (800); suscriptor 80/día (1000).
3. Las reglas globales fijan el historial de conversación, el tope diario global de turnos y de voz, y el modo de síntesis de voz (nube con respaldo local).
4. Al guardar, la app aplica la configuración: muestra el cupo vigente de la cuenta y bloquea o pausa el Tutor según corresponda.

## Reglas de negocio

- El cupo se renueva cada día; al agotarlo, el plan gratuito ofrece mejorar el plan y los planes pagos esperan la renovación.
- Si se alcanza el tope diario global, el Tutor muestra «Tutor en pausa temporal» para todas las cuentas.
- La voz en vivo y las voces/avatar personalizados dependen del nivel: el plan gratuito usa voz disponible según configuración, pero sin modo en vivo ni personalización por defecto.
- La velocidad de reproducción en la app alterna entre 1.0x y 0.8x y no depende de esta configuración.

## Dónde está implementado

| Capa | Archivo | Qué hace |
|---|---|---|
| Web | `src/features/admin-tutor/types.ts` | Niveles de acceso y forma de la política |
| Web | `src/features/admin-tutor/data/defaults.ts` | Valores por defecto por nivel y reglas globales |
| Web | `src/features/admin-tutor/components/tier-card.tsx` | Tarjeta de configuración de cada nivel |
| Web | `src/features/admin-tutor/components/global-rules-card.tsx` | Topes globales e historial |
| Web | `src/features/admin-tutor/views/tutor-view.tsx` | Vista principal del apartado |

## Uso por rol

### Administrador

- Único rol que configura las políticas del Tutor por nivel de acceso.

### Moderador y docente

- Sin acceso al panel; consumen la configuración ya aplicada en la app.

## Inventario funcional completo

- Tarjetas por nivel (gratuito, prueba, comprador de curso, suscriptor): habilitado, turnos diarios, voz en la nube, voz en vivo, voces personalizadas y caracteres máximos.
- Reglas globales: historial máximo de turnos, tope diario global de turnos y de voz, mejora diaria de respuestas y modo de síntesis.
- Ayudas campo por campo en las tarjetas (`help.ts`).
- Valores por defecto seguros al primer uso (`defaults.ts`).

## Detalles técnicos

- Ruta: `/admin/tutor`. Vista: `src/features/admin-tutor/views/tutor-view.tsx`.
- La política se persiste como configuración del sistema con la clave `tutor_policy_config`; los valores por defecto viven en `src/features/admin-tutor/data/defaults.ts`.
- La app consume el cupo resuelto por el backend (`GET /tutor/quota` en WordtapAPI): turnos restantes, reinicio diario, voz en vivo, voces personalizadas y máximo de caracteres.

## Diagramas

Decisión de cupo al enviar un mensaje:

```mermaid
flowchart TD
    A[Estudiante envía un mensaje] --> B{¿Nivel habilitado y turnos restantes hoy?}
    B -- No, nivel deshabilitado --> C[Aviso: activar suscripción]
    B -- No, cupo agotado --> D{¿Plan pago?}
    D -- Sí --> E[El cupo se renueva mañana]
    D -- No --> F[Ofrece mejorar el plan]
    B -- Sí --> G{¿Tope diario global alcanzado?}
    G -- Sí --> H[Tutor en pausa temporal hasta mañana]
    G -- No --> I[Responde el Tutor y descuenta 1 turno]
```

## Anexo: inventario completo de archivos

Todos los archivos del feature en el código fuente, agrupados por capa. Los ya descritos en el cuerpo se listan aquí como referencia completa.

### Vistas

- `features/admin-tutor/views/tutor-view.tsx` — vista principal de la sección.

### Componentes

- `features/admin-tutor/components/global-rules-card.tsx` — tarjeta.
- `features/admin-tutor/components/tier-card.tsx` — tarjeta.
- `features/admin-tutor/components/tier-grid.tsx` — grilla.

### Datos

- `features/admin-tutor/data/defaults.ts` — utilidad, tipos o datos de apoyo.
- `features/admin-tutor/data/help.ts` — utilidad, tipos o datos de apoyo.

### Raíz del feature

- `features/admin-tutor/types.ts` — tipos del dominio.

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: políticas por plan, topes diarios y globales. |
| 2026-12-18 | Actualizado: título técnico, detalles técnicos (rutas, servicios y endpoints) y formato profesional. |
| 2026-12-18 | Actualizado: anexo de inventario completo de archivos (vistas, componentes, hooks y utilidades) verificado contra el repositorio. |
| 2026-12-18 | Actualizado: uso separado por rol, inventario funcional completo desde el código fuente y formato Markdown normalizado. |
| 2026-12-18 | Actualizado: diagramas de flujo/estados y reglas ampliadas. |

## Anexo técnico (funcionalidad crítica: cupos del Tutor)

- La política se guarda como configuración única del sistema (`tutor_policy_config`) y el backend la aplica por nivel de acceso real de la cuenta al responder el cupo.
- La app consulta el cupo vigente (turnos restantes, habilitado, voz en vivo, voces personalizadas, máximo de caracteres, reinicio diario) y muestra los avisos de límite, nivel deshabilitado o pausa global según el código de error.
- Los valores de `defaults.ts` son valores por defecto del panel; la configuración guardada en producción puede diferir y es la que manda.
