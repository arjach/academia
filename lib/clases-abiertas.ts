import { sbAdmin } from './supabase/server'
import { enviarMail, link } from './mail'
import { soloHora } from './fecha'

export type ClaseAbierta = { id: string; titulo: string; descripcion: string | null; inicio: string; duracion_min: number; link: string | null; grabacion: string | null; profe_id: string }

export async function proximaClaseAbierta(): Promise<ClaseAbierta | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null
  const desde = new Date(Date.now() - 90 * 60e3).toISOString()
  const { data } = await sbAdmin().from('clases_abiertas').select('*').gt('inicio', desde).order('inicio').limit(1).maybeSingle()
  return data
}

// Cron diario: recordatorio con el link a los anotados en las clases de hoy.
export async function recordarClasesAbiertas() {
  const admin = sbAdmin()
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' })
  const { data: clases } = await admin.from('clases_abiertas').select('id, titulo, inicio')
    .gte('inicio', `${hoy}T00:00:00-03:00`).lt('inicio', `${hoy}T23:59:59-03:00`)
  let n = 0
  for (const c of clases ?? []) {
    const { data: ins } = await admin.from('inscripciones_abiertas').select('id, email, nombre, token').eq('clase_id', c.id).eq('recordado', false)
    for (const i of ins ?? []) {
      await enviarMail(i.email, `Hoy: ${c.titulo}`,
        `<p>${i.nombre ? `Hola, ${i.nombre.split(' ')[0]}: h` : 'H'}oy a las ${soloHora(c.inicio)} es la clase abierta <b>${c.titulo}</b>.</p><p>Tené a mano lápiz, papel y calculadora.</p>${link(`/clase-gratis/entrar?t=${i.token}`, 'Entrar a la clase')}`)
      await admin.from('inscripciones_abiertas').update({ recordado: true }).eq('id', i.id)
      n++
    }
  }
  return n
}
