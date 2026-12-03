import Link from 'next/link'
import { redirect } from 'next/navigation'
import { usuario } from '@/lib/supabase/server'
import { RESPUESTAS_CHECKIN, type RespuestaCheckin } from '@/lib/seguimiento'

// Destino de los botones del mail del viernes: /checkin?r=bien | mas_o_menos | trabado
async function comentar(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) return
  const { data } = await s.from('checkins').select('id').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).single()
  const comentario = String(form.get('comentario') ?? '').trim().slice(0, 500)
  if (data && comentario) {
    await s.from('checkins').delete().eq('id', data.id)
    await s.from('checkins').insert({ respuesta: String(form.get('respuesta')), comentario })
  }
  redirect('/panel')
}

export default async function Checkin({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const r = (await searchParams).r as RespuestaCheckin
  const { s, user } = await usuario()
  if (!user) redirect(`/login?next=${encodeURIComponent(`/checkin?r=${r ?? ''}`)}`)
  if (!(r in RESPUESTAS_CHECKIN)) redirect('/panel')

  const hace1h = new Date(Date.now() - 3600e3).toISOString()
  const { data: reciente } = await s.from('checkins').select('id').eq('user_id', user.id).gte('created_at', hace1h).limit(1).maybeSingle()
  if (!reciente) await s.from('checkins').insert({ respuesta: r })

  return (
    <main style={{ maxWidth: 620 }}>
      <h1>{r === 'bien' ? '¡Qué bueno!' : r === 'trabado' ? 'Gracias por avisar' : 'Gracias por contarnos'}</h1>
      <p>
        {r === 'trabado'
          ? 'Tu profe lo va a ver y te va a escribir. Si querés, contale en qué te trabaste así llega con la respuesta.'
          : 'Tu profe lo ve en su panel. Si querés agregar algo, escribilo acá.'}
      </p>
      <form action={comentar} className="card">
        <input type="hidden" name="respuesta" value={r} />
        <label htmlFor="comentario">Contale a tu profe (opcional)</label>
        <textarea id="comentario" name="comentario" rows={4} maxLength={500} placeholder="No me salen las inecuaciones con fracciones" />
        <button>Enviar</button>
      </form>
      <p><Link href="/panel">Ir a mi panel</Link></p>
    </main>
  )
}
