# Academia Parábola — plataforma de ingreso (Matemática y Física)

Next.js 15 + Supabase + Mercado Pago. Incluye:

- `/diagnostico`: test gratis, se autocorrige, da el resultado por unidad y recomienda packs.
- `/tienda`: escalones (packs por unidad, simulacros, corrección, programa). Lo pagado se descuenta del programa (mínimo 50 % del precio).
- `/panel`: plan de estudio automático (según el diagnóstico y la fecha del examen), material comprado, último diagnóstico, entregas con devolución y clases en vivo.
- `/material/[unidad]`: unidad en Markdown con fórmulas LaTeX, solo con acceso.
- `/entregas/nueva`: el alumno sube foto o PDF (con el programa o una corrección comprada).
- `/clases`: clases individuales en vivo. El alumno compra una clase, elige un turno libre y el tema; le llega un mail con el link. Puede cancelar hasta 24 h antes.
- `/profe`: publicar turnos de clases individuales (con repetición semanal y link de Meet), ver quién reservó, y cola de entregas para corregir.
- `/admin`: ingresos, embudo, minutos de corrección por profe, precios y clases.

## Puesta en marcha

1. **Supabase:** crear proyecto, ir a SQL Editor y ejecutar `supabase/schema.sql` y después cada archivo de `supabase/migraciones/` en orden. En Authentication > URL Configuration, poner como Site URL la del sitio y agregar `https://www.academiaparabola.com.ar/auth/callback` a Redirect URLs.
2. **Mercado Pago:** en Tus integraciones, crear una aplicación (Checkout Pro). Copiar el Access Token (primero el de prueba). En Webhooks, configurar `https://www.academiaparabola.com.ar/api/webhooks/mp`, evento **Pagos**, y copiar la clave secreta.
3. **Vercel:** importar el repo y cargar las variables de `.env.example`. Dominio: `www.academiaparabola.com.ar` (el dominio sin www redirige ahí). En nic.ar, el dominio está delegado a `ns1.vercel-dns.com` y `ns2.vercel-dns.com`.
4. **Roles:** registrarse en el sitio y luego, en SQL Editor:
   `update profiles set rol = 'admin' where id = (select id from auth.users where email = 'tu@mail.com');`
   Lo mismo con `rol = 'profe'` para cada profesora.
5. **Precios:** se cargan en dólares y se cobran en pesos con la cotización del día (`DOLAR_TIPO`, por defecto oficial, de dolarapi.com), redondeados a $100. Si un producto no tiene USD o la API falla, se usa el precio fijo en pesos. Los de `schema.sql` son provisorios; se cambian desde `/admin`.
6. **Mails (opcional):** con una cuenta de [Resend](https://resend.com) y `RESEND_API_KEY` + `MAIL_FROM`, el alumno recibe un mail cuando se acredita su compra y cuando una profe corrige su entrega.
7. **Marca:** nombre, bajada y WhatsApp de contacto en `lib/marca.ts`.

Local: `cp .env.example .env.local`, completar y `npm install && npm run dev`.

## Contenido

**Material:** en el documento de material, menú Exportar → Markdown (todas las pestañas, o una por una). Después:

```
node scripts/importar-material.mjs <carpeta-o-archivos-exportados>
```

El script reconoce cada unidad por el nombre de la pestaña, la guarda en `content/unidades/` (M1 … F8 y SIM) y convierte las fórmulas al formato de la web. Al final avisa qué unidades faltan.

**Diagnóstico:** `content/diagnostico.json`, 24 preguntas de opción múltiple (unos 15 minutos), con 1 o 2 por unidad y una explicación para cada una. Al terminar, el alumno ve el resultado por unidad, las preguntas que erró con la explicación y los packs recomendados. Las profes deben revisarlas antes de publicar.
