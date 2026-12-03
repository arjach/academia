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

**Material:** en el documento de material, menú Exportar → Markdown (todas las pestañas, o una por una). Después:

```
node scripts/importar-material.mjs <carpeta-o-archivos-exportados>
```

El script reconoce cada unidad por el nombre de la pestaña, la guarda en `content/unidades/` (M1 … F8 y SIM) y convierte las fórmulas al formato de la web. Al final avisa qué unidades faltan.

**Diagnóstico:** `content/diagnostico.json`, 24 preguntas de opción múltiple (unos 15 minutos), con 1 o 2 por unidad y una explicación para cada una. Al terminar, el alumno ve el resultado por unidad, las preguntas que erró con la explicación y los packs recomendados. Las profes deben revisarlas antes de publicar.
