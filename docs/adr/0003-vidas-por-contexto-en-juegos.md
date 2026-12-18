---
title: 0003 — Vidas por contexto en los minijuegos
owner: TBD
sources:
  - src/features/games/components/game-creation-workspace.tsx
  - src/services/api/games.ts
  - src/services/api/lesson-games.ts
verified: 4b890d3
status: current
---

# 0003. Vidas por contexto en los minijuegos

- **Estado:** aceptado
- **Fecha:** 2026-12-18
- **Decisores:** equipo Wordtap (arquitectura del proyecto; evidencia en el código citado)
- **Afecta a:** Minijuegos (catálogo global, práctica de lección y desafíos del aula)

## Contexto

Un mismo estudiante juega en tres superficies distintas: la Ruta de Juegos global, la práctica dentro de una lección y los desafíos que su docente asigna al aula. Studio configura por juego sus errores permitidos, tiempo y recompensa; la app necesita un saldo de vidas coherente que no se pueda manipular desde el cliente ni se mezcle entre superficies.

Hechos actuales: cada juego registra `allowed_mistakes` (0 = «sin margen de error»); la app consulta un saldo autoritativo por contexto y descuenta vidas en el servidor; las estrellas dependen de los errores (hasta 1: 3; hasta 3: 2; hasta 5: 1) y el saldo diario se renueva con fecha de reinicio calculada en el servidor.

## Decisión

El saldo de vidas será **autoritativo en el servidor y separado por contexto** (`global`, `course`, `classroom`): cada error descuenta una vida del contexto correspondiente de forma atómica, la partida configurada en Studio aporta sus corazones permitidos y, al agotarse el saldo diario, la app muestra la derrota con la fecha de renovación. Las sesiones de repaso sin límite configurado usan un grupo temporal de 3 vidas en el cliente.

## Alternativas consideradas

| Opción | Por qué perdió |
|---|---|
| Vidas locales por juego, sin servidor | Manipulables desde el cliente (recargar la app restauraría vidas) e inconsistentes entre dispositivos |
| Un único saldo global para todo | Mezcla superficies con dueños distintos (plataforma vs. docente) y rompe el contexto pedagógico del aula y del curso |

## Consecuencias

- **Bueno:** el saldo es el mismo en cualquier dispositivo; el docente conserva el control de dificultad por juego; la renovación diaria es auditable en el servidor.
- **Malo:** cada error es una escritura en la base (costo operativo asumido) y la app depende de la respuesta del servidor para mostrar el saldo exacto.
- **Seguimientos:** documentar el saldo y las estrellas en `minijuegos` y en el manual de la app; cualquier contexto nuevo de juego debe declarar su propio saldo antes de publicarse.

## Verificación

- Configuración Studio por juego: `allowed_mistakes`, `time_limit_seconds`, `reward_xp` en `src/services/api/games.ts` y en el diseñador (`game-creation-workspace.tsx`).
- Enlace al procedimiento de partida completo en el documento principal de Minijuegos y en el manual de la app.
