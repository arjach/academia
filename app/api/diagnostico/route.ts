import { NextResponse } from 'next/server'
import { sb, sbAdmin } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body?.respuestas || !body?.resultado) return NextResponse.json({ error: 'datos inválidos' }, { status: 400 })
  const { data: { user } } = await (await sb()).auth.getUser()
  await sbAdmin().from('diagnosticos').insert({
    user_id: user?.id ?? null,
    email: String(body.email ?? '').slice(0, 200) || user?.email || null,
    whatsapp: String(body.whatsapp ?? '').slice(0, 40) || null,
    respuestas: { ...body.respuestas, _segundos: Number(body.segundos) || null },
    resultado: body.resultado,
  })
  return NextResponse.json({ ok: true })
}
