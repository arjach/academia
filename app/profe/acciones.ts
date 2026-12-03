'use server'
import { revalidatePath } from 'next/cache'
import { randomBytes } from 'crypto'
import { usuario, sbAdmin } from '@/lib/supabase/server'
import { desdeFormulario, fechaHora } from '@/lib/fecha'
import { cotizacion } from '@/lib/precios'
import { enviarMail, link } from '@/lib/mail'

async function staff() {
  const u = await usuario()
  return u.user && u.perfil && u.perfil.rol !== 'alumno' ? u : null
}
const txt = (f: FormData, k: string, max = 500) => String(f.get(k) ?? '').trim().slice(0, max) || null

// ——— Clase abierta gratis ———
export async function crearClaseAbierta(form: FormData) {
  const u = await staff()
  if (!u) return
  const titulo = txt(form, 'titulo', 140)
  const dia = String(form.get('dia') ?? '')
  const hora = String(form.get('hora') ?? '')
  if (!titulo || !dia || !hora) return
  const admin = sbAdmin()
  const { data: clase } = await admin.from('clases_abiertas').insert({
    profe_id: u.user!.id, titulo, descripcion: txt(form, 'descripcion', 800),
    inicio: desdeFormulario(dia, hora), duracion_min: Math.min(180, Math.max(20, Number(form.get('duracion')) || 60)), link: txt(form, 'link', 300),
  }).select('titulo, inicio').single()
  // Aviso a los anotados al curso gratis (el plan gratis de Resend permite 100 mails por día).
  if (clase && form.get('avisar') === 'si') {
    const { data: subs } = await admin.from('curso_suscriptores').select('email, nombre').eq('baja', false).order('created_at', { ascending: false }).limit(90)
    for (const s of subs ?? []) {
      await enviarMail(s.email, `Clase abierta gratis: ${clase.titulo}`,
        `<p>${s.nombre ? `Hola, ${s.nombre.split(' ')[0]}:` : 'Hola:'}</p><p>El <b>${fechaHora(clase.inicio)}</b> hacemos una clase abierta y gratis por videollamada: <b>${clase.titulo}</b>.</p>${link('/clase-gratis', 'Anotarme')}`)
    }
  }
  revalidatePath('/profe')
  revalidatePath('/clase-gratis')
}

export async function guardarClaseAbierta(form: FormData) {
  const u = await staff()
  if (!u) return
  await sbAdmin().from('clases_abiertas').update({ link: txt(form, 'link', 300), grabacion: txt(form, 'grabacion', 300) }).eq('id', String(form.get('id')))
  revalidatePath('/profe')
  revalidatePath('/clase-gratis')
}

// ——— Grupos de estudio y maratón ———
export async function crearGrupo(form: FormData) {
  const u = await staff()
  if (!u) return
  const nombre = txt(form, 'nombre', 120)
  const horario = txt(form, 'horario', 160)
  const usd = Math.max(1, Number(String(form.get('precio_usd') ?? '').replace(',', '.')) || 0)
  const tipo = form.get('tipo') === 'maraton' ? 'maraton' : 'grupo'
  if (!nombre || !horario || !usd) return
  const admin = sbAdmin()
  const cot = (await cotizacion()) ?? 1650
  const productoId = `${tipo}-${randomBytes(4).toString('hex')}`
  const descripcion = txt(form, 'descripcion', 600)
  const { error } = await admin.from('productos').insert({
    id: productoId, nombre: tipo === 'maraton' ? `Maratón: ${nombre}` : `Grupo de estudio: ${nombre}`,
    descripcion: descripcion ?? horario, tipo, unidades: [], precio_usd: usd, precio_ars: Math.ceil((usd * cot) / 100) * 100, orden: 60,
  })
  if (error) return
  await admin.from('grupos_estudio').insert({
    profe_id: u.user!.id, tipo, nombre, descripcion, horario,
    inicio: String(form.get('inicio') ?? '') || null, fin: String(form.get('fin') ?? '') || null,
    cupo: Math.min(60, Math.max(1, Number(form.get('cupo')) || (tipo === 'maraton' ? 25 : 6))), link: txt(form, 'link', 300), producto_id: productoId,
  })
  revalidatePath('/profe')
  revalidatePath('/grupos-de-estudio')
}

export async function editarGrupo(form: FormData) {
  const u = await staff()
  if (!u) return
  const admin = sbAdmin()
  const id = String(form.get('id'))
  const activo = form.get('activo') === 'true'
  const { data: g } = await admin.from('grupos_estudio').update({ link: txt(form, 'link', 300), activo }).eq('id', id).select('producto_id').single()
  if (g) await admin.from('productos').update({ activo }).eq('id', g.producto_id)
  revalidatePath('/profe')
  revalidatePath('/grupos-de-estudio')
}

// ——— Videos cortos ———
export async function agregarVideo(form: FormData) {
  const u = await staff()
  if (!u) return
  const url = txt(form, 'url', 300)
  const titulo = txt(form, 'titulo', 120)
  const unidad = String(form.get('unidad') ?? '')
  if (!url || !/^https?:\/\//.test(url) || !titulo || !/^[MF]\d$/.test(unidad)) return
  await u.s.from('videos_unidad').insert({ unidad, titulo, url })
  revalidatePath('/profe')
}

export async function borrarVideo(form: FormData) {
  const u = await staff()
  if (!u) return
  await u.s.from('videos_unidad').delete().eq('id', String(form.get('id')))
  revalidatePath('/profe')
}
