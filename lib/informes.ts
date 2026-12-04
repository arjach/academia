import { unidadesDelIngreso } from './ingresos'
import { sbAdmin } from './supabase/server'
import { enviarMail, link } from './mail'
import { ORDEN, armarPlan, semanasHasta, type Resultado } from './plan'
import { UNIDADES } from './unidades'
import { fechaHora, soloFecha } from './fecha'
import { MARCA } from './marca'

const SITE = () => process.env.NEXT_PUBLIC_SITE_URL ?? ''

type Alumno = { id: string; nombre: string | null; fecha_examen: string | null; solo_matematica: boolean; universidad?: string | null; profe_id: string | null; email_familia: string | null; ultima_actividad: string | null; avisado_inactivo_at: string | null }

async function mails() {
  const { data } = await sbAdmin().auth.admin.listUsers({ perPage: 1000 })
  return new Map((data?.users ?? []).map((u) => [u.id, u.email ?? '']))
}

// Alumnos con al menos una compra aprobada.
async function alumnosActivos(): Promise<Alumno[]> {
  const admin = sbAdmin()
  const { data: compras } = await admin.from('compras').select('user_id').eq('estado', 'aprobada')
  const ids = [...new Set((compras ?? []).map((c) => c.user_id))]
  if (!ids.length) return []
  const { data } = await admin.from('profiles').select('*').in('id', ids).eq('rol', 'alumno')
  return (data ?? []) as Alumno[]
}

const parrafo = (t: string) => `<p style="font-size:16px;line-height:1.5">${t}</p>`
const firma = (profe?: string | null) => parrafo(`${profe ? `${profe}, tu profe` : 'Las profes'} de ${MARCA.nombre}`)

