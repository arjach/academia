-- 003: acompañamiento. Profe asignada, actividad, progreso, cuaderno de errores,
-- check-ins semanales, devolución por audio, puntajes e informe a la familia.
-- Se puede ejecutar más de una vez.

-- Perfiles --------------------------------------------------------------
alter table profiles add column if not exists profe_id uuid references profiles on delete set null;
alter table profiles add column if not exists foto_url text;
alter table profiles add column if not exists bio text;
alter table profiles add column if not exists email_familia text;
alter table profiles add column if not exists ultima_actividad timestamptz;
alter table profiles add column if not exists avisado_inactivo_at timestamptz;
grant update (nombre, whatsapp, fecha_examen, solo_matematica, email_familia, foto_url, bio) on profiles to authenticated;

-- Unidades que el alumno marcó como terminadas ----------------------------
create table if not exists progreso (
  user_id uuid not null references profiles on delete cascade default auth.uid(),
  unidad text not null,
  completada_at timestamptz not null default now(),
  primary key (user_id, unidad)
);
alter table progreso enable row level security;
drop policy if exists "progreso propio" on progreso;
drop policy if exists "progreso staff" on progreso;
create policy "progreso propio" on progreso for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "progreso staff" on progreso for select using (es_staff());

-- Cuaderno de errores (lo carga la profe al corregir) ----------------------
create table if not exists errores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  entrega_id uuid references entregas on delete cascade,
  unidad text,
  texto text not null,
  repasado boolean not null default false,
  created_at timestamptz not null default now()
);
alter table errores enable row level security;
drop policy if exists "errores ver" on errores;
drop policy if exists "errores staff crea" on errores;
drop policy if exists "errores marcar" on errores;
create policy "errores ver" on errores for select using (user_id = auth.uid() or es_staff());
create policy "errores staff crea" on errores for insert with check (es_staff());
create policy "errores marcar" on errores for update using (user_id = auth.uid() or es_staff());
revoke update on errores from authenticated;
grant update (repasado) on errores to authenticated;

-- Check-in semanal: cómo le fue al alumno ----------------------------------
create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade default auth.uid(),
  respuesta text not null check (respuesta in ('bien', 'mas_o_menos', 'trabado')),
  comentario text,
  created_at timestamptz not null default now()
);
alter table checkins enable row level security;
drop policy if exists "checkin propio" on checkins;
drop policy if exists "checkin ver" on checkins;
create policy "checkin propio" on checkins for insert with check (user_id = auth.uid());
create policy "checkin ver" on checkins for select using (user_id = auth.uid() or es_staff());

-- Correcciones: audio y puntaje --------------------------------------------
alter table correcciones add column if not exists audio_path text;
alter table correcciones add column if not exists puntaje numeric(4,1) check (puntaje is null or (puntaje >= 0 and puntaje <= 10));

-- Archivos: audios de devolución (privado) y fotos de las profes (público) --
insert into storage.buckets (id, name, public) values ('audios', 'audios', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true) on conflict (id) do nothing;
drop policy if exists "audios staff sube" on storage.objects;
drop policy if exists "audios ver" on storage.objects;
drop policy if exists "fotos staff sube" on storage.objects;
drop policy if exists "fotos staff reemplaza" on storage.objects;
create policy "audios staff sube" on storage.objects for insert with check (bucket_id = 'audios' and es_staff());
create policy "audios ver" on storage.objects for select
  using (bucket_id = 'audios' and ((storage.foldername(name))[1] = auth.uid()::text or es_staff()));
create policy "fotos staff sube" on storage.objects for insert
  with check (bucket_id = 'fotos' and es_staff() and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos staff reemplaza" on storage.objects for update
  using (bucket_id = 'fotos' and es_staff() and (storage.foldername(name))[1] = auth.uid()::text);
