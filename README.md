# Wordtap Studio

Wordtap Studio reúne la creación, la revisión y la gestión del contenido que los estudiantes usan en Wordtap. Es el portal web de docentes, moderadores y administradores, y se conecta a WordtapAPI.

**[Documentación técnica](docs/index.md)** · **[Preparación del entorno local](docs/operations/local-setup.md)** · **[Contratos de API](docs/api/contratos-api.md)**

## 🔧 Configuración del entorno

Para iniciar Studio, copie `.env.example` a `.env.local` en la raíz del proyecto y ajuste las variables de configuración.

El archivo `.env.example` contiene las variables públicas necesarias para el correcto funcionamiento de Studio en producción. Las variables `NEXT_PUBLIC_*` viajan incrustadas en el bundle del cliente al compilar con `pnpm build`.

### Variables de entorno públicas

| Variable | Para qué sirve | Valor de ejemplo |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL base de WordtapAPI; el cliente deriva `API_V1_URL` quitando el sufijo `/api/v1` | `http://localhost:8080` |
| `NEXT_PUBLIC_STUDIO_URL` | URL pública de Studio para OAuth y redirecciones | `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Client ID de Google Identity Services para el botón de ingreso | `your-google-client-id.apps.googleusercontent.com` |

Para iniciar sesión y probar los flujos completos, Studio necesita acceso a una instancia de WordtapAPI.

## Desarrollo local

1. **Instalar dependencias:**
   ```bash
   pnpm install --frozen-lockfile
   ```

2. **Servir en modo desarrollo:**
   ```bash
   pnpm dev
   ```

3. **Abrir [http://localhost:3000](http://localhost:3000) en el navegador.**