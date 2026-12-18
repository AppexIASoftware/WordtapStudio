---
title: Contexto del sistema (C4 nivel 1)
owner: TBD
sources:
  - src/app/**
  - src/services/api/**
  - src/features/auth/**
verified: 4b890d3
status: current
---

# Contexto del sistema

Wordtap es una plataforma de enseñanza de inglés: los docentes crean cursos, lecciones y juegos en Wordtap Studio; los estudiantes los consumen en la app móvil. Esta documentación cubre el repositorio **WordtapStudio** (panel web de administración, moderación y docencia).

```mermaid
flowchart LR
    stu(["Estudiante<br/>Usa la app móvil"])
    tea(["Docente<br/>Crea cursos y aulas en Studio"])
    mod(["Moderador<br/>Audita calidad en Studio"])
    adm(["Administrador<br/>Gobierna la plataforma en Studio"])
    sys["<b>Plataforma Wordtap</b><br/>Studio web + app móvil + API"]
    goo["Google Identity<br/>(ingreso con cuenta de Google)"]
    pay["PayPal<br/>(cobros y suscripciones)"]
    stu -->|"Estudia, juega, se suscribe"| sys
    tea -->|"Crea contenido y cobra cursos"| sys
    mod -->|"Revisa y aprueba"| sys
    adm -->|"Configura planes, políticas y permisos"| sys
    sys -->|"Valida el token de Google (HTTPS)"| goo
    sys -->|"Autoriza pagos y suscripciones (HTTPS)"| pay
```

| Actor o sistema | Rol | Integración | Owner |
|---|---|---|---|
| Estudiante | Consume cursos, juegos, aulas y Tutor IA en la app | App móvil (repo Wordtap) | TBD |
| Docente | Crea cursos, vocabulario, juegos y aulas | Studio web | TBD |
| Moderador | Audita calidad, aprueba cursos, atiende reportes | Studio web | TBD |
| Administrador | Gobierno total: roles, planes, políticas, auditoría | Studio web | TBD |
| Google Identity | Identidad para el ingreso (`/auth/google`) | Script GSI + HTTPS | — |
| PayPal | Cobros de suscripción y cursos de pago único | Flujo oficial de aprobación | — |
