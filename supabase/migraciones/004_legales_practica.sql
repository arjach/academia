-- 004: botón de arrepentimiento, práctica interactiva y trabajos prácticos online.

-- Pedidos de arrepentimiento (Disposición 954/2025). Solo los lee y escribe el servidor (service role).
create table if not exists arrepentimientos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  nombre text not null,
  email text not null,
  detalle text,
  motivo text,
  estado text not null default 'pendiente' check (estado in ('pendiente','resuelto','rechazado')),
  created_at timestamptz not null default now()
);
alter table arrepentimientos enable row level security;

-- Práctica interactiva: un registro por ejercicio y alumno, con el último resultado.
create table if not exists practica (
  user_id uuid not null references profiles on delete cascade default auth.uid(),
  unidad text not null,
  numero integer not null,
  correcto boolean not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, unidad, numero)
);
alter table practica enable row level security;
drop policy if exists "practica propia" on practica;
create policy "practica propia" on practica for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "practica staff" on practica;
create policy "practica staff" on practica for select using (es_staff());

-- Trabajos prácticos online (8 ejercicios con reloj).
create table if not exists tp_online (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade default auth.uid(),
  unidades text[] not null,
  correctas integer not null,
  total integer not null,
  segundos integer not null,
  created_at timestamptz not null default now()
);
alter table tp_online enable row level security;
drop policy if exists "tp propio" on tp_online;
create policy "tp propio" on tp_online for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "tp staff" on tp_online;
create policy "tp staff" on tp_online for select using (es_staff());

-- "Simulacro" pasa a llamarse "trabajo práctico".
update productos set nombre = 'Pack de trabajos prácticos',
  descripcion = 'Tres trabajos prácticos de ingreso resueltos, con clave y criterios de puntaje.' where id = 'simulacros';
update productos set nombre = 'Corrección de un trabajo práctico',
  descripcion = 'Subís tu trabajo práctico y una profe te devuelve por escrito dónde fallaste y qué repasar.' where id = 'correccion';
update productos set descripcion = 'Todo el material, plan, corrección semanal, clase grupal en vivo y trabajos prácticos. Lo que ya pagaste se descuenta.'
  where id = 'programa';

select id, nombre, precio_usd, precio_ars from productos order by orden;