// Lunes: qué le toca estudiar esta semana según su plan.
export async function mensajesDelLunes() {
  const admin = sbAdmin()
  const [alumnos, correo] = await Promise.all([alumnosActivos(), mails()])
  let enviados = 0
  for (const a of alumnos) {
    const [{ data: diag }, { count: errs }, { data: turno }, { data: profe }] = await Promise.all([
      admin.from('diagnosticos').select('resultado').eq('user_id', a.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      admin.from('errores').select('*', { count: 'exact', head: true }).eq('user_id', a.id).eq('repasado', false),
      admin.from('turnos').select('inicio').eq('alumno_id', a.id).gt('inicio', new Date().toISOString()).order('inicio').limit(1).maybeSingle(),
      a.profe_id ? admin.from('profiles').select('nombre').eq('id', a.profe_id).single() : Promise.resolve({ data: null }),
    ])
    const semana = diag ? armarPlan(diag.resultado as Resultado, a.fecha_examen ? semanasHasta(a.fecha_examen) : 10, a.solo_matematica, a.universidad as any)[0] : null
    const tareas = semana
      ? semana.simulacro
        ? 'Esta semana toca hacer trabajos prácticos completos y repasar tus errores.'
        : `Esta semana te toca: ${semana.unidades.map((u) => `${UNIDADES[u.codigo]}${u.foco === 'a fondo' ? ' (a fondo)' : ''}`).join(', ')}.`
      : 'Hacé el diagnóstico gratis para que tu plan se arme solo.'
    const html =
      parrafo(`¡Hola${a.nombre ? `, ${a.nombre}` : ''}! Arrancamos la semana.`) +
      parrafo(tareas) +
      (errs ? parrafo(`Tenés ${errs} ${errs === 1 ? 'error' : 'errores'} en tu cuaderno para repasar.`) : '') +
      (turno ? parrafo(`Tu próxima clase individual es el ${fechaHora(turno.inicio)}.`) : '') +
      (a.fecha_examen ? parrafo(`Faltan ${semanasHasta(a.fecha_examen)} semanas para tu examen.`) : '') +
      link('/panel', 'Ir a mi panel') + firma(profe?.nombre)
    if (correo.get(a.id)) { await enviarMail(correo.get(a.id), 'Tu semana de estudio', html); enviados++ }
  }
  return enviados
}

// Viernes: cómo le fue, con tres botones.
export async function checkinDelViernes() {
  const [alumnos, correo] = await Promise.all([alumnosActivos(), mails()])
  const boton = (r: string, t: string, color: string) =>
    `<a href="${SITE()}/checkin?r=${r}" style="display:inline-block;margin:4px 6px 4px 0;padding:10px 16px;border-radius:8px;background:${color};color:#fff;text-decoration:none;font-weight:bold">${t}</a>`
  let enviados = 0
  for (const a of alumnos) {
    const html =
      parrafo(`Hola${a.nombre ? `, ${a.nombre}` : ''}. ¿Cómo te fue con el estudio esta semana?`) +
      `<p>${boton('bien', 'Bien, avancé', '#2F5D3A')}${boton('mas_o_menos', 'Más o menos', '#8A7A3A')}${boton('trabado', 'Me trabé', '#B3412E')}</p>` +
      parrafo('Tu profe ve tu respuesta. Si te trabaste, te escribe.') + firma()
    if (correo.get(a.id)) { await enviarMail(correo.get(a.id), '¿Cómo te fue esta semana?', html); enviados++ }
  }
  return enviados
}

// Todos los días: si un alumno pasa 7 días sin entrar, se avisa a su profe (una vez por ausencia).
export async function avisarInactivos() {
  const admin = sbAdmin()
  const [alumnos, correo] = await Promise.all([alumnosActivos(), mails()])
  const limite = Date.now() - 7 * 864e5
  const { data: admins } = await admin.from('profiles').select('id').eq('rol', 'admin')
  const porDestino = new Map<string, Alumno[]>()
  for (const a of alumnos) {
    const ultima = a.ultima_actividad ? new Date(a.ultima_actividad).getTime() : 0
    const yaAvisado = a.avisado_inactivo_at && (!a.ultima_actividad || new Date(a.avisado_inactivo_at) > new Date(a.ultima_actividad))
    if (ultima > limite || yaAvisado) continue
    const destinos = a.profe_id ? [a.profe_id] : (admins ?? []).map((x) => x.id)
    for (const d of destinos) porDestino.set(d, [...(porDestino.get(d) ?? []), a])
    await admin.from('profiles').update({ avisado_inactivo_at: new Date().toISOString() }).eq('id', a.id)
  }
  for (const [destino, lista] of porDestino) {
    const filas = lista.map((a) => `<li>${a.nombre ?? 'Alumno'}: ${a.ultima_actividad ? `última vez el ${soloFecha(a.ultima_actividad)}` : 'todavía no entró'}</li>`).join('')
    await enviarMail(correo.get(destino), `${lista.length} ${lista.length === 1 ? 'alumno no entra' : 'alumnos no entran'} hace más de una semana`,
      parrafo('Estos alumnos no entran a la plataforma hace más de 7 días. Un mensaje tuyo puede hacer la diferencia:') + `<ul>${filas}</ul>` + link('/profe', 'Ver mis alumnos'))
  }
  return [...porDestino.values()].reduce((t, l) => t + l.length, 0)
}

// Día 1 de cada mes: resumen del mes anterior para la familia.
export async function informesMensuales(soloAlumno?: string) {
  const admin = sbAdmin()
  const alumnos = (await alumnosActivos()).filter((a) => a.email_familia && (!soloAlumno || a.id === soloAlumno))
  const hasta = new Date()
  const desde = new Date(hasta.getTime() - 30 * 864e5).toISOString()
  let enviados = 0
  for (const a of alumnos) {
    const [{ data: hechas }, { data: total }, { data: corr }, { data: clases }, { data: errs }, { data: profe }] = await Promise.all([
      admin.from('progreso').select('unidad').eq('user_id', a.id).gte('completada_at', desde),
      admin.from('progreso').select('unidad').eq('user_id', a.id),
      admin.from('correcciones').select('puntaje, entregas!inner(titulo, user_id)').eq('entregas.user_id', a.id).gte('created_at', desde),
      admin.from('turnos').select('inicio').eq('alumno_id', a.id).gte('inicio', desde).lt('inicio', hasta.toISOString()),
      admin.from('errores').select('unidad').eq('user_id', a.id).eq('repasado', false),
      a.profe_id ? admin.from('profiles').select('nombre, whatsapp').eq('id', a.profe_id).single() : Promise.resolve({ data: null }),
    ])
    const nTotal = (total ?? []).filter((p) => /^[MF]\d$/.test(p.unidad)).length
    const unidadesMes = (hechas ?? []).filter((p) => UNIDADES[p.unidad]).map((p) => UNIDADES[p.unidad])
    const reforzar = [...new Set((errs ?? []).map((e) => e.unidad).filter((u): u is string => !!u && !!UNIDADES[u]))].map((u) => UNIDADES[u])
    const entregas = (corr ?? []).map((c) => {
      const e = c.entregas as unknown as { titulo: string }
      return `<li>${e.titulo}${c.puntaje !== null ? `: ${String(c.puntaje).replace('.', ',')} de 10` : ''}</li>`
    }).join('')
    const html =
      parrafo(`Hola. Les compartimos el resumen del último mes de ${a.nombre ?? 'su hijo o hija'} en ${MARCA.nombre}.`) +
      parrafo(`<b>Unidades terminadas este mes:</b> ${unidadesMes.length ? unidadesMes.join(', ') : 'ninguna todavía'}. En total lleva ${nTotal} de ${unidadesDelIngreso(a.universidad as any, a.solo_matematica, ORDEN).length}.`) +
      (entregas ? parrafo('<b>Trabajos corregidos:</b>') + `<ul>${entregas}</ul>` : parrafo('Este mes no mandó trabajos para corregir.')) +
      ((clases ?? []).length ? parrafo(`<b>Clases individuales:</b> ${(clases ?? []).length}.`) : '') +
      (reforzar.length ? parrafo(`<b>Temas para reforzar:</b> ${reforzar.join(', ')}.`) : '') +
      (a.fecha_examen ? parrafo(`Faltan ${semanasHasta(a.fecha_examen)} semanas para el examen.`) : '') +
      parrafo(profe?.nombre ? `Su profe es ${profe.nombre}${profe.whatsapp ? ` (WhatsApp ${profe.whatsapp})` : ''}. Cualquier consulta, nos escriben.` : 'Cualquier consulta, nos escriben.') +
      parrafo(`Este mail llega porque ${a.nombre ?? 'el alumno'} cargó esta dirección en su panel. Puede quitarla cuando quiera.`)
    await enviarMail(a.email_familia, `Avance de ${a.nombre ?? 'su hijo o hija'} en ${MARCA.nombre}`, html)
    enviados++
  }
  return enviados
}
