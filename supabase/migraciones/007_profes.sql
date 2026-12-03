-- 007: más formatos con las profes: clase abierta gratis, grupos de estudio, maratón pre-examen,
-- entrevista de bienvenida y la cara de las profes (materia y videos cortos).

-- Nuevos tipos de producto.
alter table productos drop constraint if exists productos_tipo_check;
alter table productos add constraint productos_tipo_check
  check (tipo in ('pack','simulacros','plan','correccion','consultas','clase','programa','tutoria','grupo','maraton'));

-- Materia de cada profe, para mostrar quién explica cada unidad.
alter table profiles add column if not exists materia text check (materia in ('matematica', 'fisica', 'ambas'));
grant update (nombre, whatsapp, fecha_examen, solo_matematica, email_familia, foto_url, bio, materia) on profiles to authenticated;

-- ——— Clase abierta gratis ———
create table if not exists clases_abiertas (
  id uuid primary key default gen_random_uuid(),
  profe_id uuid not null references profiles on delete cascade default auth.uid(),
  titulo text not null,
  descripcion text,
  inicio timestamptz not null,
  duracion_min integer not null default 60,
  link text,
  grabacion text,
  created_at timestamptz not null default now()
);
alter table clases_abiertas enable row level security;

create table if not exists inscripciones_abiertas (
  id uuid primary key default gen_random_uuid(),
  clase_id uuid not null references clases_abiertas on delete cascade,
  email text not null,
  nombre text,
  whatsapp text,
  token uuid not null default gen_random_uuid(),
  recordado boolean not null default false,
  created_at timestamptz not null default now(),
  unique (clase_id, email)
);
alter table inscripciones_abiertas enable row level security;

-- ——— Grupos de estudio y maratón pre-examen ———
-- Cada grupo tiene su producto: comprarlo es inscribirse. El link de la clase solo lo ven los inscriptos.
create table if not exists grupos_estudio (
  id uuid primary key default gen_random_uuid(),
  profe_id uuid not null references profiles on delete cascade,
  tipo text not null default 'grupo' check (tipo in ('grupo', 'maraton')),
  nombre text not null,
  descripcion text,
  horario text not null,
  inicio date,
  fin date,
  cupo integer not null default 6,
  link text,
  producto_id text not null references productos on delete cascade,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);
alter table grupos_estudio enable row level security;

-- La maratón suma 10 consultas con foto.
create or replace function consultas_disponibles(uid uuid) returns integer
language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from compras c join productos p on p.id = c.producto_id
                 where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'programa')
      then greatest(0, 10 - (select count(*) from consultas where user_id = uid and created_at > now() - interval '7 days'))::int
    else greatest(0, 1
      + 5 * (select count(*) from compras c join productos p on p.id = c.producto_id
             where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'consultas')
      + 10 * (select count(*) from compras c join productos p on p.id = c.producto_id
              where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'maraton')
      - (select count(*) from consultas where user_id = uid))::int
  end;
$$;

-- ——— Entrevista de bienvenida (15 minutos, gratis con el programa) ———
alter table turnos add column if not exists tipo text not null default 'clase' check (tipo in ('clase', 'bienvenida'));

create or replace function public.tutorias_disponibles(uid uuid) returns integer
language sql stable security definer set search_path = public as $$
  select (select count(*) from compras c join productos p on p.id = c.producto_id
          where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'tutoria')::int
       - (select count(*) from turnos where alumno_id = uid and tipo = 'clase')::int;
$$;

create or replace function public.reservar_turno(turno uuid, tema_txt text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Tenés que iniciar sesión'; end if;
  if tutorias_disponibles(auth.uid()) < 1 then raise exception 'No tenés clases individuales disponibles'; end if;
  update turnos set alumno_id = auth.uid(), tema = left(tema_txt, 500), reservado_at = now()
   where id = turno and tipo = 'clase' and alumno_id is null and inicio > now() + interval '2 hours';
  if not found then raise exception 'Ese turno ya no está disponible'; end if;
end $$;

create or replace function public.reservar_bienvenida(turno uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Tenés que iniciar sesión'; end if;
  if not exists (select 1 from compras c join productos p on p.id = c.producto_id
                 where c.user_id = auth.uid() and c.estado = 'aprobada' and p.tipo = 'programa') then
    raise exception 'La entrevista de bienvenida viene con el programa completo';
  end if;
  if exists (select 1 from turnos where alumno_id = auth.uid() and tipo = 'bienvenida') then
    raise exception 'Ya reservaste tu entrevista';
  end if;
  update turnos set alumno_id = auth.uid(), tema = 'Entrevista de bienvenida', reservado_at = now()
   where id = turno and tipo = 'bienvenida' and alumno_id is null and inicio > now() + interval '1 hour';
  if not found then raise exception 'Ese horario ya no está disponible'; end if;
end $$;

-- ——— Videos cortos de las profes por unidad ———
create table if not exists videos_unidad (
  id uuid primary key default gen_random_uuid(),
  unidad text not null,
  profe_id uuid not null references profiles on delete cascade default auth.uid(),
  titulo text not null,
  url text not null,
  created_at timestamptz not null default now()
);
alter table videos_unidad enable row level security;
drop policy if exists "videos visibles" on videos_unidad;
create policy "videos visibles" on videos_unidad for select using (true);
drop policy if exists "staff sube videos" on videos_unidad;
create policy "staff sube videos" on videos_unidad for insert with check (es_staff() and profe_id = auth.uid());
drop policy if exists "staff borra videos" on videos_unidad;
create policy "staff borra videos" on videos_unidad for delete using (es_staff() and (profe_id = auth.uid() or es_admin()));

select 'ok' as migracion_007;
