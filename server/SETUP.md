# Server edition · Instalación del servidor

Use a dedicated free Supabase project. Run [schema.sql](schema.sql) in its SQL editor. Enable Google and GitHub in Auth with the provider callback shown in Supabase. Allow the exact app URLs, including the trailing slash, for local development and production. Use a dedicated browser origin for authenticated production sessions.

En un proyecto gratuito de Supabase, ejecuta [schema.sql](schema.sql) y activa Google y GitHub en Auth. Registra en cada proveedor la URL de retorno de Supabase. Autoriza las direcciones exactas de la aplicación local y publicada, incluida la barra final. Usa un origen exclusivo para las sesiones de producción.

| Server environment · Variables privadas del servidor | Value · Valor |
|---|---|
| SUPABASE_URL | Project URL |
| SUPABASE_ANON_KEY | Legacy anon JWT |
| SUPABASE_SERVICE_ROLE_KEY | Server-only service role JWT for quota reservations |
| CF_ACCOUNT_ID, CF_API_TOKEN | Cloudflare account ID and Workers AI token |
| CF_MODEL | Optional model slug, defaults to `@cf/meta/llama-3.3-70b-instruct-fp8-fast` |
| TAVILY_API_KEY | Free search key |
| WEB_ORIGINS | Comma-separated origins, e.g. `http://localhost:5173` |

Keep secrets in the backend environment. Never prefix a secret with VITE_. Use free plans with automatic refills disabled. Verify current quotas and billing before opening access. Ten basic searches a day means at most 310 per 31-day month. Measure actual model usage independently.

Guarda las claves privadas en el servidor. Usa los planes gratuitos sin recarga automática. Comprueba las cuotas y la facturación antes de publicar. Diez búsquedas básicas al día equivalen a 310 como máximo en 31 días. Mide por separado el consumo del modelo.

From the repository root with Python 3.11+ in a virtual environment / Desde la raíz en un entorno virtual:

```sh
python -m pip install -r server/requirements.txt
python -m unittest server.test_research
python -m uvicorn server.main:app --port 8000
```

Render Free build command: `pip install -r server/requirements.txt`. Start: `uvicorn server.main:app --host 0.0.0.0 --port $PORT`. Health: `/api/health`. The tests use mock providers. Verify a live bilingual query, daily cap, cancellation and account isolation before release.

En otra terminal ejecuta `npm ci` y `npm run dev`. Para el cliente, configura solo las tres variables públicas indicadas abajo. Antes de publicar prueba ambos idiomas, el límite diario, la cancelación y el aislamiento entre cuentas. Las pruebas automáticas simulan a los proveedores.

| Public build variables · Variables públicas | Value · Valor |
|---|---|
| VITE_API_URL | HTTPS API origin in production, omit for Vite dev proxy |
| VITE_SUPABASE_URL | Same project URL |
| VITE_SUPABASE_ANON_KEY | Same public anon key |

Run `npm run build` after changes. To restore the public preview, clear all three build variables and rebuild. Para restaurar la vista previa elimina las tres variables y vuelve a compilar.
