-- 010: publicaciones de Instagram que se aprueban en /admin/redes y se publican solas.
-- Los archivos están en public/redes/ (se generan con redes/render.mjs).
-- Nada se publica sin que un admin apruebe la publicación.

create table if not exists publicaciones_ig (
  id text primary key,
  tipo text not null check (tipo in ('reel', 'carrusel')),
  titulo text not null,
  fecha timestamptz not null,
  caption text not null,
  primer_comentario text,
  medios text[] not null,
  estado text not null default 'borrador' check (estado in ('borrador', 'aprobada', 'publicando', 'publicada', 'error')),
  contenedor_id text,
  ig_media_id text,
  permalink text,
  error text,
  aprobada_at timestamptz,
  publicada_at timestamptz,
  created_at timestamptz not null default now()
);
alter table publicaciones_ig enable row level security;
drop policy if exists "admin ve publicaciones" on publicaciones_ig;
create policy "admin ve publicaciones" on publicaciones_ig for select using (es_admin());
drop policy if exists "admin edita publicaciones" on publicaciones_ig;
create policy "admin edita publicaciones" on publicaciones_ig for update using (es_admin()) with check (es_admin());

-- Ajustes que solo lee el servidor (por ejemplo, el token renovado de Instagram). Sin políticas: solo service role.
create table if not exists ajustes_privados (
  clave text primary key,
  valor text not null,
  updated_at timestamptz not null default now()
);
alter table ajustes_privados enable row level security;

insert into publicaciones_ig (id, tipo, titulo, fecha, caption, primer_comentario, medios) values
  ('R01', 'reel', 'Presentación: qué es Academia Parábola', '2026-12-07T18:00:00-03:00', 'Somos Academia Parábola: matemática y física para el ingreso a la universidad, con profes que corrigen tu trabajo de verdad.

Empezá por el diagnóstico gratis de 15 minutos y estudiá solo lo que te falta. Link en la bio.

#ingresouniversitario #bahiablanca #matematica #fisica #UNS #UTN', null, array['/redes/R01.mp4']),
  ('C02', 'carrusel', '¿Llegás bien al ingreso? 5 preguntas', '2026-12-09T18:00:00-03:00', '5 preguntas que aparecen en todos los ingresos. Contá cuántas sacaste en los comentarios (sin calculadora 👀).

Si querés saber exactamente qué te falta, el diagnóstico completo es gratis: link en la bio.

#ingresouniversitario #bahiablanca #matematica #fisica', 'Respuestas: 2B · 3B · 4A · 5C · 6B. ¿Cuántas sacaste?', array['/redes/C02-1.jpg', '/redes/C02-2.jpg', '/redes/C02-3.jpg', '/redes/C02-4.jpg', '/redes/C02-5.jpg', '/redes/C02-6.jpg']),
  ('R03', 'reel', 'El error más común: −3² no es 9', '2026-12-11T18:00:00-03:00', '¿Te pasó? Es uno de los errores que más puntos cuesta en el ingreso, y casi nunca es por no saber: es por apuro.

Es el día 1 de nuestro curso gratis por mail. Anotate desde la bio.

#ingresouniversitario #matematica #bahiablanca', null, array['/redes/R03.mp4']),
  ('R04', 'reel', '¿Se cae o se queda? Plano inclinado', '2026-12-14T18:00:00-03:00', '¿En qué ángulo el bloque empieza a caer?

En nuestro material, los ejercicios vienen con dibujos que se mueven: cambiás el ángulo y el rozamiento y mirás qué pasa antes de hacer una sola cuenta. Probalo gratis en el temario (link en la bio).

#fisica #ingresouniversitario #bahiablanca', null, array['/redes/R04.mp4']),
  ('C05', 'carrusel', '7 errores que hacen desaprobar el ingreso', '2026-12-16T18:00:00-03:00', 'Guardalo para repasar antes del examen. ¿Cuál te pasó?

Si querés uno por día con un ejercicio para probarte, anotate al curso gratis (link en la bio).

#ingresouniversitario #matematica #fisica #bahiablanca', null, array['/redes/C05-1.jpg', '/redes/C05-2.jpg', '/redes/C05-3.jpg', '/redes/C05-4.jpg', '/redes/C05-5.jpg', '/redes/C05-6.jpg', '/redes/C05-7.jpg', '/redes/C05-8.jpg', '/redes/C05-9.jpg']),
  ('R06', 'reel', 'Desafío: cálculo mental del ingreso', '2026-12-19T18:00:00-03:00', 'Desafío: jugá un minuto de cálculo mental del ingreso y dejá tu récord en los comentarios 👇

El juego está gratis en la página: link en la bio.

#ingresouniversitario #matematica #desafio', null, array['/redes/R06.mp4']),
  ('C08', 'carrusel', 'Qué entra en el ingreso de la UNS y de la UTN', '2026-12-23T18:00:00-03:00', 'Leímos los cuadernillos oficiales para que no estudies de más. Guardalo y compartilo con quien rinda con vos.

#UNS #UTN #ingresouniversitario #bahiablanca', null, array['/redes/C08-1.jpg', '/redes/C08-2.jpg', '/redes/C08-3.jpg', '/redes/C08-4.jpg', '/redes/C08-5.jpg', '/redes/C08-6.jpg']),
  ('R09', 'reel', '(a + b)² en un dibujo', '2026-12-26T18:00:00-03:00', 'El 2ab no sale de una regla para memorizar: sale de dibujar el cuadrado. Así explicamos en la academia.

Más errores como este, uno por día, en el curso gratis (link en la bio).

#matematica #ingresouniversitario', null, array['/redes/R09.mp4']),
  ('C11', 'carrusel', 'Plan de verano de 6 semanas', '2026-12-30T18:00:00-03:00', 'No hace falta encerrarse todo enero. Con 45 minutos bien usados por día llegás. Guardalo.

Tu plan exacto lo arma el diagnóstico gratis: link en la bio.

#ingresouniversitario #estudiar #bahiablanca', null, array['/redes/C11-1.jpg', '/redes/C11-2.jpg', '/redes/C11-3.jpg', '/redes/C11-4.jpg', '/redes/C11-5.jpg']),
  ('R12', 'reel', 'Desafío: embocá la pelota (tiro oblicuo)', '2027-01-02T18:00:00-03:00', 'Física del ingreso hecha juego: elegís velocidad y ángulo y la tenés que meter en el aro. ¿Cuál es tu mejor racha? Link en la bio.

#fisica #ingresouniversitario #desafio', null, array['/redes/R12.mp4'])
on conflict (id) do nothing;

select id, tipo, fecha, estado, array_length(medios, 1) as archivos from publicaciones_ig order by fecha;
