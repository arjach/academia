-- 005: pack por unidad a USD 3 (primera compra más barata) y precios de respaldo en pesos
-- al valor de diciembre de 2026 (dólar oficial ≈ $1.645). El respaldo solo se usa si falla la cotización.
update productos set precio_usd = 3, precio_ars = 5000 where tipo = 'pack';
update productos set precio_ars = 82300 where id = 'programa';
update productos set precio_ars = 9900 where id = 'simulacros';
update productos set precio_ars = 16500 where id = 'correccion';
update productos set precio_ars = 19800 where id = 'tutoria';

select id, precio_usd, precio_ars from productos order by orden;
