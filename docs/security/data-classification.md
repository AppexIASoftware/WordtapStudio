---
title: Clasificación de datos
owner: TBD
sources:
  - src/services/api/client.ts
  - src/features/auth/**
  - src/features/admin-students/**
  - src/features/classrooms/**
verified: 4b890d3
status: current
---

# Clasificación de datos

## Qué es, en simple

Qué tipo de información maneja Studio, dónde vive y qué cuidado exige. El panel no procesa tarjetas: los cobros ocurren en PayPal y la API guarda solo referencias y estados.

| Dato | Ejemplos | Dónde vive | Cuidado |
|---|---|---|---|
| Credenciales de sesión | Token de acceso y de refresco | `localStorage` del navegador (`client.ts`) + revocación en API | Nunca en capturas ni en documentación; se limpian al salir o por inactividad |
| Datos personales de staff | Nombre, correo, rol, foto de Google | API (perfil) y memoria del cliente | No publicar en manuales; las capturas de documentación van difuminadas |
| Datos de estudiantes | Progreso, vocabulario, diagnóstico SM-2, correo | API (WordtapAPI) | Acceso solo por rol/permiso; el docente ve solo sus cohortes |
| Códigos de aula | Código alfanumérico de invitación (formato de ejemplo en la UI) | API | No compartir en documentación ni capturas públicas |
| Datos de pago | Montos, órdenes, liquidaciones (sin números de tarjeta) | API + PayPal (externo) | La confirmación válida es la del servidor; montos visibles solo a admin/docente dueño |
| Documentos legales | Versiones aceptadas por usuario y fecha | API | Trazabilidad por versión; no editar aceptaciones históricas |

## Reglas

- Studio no almacena contraseñas: Google autentica y la API emite la sesión.
- Los tokens existen para poder operar el panel y se invalidan al cerrar sesión o cumplir la inactividad de 1 hora.
- Las capturas para manuales difuminan nombres, correos y códigos de aula (ver guía de capturas del proyecto).
