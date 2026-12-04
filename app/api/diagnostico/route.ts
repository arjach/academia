import { NextResponse } from 'next/server'
import { sb, sbAdmin } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body?.respuestas || !body?.resultado) return NextResponse.json({ error: 'datos inválidos' }, { status: 400 })
  const { data: { user } } = await (await sb()).auth.getUser()
  const { data } = await sbAdmin().from('diagnosticos').insert({
    user_id: user?.id ?? null,
    email: String(body.email ?? '').slice(0, 200) || user?.email || null,
    whatsapp: String(body.whatsapp ?? '').slice(0, 40) || null,
    respuestas: { ...body.respuestas, _segundos: Number(body.segundos) || null, _universidad: body.universidad ?? null, _solo_matematica: !!body.solo_matematica },
    resultado: body.resultado,
  }).select('id').single()
  // Si está logueado, guardamos dónde rinde para armarle el plan.
  if (user && ['UNS', 'UTN'].includes(body.universidad)) {
    await sbAdmin().from('profiles').update({ universidad: body.universidad, solo_matematica: !!body.solo_matematica }).eq('id', user.id)
  }
  return NextResponse.json({ ok: true, id: data?.id ?? null })
}
