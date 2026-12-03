-- 002: clases individuales en vivo (tutorías) + columnas de precios y plan, por si faltan.
-- Se puede ejecutar más de una vez.

alter table profiles add column if not exists fecha_examen date;
alter table profiles add column if not exists solo_matematica boolean not null default false;
grant update (nombre, whatsapp, fecha_examen, solo_matematica) on profiles to authenticated;
alter table productos add column if not exists precio_usd numeric(10,2);
update productos set precio_usd = case tipo when 'pack' then 4 when 'simulacros' then 6 when 'correccion' then 10 when 'programa' then 50 end
where precio_usd is null and tipo in ('pack', 'simulacros', 'correccion', 'programa');

alter table productos drop constraint if exists productos_tipo_check;
alter table productos add constraint productos_tipo_check
  check (tipo in ('pack','simulacros','plan','correccion','consultas','clase','programa','tutoria'));

insert into productos (id, nombre, descripcion, tipo, unidades, precio_ars, precio_usd, orden)
values ('tutoria', 'Clase individual en vivo (1 hora)', 'Una hora por videollamada con una profe, solo para vos: elegís el día y el tema.', 'tutoria', '{}', 19800, 12, 35)
on conflict (id) do nothing;

create table if not exists turnos (
  id uuid primary key default gen_random_uuid(),
  profe_id uuid not null references profiles on delete cascade default auth.uid(),
  inicio timestamptz not null,
  duracion_min integer not null default 60,
  link text,
  alumno_id uuid references profiles on delete set null,
  tema text,
  reservado_at timestamptz,
  created_at timestamptz not null default now()
);
alter table turnos enable row level security;

drop policy if exists "ver turnos" on turnos;
drop policy if exists "staff crea turnos" on turnos;
drop policy if exists "staff edita sus turnos" on turnos;
drop policy if exists "staff borra turnos libres" on turnos;
create policy "ver turnos" on turnos for select
  using (es_staff() or alumno_id = auth.uid() or (alumno_id is null and inicio > now()));
create policy "staff crea turnos" on turnos for insert with check (es_staff() and profe_id = auth.uid());
create policy "staff edita sus turnos" on turnos for update using (es_staff() and (profe_id = auth.uid() or es_admin()));
create policy "staff borra turnos libres" on turnos for delete
  using (es_staff() and alumno_id is null and (profe_id = auth.uid() or es_admin()));

-- Clases compradas menos clases reservadas (las canceladas devuelven el crédito).
create or replace function public.tutorias_disponibles(uid uuid) returns integer
language sql stable security definer set search_path = public as $$
  select (select count(*) from compras c join productos p on p.id = c.producto_id
          where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'tutoria')::int
       - (select count(*) from turnos where alumno_id = uid)::int;
$$;

create or replace function public.reservar_turno(turno uuid, tema_txt text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Tenés que iniciar sesión'; end if;
  if tutorias_disponibles(auth.uid()) < 1 then raise exception 'No tenés clases individuales disponibles'; end if;
  update turnos set alumno_id = auth.uid(), tema = left(tema_txt, 500), reservado_at = now()
   where id = turno and alumno_id is null and inicio > now() + interval '2 hours';
  if not found then raise exception 'Ese turno ya no está disponible'; end if;
end $$;

create or replace function public.cancelar_turno(turno uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update turnos set alumno_id = null, tema = null, reservado_at = null
   where id = turno and alumno_id = auth.uid() and inicio > now() + interval '24 hours';
  if not found then raise exception 'Solo se puede cancelar hasta 24 horas antes'; end if;
end $$;
