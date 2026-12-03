# Academia — plataforma de ingreso (Matemática y Física)

Next.js 15 + Supabase + Mercado Pago. Incluye:

- `/diagnostico`: test gratis, se autocorrige, da el resultado por unidad y recomienda packs.
- `/tienda`: escalones (packs por unidad, simulacros, corrección, programa). Lo pagado se descuenta del programa (mínimo 50 % del precio).
- `/panel`: material comprado, último diagnóstico, entregas con devolución y clases en vivo.
- `/material/[unidad]`: unidad en Markdown con fórmulas LaTeX, solo con acceso.
- `/entregas/nueva`: el alumno sube foto o PDF (con el programa o una corrección comprada).
- `/profe`: cola de entregas pendientes y formulario de devolución.
- `/admin`: ingresos, embudo, minutos de corrección por profe, precios y clases.

## Puesta en marcha

1. **Supabase:** crear proyecto, ir a SQL Editor y ejecutar `supabase/schema.sql`. En Authentication > URL Configuration, poner como Site URL la del sitio y agregar `https://TU-SITIO/auth/callback` a Redirect URLs.
2. **Mercado Pago:** en Tus integraciones, crear una aplicación (Checkout Pro). Copiar el Access Token (primero el de prueba). En Webhooks, configurar `https://TU-SITIO/api/webhooks/mp`, evento **Pagos**, y copiar la clave secreta.
3. **Vercel:** importar el repo y cargar las variables de `.env.example`.
4. **Roles:** registrarse en el sitio y luego, en SQL Editor:
   `update profiles set rol = 'admin' where id = (select id from auth.users where email = 'tu@mail.com');`
   Lo mismo con `rol = 'profe'` para cada profesora.
5. **Precios:** los de `schema.sql` son provisorios; se cambian desde `/admin`.

Local: `cp .env.example .env.local`, completar y `npm install && npm run dev`.

## Contenido

- `content/unidades/M1.md … F8.md, SIM.md`: pegar cada unidad exportada a Markdown desde el documento de material. Fórmulas entre `$…$`.
- `content/diagnostico.json`: 16 preguntas de opción múltiple (una por unidad) para arrancar. Las profes deben revisarlas y ampliarlas con el test completo, en el mismo formato.
