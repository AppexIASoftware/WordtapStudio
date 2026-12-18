---
title: Glosario de dominio
owner: TBD
sources:
  - src/features/**
  - src/services/api/types.ts
verified: 4b890d3
status: current
---

# Glosario de dominio

Una definición por término. Los demás documentos enlazan aquí en lugar de repetir definiciones.

| Término | Significado |
|---|---|
| Aula / cohorte | Grupo de estudiantes de un docente, unidos con código de invitación, con cursos asignados y meta semanal |
| Arquetipo | Tipo de minijuego (emparejar, ordenar letras, memoria, trivia, escucha); se define en `src/features/games/components/archetypes.ts` |
| Borrador (`draft`) | Estado editable de un curso; al publicar cambios sobre un curso publicado se trabaja sobre una copia borrador |
| Cola de revisiones | Bandeja de cursos enviados por docentes pendientes de dictamen |
| Curso de pago único | Curso de docente que se compra una vez en PayPal (precio en soles, referencia en dólares) y queda permanente, sin renovación |
| Dictamen | Decisión del revisor sobre un curso: aprobado, cambios pedidos (con observaciones) o rechazado (con motivo) |
| Paywall | Pantalla de pago/bloqueo que aparece al abrir contenido Pro o un curso de pago sin acceso |
| Postulación | Solicitud docente (`candidate`) en revisión hasta su aprobación como `instructor` |
| Repaso SM-2 | Programación de repasos por palabra según aciertos y errores; marca palabras dominadas o por reforzar |
| Suscripción WordTap Pro | Plan mensual con acceso completo; puede iniciar con prueba gratuita validada por PayPal sin cobro el primer día |
| Término oficial | Ítem del Vault creado por la plataforma (`created_by` vacío), reutilizable por todos los docentes |
| Término privado | Ítem del Vault propiedad de un docente; solo él lo ve y lo importa a sus cursos |
| Vocabulario por reforzar | Palabras con fallos frecuentes que el sistema sugiere repasar antes que el resto |

## Historial

| Fecha | Cambio |
|---|---|
| 2026-12-18 | Creado: glosario inicial de dominio. |
