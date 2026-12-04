import { NextResponse } from 'next/server'
import { usuario, sbAdmin, saldoAcumulado, precioPrograma } from '@/lib/supabase/server'
import { crearPreferencia } from '@/lib/mp'
import { cotizacion, aPesos } from '@/lib/precios'
import { buscarCupon, aplicaA, conDescuento } from '@/lib/cupones'
import { hayCupo } from '@/lib/grupos-estudio'

export async function POST(req: Request) {
  const origen = new URL(req.url).origin
  const { user } = await usuario()
  if (!user) return NextResponse.redirect(new URL('/login?next=/tienda', origen), 303)

  const form = await req.formData()
  const productoId = String(form.get('producto_id') ?? '')
  const codigo = String(form.get('cupon') ?? '')
  const admin = sbAdmin()
  const cot = await cotizacion()
  const cupon = codigo ? await buscarCupon(codigo) : null

  // Combo: las unidades que recomendó el diagnóstico, en una sola compra (menos las que ya tiene).
  if (productoId === 'combo') {
    const pedidas = String(form.get('unidades') ?? '').split(',').filter((u) => /^[MF]\d$/.test(u))
    const [{ data: packs }, { data: acc }] = await Promise.all([
      admin.from('productos').select('*').eq('tipo', 'pack').eq('activo', true),
      admin.from('accesos').select('unidad').eq('user_id', user.id),
    ])
    const tengo = new Set((acc ?? []).map((a) => a.unidad))
    const elegidos = (packs ?? []).filter((p) => pedidas.includes(p.unidades[0]) && !tengo.has(p.unidades[0]))
    if (!elegidos.length) return NextResponse.redirect(new URL('/tienda?pago=error', origen), 303)
    const unidades = elegidos.map((p) => p.unidades[0])
    const lista = elegidos.reduce((t, p) => t + aPesos(p, cot), 0)
    const usaCupon = aplicaA(cupon, 'pack')
    const monto = usaCupon ? conDescuento(lista, cupon!.descuento_pct) : lista
    const { data: compra, error } = await admin
      .from('compras')
      .insert({ user_id: user.id, producto_id: 'combo', unidades, monto_ars: monto, cupon: usaCupon ? cupon!.codigo : null, descuento_ars: lista - monto })
      .select('id')
      .single()
    if (error || !compra) return NextResponse.redirect(new URL('/tienda?pago=error', origen), 303)
    const pref = await crearPreferencia({ compraId: compra.id, titulo: `Packs ${unidades.join(', ')}`, monto, email: user.email })
    return NextResponse.redirect(pref.init_point, 303)
  }

  const { data: p } = await admin.from('productos').select('*').eq('id', productoId).eq('activo', true).single()
  if (!p) return NextResponse.redirect(new URL('/tienda?pago=error', origen), 303)
  if ((p.tipo === 'grupo' || p.tipo === 'maraton') && !(await hayCupo(p.id))) return NextResponse.redirect(new URL('/grupos-de-estudio?lleno=1', origen), 303)

  const base = aPesos(p, cot)
  const lista = p.tipo === 'programa' ? precioPrograma(base, await saldoAcumulado(user.id)) : base
  const usaCupon = aplicaA(cupon, p.tipo)
  const monto = usaCupon ? conDescuento(lista, cupon!.descuento_pct) : lista

  const { data: compra, error } = await admin
    .from('compras')
    .insert({ user_id: user.id, producto_id: p.id, monto_ars: monto, cupon: usaCupon ? cupon!.codigo : null, descuento_ars: lista - monto })
    .select('id')
    .single()
  if (error || !compra) return NextResponse.redirect(new URL('/tienda?pago=error', origen), 303)

  const pref = await crearPreferencia({ compraId: compra.id, titulo: p.nombre, monto, email: user.email })
  return NextResponse.redirect(pref.init_point, 303)
}
