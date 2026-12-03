import { NextResponse } from 'next/server'
import { usuario, sbAdmin, saldoAcumulado, precioPrograma } from '@/lib/supabase/server'
import { crearPreferencia } from '@/lib/mp'

export async function POST(req: Request) {
  const origen = new URL(req.url).origin
  const { user } = await usuario()
  if (!user) return NextResponse.redirect(new URL('/login?next=/tienda', origen), 303)

  const productoId = String((await req.formData()).get('producto_id') ?? '')
  const admin = sbAdmin()
  const { data: p } = await admin.from('productos').select('*').eq('id', productoId).eq('activo', true).single()
  if (!p) return NextResponse.redirect(new URL('/tienda?pago=error', origen), 303)

  const monto = p.tipo === 'programa' ? precioPrograma(p.precio_ars, await saldoAcumulado(user.id)) : p.precio_ars

  const { data: compra, error } = await admin
    .from('compras')
    .insert({ user_id: user.id, producto_id: p.id, monto_ars: monto })
    .select('id')
    .single()
  if (error || !compra) return NextResponse.redirect(new URL('/tienda?pago=error', origen), 303)

  const pref = await crearPreferencia({ compraId: compra.id, titulo: p.nombre, monto, email: user.email })
  return NextResponse.redirect(pref.init_point, 303)
}
