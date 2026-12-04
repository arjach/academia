import { NextResponse } from 'next/server'
import { sbAdmin } from '@/lib/supabase/server'
import { enviarMail, link } from '@/lib/mail'
import { armarPlan, type Resultado } from '@/lib/plan'
import { UNIDADES } from '@/lib/unidades'
import { MARCA } from '@/lib/marca'
import type { Universidad } from '@/lib/ingresos'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

// Manda por mail el resultado y el plan de un diagnóstico recién hecho, y guarda el contacto.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const id = String(body?.id ?? '')
  const email = String(body?.email ?? '').trim().toLowerCase().slice(0, 200)
  const whatsapp = String(body?.whatsapp ?? '').replace(/[^\d+ ]/g, '').slice(0, 25) || null
  const semanas = Math.min(16, Math.max(2, Number(body?.semanas) || 8))
  if (!/^[0-9a-f-]{36}$/.test(id) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: 'datos inválidos' }, { status: 400 })

  const admin = sbAdmin()
  const { data: d } = await admin.from('diagnosticos').select('id, email, resultado, respuestas, created_at').eq('id', id).single()
  // Solo diagnósticos de la última hora y sin otro mail cargado: evita usarlo para mandar mails a cualquiera.
  if (!d || (d.email && d.email !== email) || Date.now() - new Date(d.created_at).getTime() > 3600e3) return NextResponse.json({ error: 'no disponible' }, { status: 409 })
  await admin.from('diagnosticos').update({ email, whatsapp }).eq('id', id)

  const res = d.resultado as Resultado
  const univ = (d.respuestas?._universidad ?? null) as Universidad | null
  const soloMat = !!d.respuestas?._solo_matematica
  const total = Object.values(res).reduce((t, x) => t + x.bien, 0)
  const preguntas = Object.values(res).reduce((t, x) => t + x.total, 0)
  const flojas = Object.keys(res).filter((u) => res[u].bien / res[u].total < 0.7)
  const plan = armarPlan(res, semanas, soloMat, univ)

  const filas = Object.entries(res).map(([u, x]) => `<tr><td>${u} — ${UNIDADES[u]}</td><td style="text-align:right">${x.bien}/${x.total}</td></tr>`).join('')
  const semanasHtml = plan.map((s) => {
    const que = [...s.unidades.map((u) => `${u.codigo} ${UNIDADES[u.codigo]}${u.foco === 'a fondo' ? ' (a fondo)' : ''}`), ...(s.simulacro ? ['Trabajos prácticos completos y repaso de errores'] : [])]
    return `<tr><td>Semana ${s.n}</td><td>${que.join(', ') || '—'}</td></tr>`
  }).join('')
  const tienda = `/tienda?unidades=${flojas.join(',')}${univ ? `&univ=${univ}` : ''}${soloMat ? '&solo=mat' : ''}`
  await enviarMail(email, `Tu diagnóstico: ${total} de ${preguntas}`,
    `<p>¡Hola! Este es el resultado de tu diagnóstico${univ ? ` para el ingreso de la ${univ}` : ''}.</p>
<table cellpadding="6" style="border-collapse:collapse">${filas}</table>
${flojas.length ? `<p>Te conviene repasar: <b>${flojas.map((u) => `${u} ${UNIDADES[u]}`).join(', ')}</b>.</p>` : '<p>¡Muy bien! Te conviene medirte con trabajos prácticos en formato de examen.</p>'}
<h3>Tu plan para ${semanas} semanas</h3>
<table cellpadding="6" style="border-collapse:collapse">${semanasHtml}</table>
${flojas.length ? link(tienda, 'Ver los packs de esas unidades') : ''}
<p>¿Dudas? Respondé este mail${MARCA.whatsapp ? ' o escribinos por WhatsApp' : ''} y te contesta una profe.</p>`)

  if (whatsapp) {
    await enviarMail(MARCA.email, `Diagnóstico con WhatsApp: ${total}/${preguntas}${univ ? ` · ${univ}` : ''}`,
      `<p>Alguien hizo el diagnóstico y pidió que una profe le escriba.</p><p>WhatsApp: <b>${esc(whatsapp)}</b><br>Mail: ${esc(email)}<br>Ingreso: ${univ ?? 'otro / no sabe'}${soloMat ? ' (solo matemática)' : ''}<br>Resultado: ${total} de ${preguntas}${flojas.length ? ` · flojo en ${flojas.join(', ')}` : ''}</p>`)
  }
  return NextResponse.json({ ok: true })
}
