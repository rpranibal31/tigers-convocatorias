# Tigers · Convocatorias

Sistema para que los apoderados confirmen su participación en competencias y actividades, y para que el cuerpo técnico vea quién va, quién no va y quién falta por responder. Desde el panel también se pueden mandar recordatorios por WhatsApp y llevar el control de las cuotas.

Usa el mismo stack que **tigershockey.cl**: Vite, React 19, Tailwind CSS v4 y React Router. También copia sus colores y tipografías (DM Sans y Barlow Condensed).

## Probarlo en VS Code (modo demo, sin configurar nada)

```bash
npm install
npm run dev
```

Abre http://localhost:5173. Mientras no exista un archivo `.env`, la app funciona en **modo demo**, con jugadores y convocatorias de prueba guardados en tu navegador.

- `/convocatorias`: lista de convocatorias abiertas (lo que ven los apoderados).
- `/convocatorias/:id`: página para confirmar, que es el link que se manda por WhatsApp.
- `/panel`: panel del entrenador. En modo demo acepta cualquier correo y contraseña.

Para volver a los datos de prueba iniciales, ejecuta esto en la consola del navegador: `localStorage.removeItem('tigers-demo')`.

## Conectar la base de datos real (Supabase, plan gratis)

1. Crea un proyecto en https://supabase.com (región São Paulo).
2. En `supabase/schema.sql`, cambia el correo de la última línea por el del entrenador. Luego pega el archivo completo en **SQL Editor** y presiona **Run**.
3. En **Authentication > Users > Add user**, crea ese usuario con su contraseña y marca *Auto Confirm User*. Después desactiva *Allow new users to sign up* en **Authentication > Sign In / Providers**.
4. Copia `.env.example` como `.env` y pega la **Project URL** y la clave **anon public** que aparecen en **Project Settings > API**.
5. Ejecuta `npm run dev` y la app ya estará usando Supabase.

Para agregar más administradores, crea su usuario igual que en el paso 3 y ejecuta:
`insert into admins (email) values (lower('otro@correo.cl'));`

## Estructura

```
src/
  config.js                  ← nombre, categorías, datos de transferencia, logo
  index.css                  ← paleta Tigers y clases reutilizables (btn-primario, tarjeta, eyebrow…)
  lib/api.js                 ← TODAS las llamadas a datos (Supabase o demo)
  lib/demo.js                ← datos de prueba del modo demo
  lib/formato.js             ← fechas, pesos, links y mensajes de WhatsApp
  components/Layout.jsx      ← header y footer estilo tigershockey.cl
  components/ui.jsx          ← piezas pequeñas (Aviso, Encabezado, Conteos…)
  pages/ListaConvocatorias.jsx
  pages/Responder.jsx        ← formulario del apoderado
  pages/panel/               ← Panel, Login, ConvocatoriasAdmin, DetalleConvocatoria, Jugadores
supabase/schema.sql          ← tablas, seguridad y funciones
```

## Seguridad

- Los apoderados nunca leen la tabla `jugadores`, porque tiene los teléfonos. Solo usan dos funciones que devuelven nombres y guardan respuestas.
- Solo los correos que están en la tabla `admins` pueden ver o editar datos desde el panel.
- La clave `anon public` puede ir en el frontend sin problema. **Nunca** uses la `service_role`.

## Publicar

- **Demo en GitHub Pages (actual):** cada `git push` a `main` publica solo la app (ver `.github/workflows/deploy.yml`). La demo funciona en modo demo: cada navegador tiene su propia copia de los datos.

- `npm run build` genera la carpeta `dist/`, que se puede subir a Cloudflare Pages, Netlify o Vercel (todos tienen plan gratis).
- El archivo `public/_redirects` hace que las rutas como `/convocatorias/123` funcionen al recargar la página.
- Para integrarlo al sitio principal, se copian `src/pages`, `src/lib` y `src/components/ui.jsx`, y se agregan las rutas al router del sitio. Las clases de `index.css` van dentro del CSS del sitio.

## Ideas para seguir

- Pasar lista en los entrenamientos (asistencia real).
- Exportar las respuestas a Excel.
- Historial de cuotas por jugador.
- Avisos oficiales sin necesidad de confirmación.
