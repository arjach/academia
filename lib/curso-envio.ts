import { sbAdmin } from './supabase/server'
import { enviarMail, link } from './mail'
import { LECCIONES, leccion } from './curso'
import { MARCA } from './marca'

type Sub = { id: string; email: string; nombre: string | null; token: string; dia: number }

export async function enviarLeccion(sub: Sub, dia: number) {
  const l = leccion(dia)
  if (!l) return
  const hola = sub.nombre ? `Hola, ${sub.nombre.split(' ')[0]}:` : 'Hola:'
  const baja = `${process.env.NEXT_PUBLIC_SITE_URL}/curso-gratis/baja?t=${sub.token}`
  await enviarMail(sub.email, l.asunto,
    `<p>${hola}</p><p>Hoy: <b>${l.titulo}</b>. Lleva 3 minutos y al final hay un ejercicio para probarte.</p>${link(`/curso-gratis/${dia}?t=${sub.token}`, `Leer el día ${dia}`)}<p style="color:#56635B;font-size:13px">${MARCA.nombre} · Curso gratis de 7 días. <a href="${baja}">No quiero recibir más mails</a></p>`)
  await sbAdmin().from('curso_suscriptores').update({ dia, ultimo_envio: new Date().toISOString() }).eq('id', sub.id)
}

// Lo llama el cron diario: manda la lección siguiente a quien recibió la anterior hace más de 20 horas.
export async function enviarCurso() {
  const hace20h = new Date(Date.now() - 20 * 36e5).toISOString()
  const { data } = await sbAdmin().from('curso_suscriptores').select('id, email, nombre, token, dia')
    .eq('baja', false).lt('dia', LECCIONES.length).lt('ultimo_envio', hace20h).limit(500)
  for (const s of data ?? []) await enviarLeccion(s, s.dia + 1)
  return (data ?? []).length
}
