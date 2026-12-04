-- 012: comprar juntas las unidades que recomienda el diagnóstico.
-- El combo es un producto inactivo (no aparece en la tienda) y cada compra guarda qué unidades incluye.

alter table productos drop constraint if exists productos_tipo_check;
alter table productos add constraint productos_tipo_check
  check (tipo in ('pack','simulacros','plan','correccion','consultas','clase','programa','tutoria','grupo','maraton','combo'));

insert into productos (id, nombre, descripcion, tipo, unidades, precio_ars, precio_usd, activo, orden)
values ('combo', 'Packs recomendados por tu diagnóstico', 'Las unidades que te recomendó el diagnóstico, en una sola compra.', 'combo', '{}', 0, null, false, 99)
on conflict (id) do nothing;

alter table compras add column if not exists unidades text[];

select id, tipo, activo from productos where id = 'combo';
