# Wordtap Studio

Wordtap Studio reúne la creación, la revisión y la gestión del contenido que los estudiantes usan en Wordtap. Es el portal web de docentes, moderadores y administradores, y se conecta a WordtapAPI.

**[Documentación técnica](docs/index.md)** · **[Preparación del entorno local](docs/operations/local-setup.md)** · **[Contratos de API](docs/api/contratos-api.md)**

![Editor de cursos: estructura de la lección, tarjetas pedagógicas y correcciones solicitadas](docs/assets/docente-admin.png)

## Qué puede hacer cada rol

- **Docencia:** crear cursos y lecciones, reutilizar recursos del Content Vault, gestionar aulas y seguir el progreso de los estudiantes. [Creador de cursos](docs/creador-de-cursos/creador-de-cursos.md)
- **Moderación:** auditar cambios de cursos, solicitar correcciones y atender reportes de contenido. [Cola de revisiones](docs/cola-de-revisiones/cola-de-revisiones.md)
- **Administración:** gestionar usuarios, roles y permisos, supervisar el catálogo y consultar indicadores de la plataforma. [Roles y permisos](docs/roles-permisos/roles-permisos.md)
- **Postulación docente:** consultar el estado de la solicitud y los datos de contacto institucional. [Acceso y roles](docs/auth/auth.md)

## Otras vistas de Studio

<details>
<summary>Simulador móvil de lecciones</summary>

![Vista previa de una lección dentro del editor, con el acceso simulado para un estudiante del plan gratuito](docs/assets/simulador-movil.png)

</details>

<details>
<summary>Aulas y cohortes</summary>

![Mapa de progresión de un aula con los cursos asignados y las estaciones de la ruta del estudiante](docs/assets/aulas-cohortes.png)

</details>

<details>
<summary>Content Vault</summary>

![Catálogo de vocabulario oficial con filtros, traducciones, pronunciación y ejemplos](docs/assets/content-vault.png)

</details>

<details>
<summary>Diseñador de minijuegos</summary>

![Diseñador de un juego global con selección de mecánica y vista previa de tiempo, vidas y recompensa](docs/assets/disenador-minijuegos.png)

</details>

<details>
<summary>Cola de revisiones</summary>

![Bandeja de moderación con solicitudes, estados y acciones de revisión](docs/assets/mod-admin.png)

</details>

<details>
<summary>Reportes de estudiantes</summary>

![Bandeja de incidencias de contenido con filtros por estado y acciones de resolución](docs/assets/reportes.png)

</details>

<details>
<summary>Panel de administración</summary>

![Panel de administración con indicadores de usuarios, cursos, aprobaciones y contenido](docs/assets/panel-admin.png)

</details>

<details>
<summary>Monetización y planes</summary>

![Panel de monetización con modalidades de acceso, configuración de precios y reparto de ingresos](docs/assets/monetizacion.png)

</details>

<details>
<summary>Tutor IA</summary>

![Configuración de las cuotas de mensajes y las capacidades de voz del Tutor IA por plan](docs/assets/tutor-ia.png)

</details>

<details>
<summary>Acceso institucional</summary>

![Pantalla de acceso institucional de Wordtap Studio](docs/assets/login.png)

</details>

## Desarrollo local

Usá la misma versión que CI: Node.js 22 y pnpm 12.10.1. Creá `.env.local` a partir de `.env.example` y completá las [variables de configuración](docs/operations/config.md). Para iniciar sesión y probar los flujos completos, Studio necesita acceso a una instancia de WordtapAPI.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

## Verificación

Para reproducir las comprobaciones de CI:

```bash
pnpm exec next typegen
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

## Estructura del código

Studio está desarrollado con Next.js (App Router), TypeScript y Tailwind CSS.

```text
src/
├── app/           # Rutas y diseños de página
├── components/    # Componentes compartidos
├── features/      # Módulos por dominio
├── hooks/         # Hooks compartidos: permisos, tema y parámetros de URL
├── lib/           # Utilidades comunes
├── services/api/  # Clientes HTTP y tipos de WordtapAPI
├── types/         # Declaraciones de tipos, como las de Google Identity Services
└── utils/         # Directorio reservado; actualmente solo contiene .gitkeep
```

Para seguir cómo se conectan Studio, la API y la app móvil, consultá el [diagrama de contenedores](docs/architecture/c4-containers.md). El [índice técnico](docs/index.md) reúne las reglas de negocio, los permisos, las decisiones de arquitectura y las guías de operación.
