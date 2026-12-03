-- Academia: esquema completo. Pegar en Supabase > SQL Editor y ejecutar una vez.

-- Perfiles ------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text,
  whatsapp text,
  rol text not null default 'alumno' check (rol in ('alumno','profe','admin')),
  fecha_examen date,
  solo_matematica boolean not null default false,
  created_at timestamptz not null default now()
);

create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nombre) values (new.id, split_part(new.email, '@', 1));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.crear_perfil();

create function public.es_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and rol in ('profe','admin'));
$$;

create function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and rol = 'admin');
$$;

-- Productos (escalones) ---------------------------------------------------
create table public.productos (
  id text primary key,
  nombre text not null,
  descripcion text,
  tipo text not null check (tipo in ('pack','simulacros','plan','correccion','consultas','clase','programa')),
  unidades text[] not null default '{}',
  precio_ars integer not null,          -- precio de respaldo si no hay cotización
  precio_usd numeric(10,2),             -- si está cargado, se cobra en pesos con la cotización del día
  activo boolean not null default true,
  orden integer not null default 0
);

-- Compras y accesos ------------------------------------------------------
create table public.compras (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  producto_id text not null references public.productos,
  monto_ars integer not null,
  estado text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada')),
  mp_payment_id text unique,
  created_at timestamptz not null default now()
);

create table public.accesos (
  user_id uuid references public.profiles on delete cascade,
  unidad text,
  primary key (user_id, unidad)
);

-- Diagnóstico ------------------------------------------------------------
create table public.diagnosticos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete set null,
  email text,
  whatsapp text,
  respuestas jsonb not null,
  resultado jsonb not null,
  created_at timestamptz not null default now()
);

-- Clases en vivo -----------------------------------------------------------
create table public.clases (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  fecha timestamptz not null,
  link text,
  grabacion text
);

-- Entregas y correcciones --------------------------------------------------
create table public.entregas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade default auth.uid(),
  titulo text not null,
  unidad text,
  archivo_path text not null,
  estado text not null default 'pendiente' check (estado in ('pendiente','corregida')),
  created_at timestamptz not null default now()
);

create table public.correcciones (
  id uuid primary key default gen_random_uuid(),
  entrega_id uuid not null references public.entregas on delete cascade,
  profe_id uuid not null references public.profiles default auth.uid(),
  comentario text not null,
  nota text,
  minutos integer,
  created_at timestamptz not null default now()
);

-- Puede entregar si tiene el programa o le quedan correcciones compradas.
create function public.puede_entregar(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from compras c join productos p on p.id = c.producto_id
    where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'programa'
  ) or (
    select count(*) from compras c join productos p on p.id = c.producto_id
    where c.user_id = uid and c.estado = 'aprobada' and p.tipo = 'correccion'
  ) > (select count(*) from entregas where user_id = uid);
$$;

-- Seguridad (RLS) ---------------------------------------------------------
alter table profiles enable row level security;
alter table productos enable row level security;
alter table compras enable row level security;
alter table accesos enable row level security;
alter table diagnosticos enable row level security;
alter table clases enable row level security;
alter table entregas enable row level security;
alter table correcciones enable row level security;

create policy "perfil propio o staff" on profiles for select using (id = auth.uid() or es_staff());
create policy "editar perfil propio" on profiles for update using (id = auth.uid());
revoke update on profiles from authenticated;
grant update (nombre, whatsapp, fecha_examen, solo_matematica) on profiles to authenticated;

create policy "productos visibles" on productos for select using (true);
create policy "admin edita productos" on productos for all using (es_admin()) with check (es_admin());

create policy "compras propias o staff" on compras for select using (user_id = auth.uid() or es_staff());
create policy "accesos propios o staff" on accesos for select using (user_id = auth.uid() or es_staff());
create policy "diagnosticos propios o staff" on diagnosticos for select using (user_id = auth.uid() or es_staff());

create policy "clases para logueados" on clases for select using (auth.uid() is not null);
create policy "admin edita clases" on clases for all using (es_admin()) with check (es_admin());

create policy "entregas propias o staff" on entregas for select using (user_id = auth.uid() or es_staff());
create policy "alumno entrega" on entregas for insert with check (user_id = auth.uid() and puede_entregar(auth.uid()));
create policy "staff actualiza entregas" on entregas for update using (es_staff());

create policy "correcciones visibles" on correcciones for select using (
  es_staff() or exists (select 1 from entregas e where e.id = entrega_id and e.user_id = auth.uid())
);
create policy "staff corrige" on correcciones for insert with check (es_staff() and profe_id = auth.uid());

-- Archivos de entregas (bucket privado) -------------------------------------
insert into storage.buckets (id, name, public) values ('entregas', 'entregas', false);
create policy "subir a carpeta propia" on storage.objects for insert
  with check (bucket_id = 'entregas' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "ver propios o staff" on storage.objects for select
  using (bucket_id = 'entregas' and ((storage.foldername(name))[1] = auth.uid()::text or es_staff()));

-- Productos iniciales (precios PROVISORIOS en USD y en pesos; ajustarlos desde /admin) --
insert into productos (id, nombre, descripcion, tipo, unidades, precio_ars, precio_usd, orden)
select 'pack-' || lower(u), 'Pack ' || u || ' — ' || n, 'Teoría, ejercicios resueltos y práctica con respuestas.', 'pack', array[u], 5000, 4, 10 + o
from (values
  ('M1','Números reales',1),('M2','Expresiones algebraicas',2),('M3','Ecuaciones e inecuaciones',3),('M4','Funciones',4),
  ('M5','Exponenciales y logaritmos',5),('M6','Trigonometría',6),('M7','Geometría',7),('M8','Geometría analítica y vectores',8),
  ('F1','Magnitudes y vectores',9),('F2','Cinemática',10),('F3','Dinámica',11),('F4','Trabajo y energía',12),
  ('F5','Hidrostática',13),('F6','Calor y temperatura',14),('F7','Electricidad',15),('F8','Ondas y óptica',16)
) as t(u, n, o);

insert into productos (id, nombre, descripcion, tipo, unidades, precio_ars, precio_usd, orden) values
  ('simulacros', 'Pack de trabajos prácticos', 'Tres trabajos prácticos de ingreso resueltos, con clave y criterios de puntaje.', 'simulacros', '{SIM}', 8000, 6, 30),
  ('correccion', 'Corrección de un trabajo práctico', 'Subís tu trabajo práctico y una profe te devuelve por escrito dónde fallaste y qué repasar.', 'correccion', '{}', 12000, 10, 40),
  ('programa', 'Programa completo de ingreso (10 semanas)', 'Todo el material, plan, corrección semanal, clase grupal en vivo y trabajos prácticos. Lo que ya pagaste se descuenta.', 'programa',
   '{M1,M2,M3,M4,M5,M6,M7,M8,F1,F2,F3,F4,F5,F6,F7,F8,SIM}', 60000, 50, 1);

-- Después de este archivo, ejecutar también los de supabase/migraciones/ en orden.

-- Para hacer profe o admin a alguien (después de que se registre):
-- update profiles set rol = 'admin' where id = (select id from auth.users where email = 'tu@mail.com');
