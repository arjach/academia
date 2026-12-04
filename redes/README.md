# Videos y carruseles de Instagram (Remotion)

Las piezas del primer mes (R01, C02, R03, R04, C05, R06, C08, R09, C11, R12) están en `src/piezas/`.
El calendario y los textos están en `publicaciones.json`.

## Renderizar

```bash
cd redes
npm install
npm run studio          # para mirarlas y ajustarlas
CHROME=/usr/bin/google-chrome node render.mjs        # todas
node render.mjs R03 C02                               # solo algunas
```

Los archivos quedan en `public/redes/` y se sirven desde la página (por ejemplo `/redes/R01.mp4`).
Instagram los descarga de ahí al publicar.

## Publicar

1. Las publicaciones viven en la tabla `publicaciones_ig` (migración 010).
2. En `/admin/redes` se mira cada pieza, se corrige el texto o la fecha y se aprueba.
3. El cron `/api/cron/redes` (todos los días a las 18, hora argentina) publica las aprobadas cuya fecha llegó.
   Solo se publica lo aprobado.

Variables en Vercel: `IG_ACCESS_TOKEN` (token de larga duración de la cuenta profesional) y, si hace falta, `IG_USER_ID`.
El token se renueva solo cada 20 días y queda guardado en `ajustes_privados`.

Para sumar una pieza nueva: crear la composición, registrarla en `src/Root.tsx`, agregarla a `publicaciones.json`,
renderizar e insertar la fila en `publicaciones_ig` (como en la migración 010).

## Música

`redes/musica/generar.py` sintetiza tres bases originales (estudio, energia, calido), sin derechos de terceros.
Después de renderizar un reel, la música se agrega con `sh redes/musica/mezclar.sh R04 energia`
(volver a renderizar el reel le saca la música: hay que mezclar de nuevo).
