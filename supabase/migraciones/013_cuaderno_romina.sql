-- 013: tres carruseles hechos con fotos reales del cuaderno de la profe Romina (electricidad).
-- Quedan en borrador: se revisan y aprueban desde /admin/redes.

insert into publicaciones_ig (id, tipo, titulo, fecha, caption, primer_comentario, medios) values
  ('CR1', 'carrusel', 'Cuaderno de Romina: Ley de Ohm', '2026-12-08T18:00:00-03:00',
   E'Este triángulo está en el cuaderno de la profe Romina desde hace años, y sus alumnos no se olvidan más de la Ley de Ohm ✍️\n\nTapás con el dedo la letra que buscás y lo que queda es la fórmula. Probalo con la estufa de tu casa y después hacé el ejercicio de la slide 5: dejá tu resultado en los comentarios.\n\nSi física te cuesta, el diagnóstico gratis te dice qué repasar. Link en la bio.\n\n#fisica #leydeohm #electricidad #ingresouniversitario #bahiablanca',
   E'Resolución de Romina: tapás la I y queda V sobre R.\nI = 220 V ÷ 50 Ω = 4,4 A ✅',
   array['/redes/CR1-1.jpg', '/redes/CR1-2.jpg', '/redes/CR1-3.jpg', '/redes/CR1-4.jpg', '/redes/CR1-5.jpg', '/redes/CR1-6.jpg']),
  ('CR2', 'carrusel', 'Cuaderno de Romina: tu casa está en paralelo', '2026-12-12T18:00:00-03:00',
   E'¿Por qué cuando se quema una lamparita no se apaga toda la casa? 💡\n\nLa respuesta está en el cuaderno de la profe Romina: la instalación de tu casa está conectada en paralelo, no en serie. Te lo contamos con sus apuntes, tal cual los escribe para sus alumnos.\n\nAl final te dejamos una de sus preguntas. ¿Te animás a responderla en los comentarios?\n\n#fisica #electricidad #circuitos #ingresouniversitario #bahiablanca',
   E'Respuesta: cada aparato que conectás en paralelo baja la resistencia total de la casa. Con menos resistencia y los mismos 220 V, circula más corriente, y por eso el consumo es mayor.',
   array['/redes/CR2-1.jpg', '/redes/CR2-2.jpg', '/redes/CR2-3.jpg', '/redes/CR2-4.jpg', '/redes/CR2-5.jpg']),
  ('CR3', 'carrusel', 'Cuaderno de Romina: térmica, fusible y disyuntor', '2026-12-21T18:00:00-03:00',
   E'Se cortó la luz y fuiste al tablero… ¿pero qué fue lo que saltó? ⚡\n\nLlave térmica, fusible y disyuntor parecen lo mismo, pero cuidan cosas distintas. La profe Romina lo tiene clarísimo en su cuaderno y te lo resumimos en una línea al final.\n\nGuardalo para la próxima vez que se te corte la luz 😉\n\n#electricidad #seguridadelectrica #fisica #ingresouniversitario #bahiablanca',
   null,
   array['/redes/CR3-1.jpg', '/redes/CR3-2.jpg', '/redes/CR3-3.jpg', '/redes/CR3-4.jpg', '/redes/CR3-5.jpg', '/redes/CR3-6.jpg'])
on conflict (id) do nothing;

select id, titulo, fecha, estado from publicaciones_ig where id like 'CR%' order by fecha;
