-- 008: dónde rinde el alumno (UNS o UTN), para armar el plan con lo que entra en su examen.
alter table profiles add column if not exists universidad text check (universidad in ('UNS', 'UTN'));
grant update (nombre, whatsapp, fecha_examen, solo_matematica, email_familia, foto_url, bio, materia, universidad) on profiles to authenticated;
select 'ok' as migracion_008;
