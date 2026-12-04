-- 011: portada propia para cada reel y carrusel "Quiénes somos" para fijar en el perfil.
alter table publicaciones_ig add column if not exists portada text;

update publicaciones_ig set portada = '/redes/' || id || '-portada.jpg'
where tipo = 'reel' and id in ('R01', 'R03', 'R04', 'R06', 'R09', 'R12') and portada is null;

insert into publicaciones_ig (id, tipo, titulo, fecha, caption, primer_comentario, medios) values
  ('P01', 'carrusel', 'Quiénes somos (para fijar)', '2026-12-05T12:00:00-03:00',
   E'Somos Academia Parábola, de Bahía Blanca 👋\n\nTe preparamos para el ingreso a la UNS y a la UTN: matemática y física, online y presencial en Washington 990.\n\nEmpezás con un diagnóstico gratis de 15 minutos, estudiás solo lo que te falta y una profe corrige tus trabajos.\n\nLink en la bio. Consultas por WhatsApp al 291 642-6370.\n\n#ingresouniversitario #bahiablanca #UNS #UTN #matematica #fisica',
   null,
   array['/redes/P01-1.jpg', '/redes/P01-2.jpg', '/redes/P01-3.jpg', '/redes/P01-4.jpg', '/redes/P01-5.jpg', '/redes/P01-6.jpg'])
on conflict (id) do nothing;

select id, tipo, estado, portada from publicaciones_ig order by fecha;
