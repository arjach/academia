import { NextResponse } from 'next/server'
import { sbAdmin } from '@/lib/supabase/server'
import { obtenerPago, firmaValida } from '@/lib/mp'
import { enviarMail, link } from '@/lib/mail'
import { asignarProfeSiFalta } from '@/lib/seguimiento'

// Mercado Pago avisa acá cada cambio de un pago. Se valida la firma y se
// vuelve a leer el pago desde la API antes de dar acceso.
export async function POST(req: Request) {
  const url = new URL(req.url)
  const body = await req.json().catch(() => ({}))
  const tipo = body.type ?? url.searchParams.get('type')
  const dataId = String(body.data?.id ?? url.searchParams.get('data.id') ?? '')
  if (tipo !== 'payment' || !dataId) return NextResponse.json({ ignorado: true })

  if (!firmaValida(req.headers.get('x-signature'), req.headers.get('x-request-id'), dataId)) {
    return NextResponse.json({ error: 'firma inválida' }, { status: 401 })
  }

  const pago = await obtenerPago(dataId)
  const admin = sbAdmin()
  const { data: compra } = await admin.from('compras').select('*, productos(*)').eq('id', pago.external_reference).single()
  if (!compra || compra.estado === 'aprobada') return NextResponse.json({ ok: true })

  if (pago.status === 'approved') {
    if (Math.round(pago.transaction_amount) < compra.monto_ars) return NextResponse.json({ error: 'monto distinto' }, { status: 400 })
    await admin.from('compras').update({ estado: 'aprobada', mp_payment_id: String(pago.id) }).eq('id', compra.id)
    const unidades: string[] = compra.unidades?.length ? compra.unidades : compra.productos?.unidades ?? []
    const nombre = compra.unidades?.length ? `Packs ${compra.unidades.join(', ')}` : compra.productos?.nombre
    if (unidades.length) {
      await admin.from('accesos').upsert(unidades.map((u) => ({ user_id: compra.user_id, unidad: u })), { ignoreDuplicates: true })
    }
    if (compra.cupon) {
      const { data: c } = await admin.from('cupones').select('usos').eq('codigo', compra.cupon).single()
      if (c) await admin.from('cupones').update({ usos: c.usos + 1 }).eq('codigo', compra.cupon)
    }
    await asignarProfeSiFalta(compra.user_id)
    const { data: u } = await admin.auth.admin.getUserById(compra.user_id)
    const tipo = compra.productos?.tipo
    const extra = tipo === 'programa' ? '<p>Lo primero: reservá tu entrevista de bienvenida de 15 minutos con tu profe, desde tu panel.</p>'
      : tipo === 'grupo' || tipo === 'maraton' ? '<p>En tu panel vas a ver el horario y el link para entrar a las clases.</p>' : ''
    await enviarMail(u.user?.email, `Ya tenés: ${nombre}`,
      `<p>¡Gracias por tu compra! Ya está habilitado <b>${nombre}</b>.</p>${extra}${link('/panel', 'Ir a mi panel')}`)
    if (tipo === 'grupo' || tipo === 'maraton') {
      const { data: g } = await admin.from('grupos_estudio').select('profe_id, nombre').eq('producto_id', compra.producto_id).single()
      const { data: alumno } = await admin.from('profiles').select('nombre').eq('id', compra.user_id).single()
      if (g) {
        const { data: pr } = await admin.auth.admin.getUserById(g.profe_id)
        await enviarMail(pr.user?.email, `Nuevo inscripto en ${g.nombre}`, `<p>${alumno?.nombre ?? 'Un alumno'} se inscribió en <b>${g.nombre}</b>.</p>${link('/profe#grupos', 'Ver el grupo')}`)
      }
    }
  } else if (['rejected', 'cancelled'].includes(pago.status)) {
    await admin.from('compras').update({ estado: 'rechazada', mp_payment_id: String(pago.id) }).eq('id', compra.id)
  }
  return NextResponse.json({ ok: true })
}
