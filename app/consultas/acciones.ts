'use server'
import { revalidatePath } from 'next/cache'
import { usuario, sbAdmin } from '@/lib/supabase/server'
import { enviarMail, link } from '@/lib/mail'
import { registrarActividad } from '@/lib/seguimiento'
import { UNIDADES } from '@/lib/unidades'

export async function crearConsulta(datos: { unidad: string; texto: string; foto_path: string | null }): Promise<'ok' | 'sin-consultas' | 'error'> {
  const { s, user, perfil } = await usuario()
  if (!user) return 'error'
  const texto = datos.texto.trim().slice(0, 2000)
  if (!texto && !datos.foto_path) return 'error'
  const { error } = await s.from('consultas').insert({
    unidad: datos.unidad || null,
    texto: texto || 'Te mando la foto del ejercicio.',
    foto_path: datos.foto_path,
  })
  if (error) return error.code === '42501' ? 'sin-consultas' : 'error'
  await registrarActividad(user.id)

  // Aviso a su profe; si no tiene, a todas las profes.
  const admin = sbAdmin()
  const ids = perfil?.profe_id
    ? [perfil.profe_id]
    : ((await admin.from('profiles').select('id').in('rol', ['profe', 'admin'])).data ?? []).map((p) => p.id)
  for (const id of ids) {
    const { data } = await admin.auth.admin.getUserById(id)
    await enviarMail(data.user?.email, `Nueva consulta de ${perfil?.nombre ?? 'un alumno'}`,
      `<p><b>${perfil?.nombre ?? 'Un alumno'}</b> mandó una consulta${datos.unidad ? ` de ${datos.unidad}: ${UNIDADES[datos.unidad] ?? ''}` : ''}.</p><p>${texto.replace(/</g, '&lt;').slice(0, 300)}</p>${link('/profe#consultas', 'Responder')}`)
  }
  revalidatePath('/consultas')
  return 'ok'
}
