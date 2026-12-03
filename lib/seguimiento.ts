import { sbAdmin } from './supabase/server'

const UNA_HORA = 3600e3

// Guarda la última vez que el alumno usó la plataforma (como mucho una vez por hora).
export async function registrarActividad(userId: string) {
  const hace1h = new Date(Date.now() - UNA_HORA).toISOString()
  await sbAdmin()
    .from('profiles')
    .update({ ultima_actividad: new Date().toISOString() })
    .eq('id', userId)
    .or(`ultima_actividad.is.null,ultima_actividad.lt.${hace1h}`)
}

// Asigna la profe con menos alumnos a cargo, si el alumno todavía no tiene una.
export async function asignarProfeSiFalta(alumnoId: string) {
  const admin = sbAdmin()
  const { data: alumno } = await admin.from('profiles').select('profe_id, rol').eq('id', alumnoId).single()
  if (!alumno || alumno.profe_id || alumno.rol !== 'alumno') return
  const { data: profes } = await admin.from('profiles').select('id').eq('rol', 'profe')
  if (!profes?.length) return
  const { data: asignados } = await admin.from('profiles').select('profe_id').not('profe_id', 'is', null)
  const carga = (id: string) => (asignados ?? []).filter((a) => a.profe_id === id).length
  const elegida = [...profes].sort((a, b) => carga(a.id) - carga(b.id))[0]
  await admin.from('profiles').update({ profe_id: elegida.id }).eq('id', alumnoId)
}

export const RESPUESTAS_CHECKIN = {
  bien: 'Bien, avancé',
  mas_o_menos: 'Más o menos',
  trabado: 'Me trabé',
} as const
export type RespuestaCheckin = keyof typeof RESPUESTAS_CHECKIN
