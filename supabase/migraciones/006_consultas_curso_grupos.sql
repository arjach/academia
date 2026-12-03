-- 006: consultas con foto, mini curso gratis por mail y descuentos para grupos y colegios.

-- ——— Consultas con foto ———
-- Cada alumno registrado tiene 1 consulta de regalo. Los packs suman 5. El programa completo da 10 por semana.
insert into productos (id, nombre, descripcion, tipo, unidades, precio_ars, precio_usd, orden)
values ('consultas-5', 'Pack de 5 consultas con foto', 'Sacale una foto al ejercicio donde te trabaste y una profe te responde por escrito o por audio en menos de 24 horas.', 'consultas', '{}', 6600, 4, 38)
on conflict (id) do nothing;

create table if not exists consultas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade default auth.uid(),
  unidad text,
  texto text not null,
  foto_path text,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'respondida')),
  profe_id uuid references profiles on delete set null,
  respuesta text,
  audio_path text,
  minutos integer,
  created_at timestamptz not null default now(),
  respondida_at timestamptz
);
create index if not exists consultas_pendientes on consultas (estado, created_at);

create or replace function consultas_disponibles(uid uuid) returns integer
language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from compras c join productos p on p.id = c.producto_id
                 where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'programa')
      then greatest(0, 10 - (select count(*) from consultas where user_id = uid and created_at > now() - interval '7 days'))::int
    else greatest(0, 1 + 5 * (select count(*) from compras c join productos p on p.id = c.producto_id
                              where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'consultas')
                    - (select count(*) from consultas where user_id = uid))::int
  end;
$$;

alter table consultas enable row level security;
drop policy if exists "consultas propias o staff" on consultas;
create policy "consultas propias o staff" on consultas for select using (user_id = auth.uid() or es_staff());
drop policy if exists "alumno consulta" on consultas;
create policy "alumno consulta" on consultas for insert with check (user_id = auth.uid() and consultas_disponibles(auth.uid()) > 0);
drop policy if exists "staff responde" on consultas;
create policy "staff responde" on consultas for update using (es_staff());

-- ——— Mini curso gratis por mail ———
create table if not exists curso_suscriptores (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  nombre text,
  whatsapp text,
  token uuid not null default gen_random_uuid(),
  dia integer not null default 0,
  ultimo_envio timestamptz,
  baja boolean not null default false,
  created_at timestamptz not null default now()
);
alter table curso_suscriptores enable row level security;

-- ——— Grupos, colegios y cupones ———
create table if not exists cupones (
  codigo text primary key check (codigo = upper(codigo)),
  descuento_pct integer not null check (descuento_pct between 1 and 90),
  usos_max integer,
  usos integer not null default 0,
  vence date,
  solo_tipo text,
  nota text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);
alter table cupones enable row level security;
drop policy if exists "admin cupones" on cupones;
create policy "admin cupones" on cupones for all using (es_admin()) with check (es_admin());

alter table compras add column if not exists cupon text references cupones on delete set null;
alter table compras add column if not exists descuento_ars integer not null default 0;

create table if not exists pedidos_grupo (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('amigos', 'colegio', 'profe')),
  nombre text not null,
  institucion text,
  email text not null,
  whatsapp text,
  cantidad integer,
  mensaje text,
  estado text not null default 'nuevo' check (estado in ('nuevo', 'contactado', 'cerrado')),
  created_at timestamptz not null default now()
);
alter table pedidos_grupo enable row level security;

-- Cupón que se regala al terminar el curso gratis.
insert into cupones (codigo, descuento_pct, nota) values ('CURSO7', 15, 'Regalo del curso gratis de 7 días')
on conflict (codigo) do nothing;

select id, nombre, precio_usd from productos where tipo = 'consultas';
