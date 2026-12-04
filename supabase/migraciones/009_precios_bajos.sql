-- 009: precios más bajos para clase individual, corrección, pack de TP y consultas.
-- Referencia (diciembre 2026): profes particulares de Bahía Blanca y online
-- cobran bastante menos que nuestra clase a USD 12. Los packs por unidad (USD 3)
-- y el programa (USD 50) quedan igual: ya eran baratos frente a lo que incluyen.
-- precio_ars es el respaldo si no se puede leer la cotización (dólar ≈ $1.645).

update productos set precio_usd = 8, precio_ars = 13200 where id = 'tutoria';
update productos set precio_usd = 5, precio_ars = 8300  where id = 'correccion';
update productos set precio_usd = 4, precio_ars = 6600  where id = 'simulacros';
update productos set precio_usd = 3, precio_ars = 5000  where tipo = 'consultas';

select id, nombre, precio_usd, precio_ars from productos where activo order by orden;
