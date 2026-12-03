import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { usuario, sbAdmin } from '@/lib/supabase/server'
import { enviarMail, link } from '@/lib/mail'

async function corregir(form: FormData) {
  'use server'
  const { s, perfil } = await usuario()
  if (!perfil || perfil.rol === 'alumno') return
  const entregaId = String(form.get('entrega_id'))
  const { error } = await s.from('correcciones').insert({
    entrega_id: entregaId,
    comentario: String(form.get('comentario')),
    nota: String(form.get('nota') ?? '') || null,
    minutos: Number(form.get('minutos')) || null,
  })
  if (!error) {
    const { data: e } = await s.from('entregas').update({ estado: 'corregida' }).eq('id', entregaId).select('user_id, titulo').single()
    if (e) {
      const { data: u } = await sbAdmin().auth.admin.getUserById(e.user_id)
      await enviarMail(u.user?.email, `Tu corrección está lista: ${e.titulo}`,
        `<p>Una profe corrigió <b>${e.titulo}</b>. Entrá a tu panel para ver la devolución.</p>${link('/panel', 'Ver la corrección')}`)
    }
  }
  revalidatePath('/profe')
}

export default async function Profe() {
  const { s, perfil } = await usuario()
  if (!perfil || perfil.rol === 'alumno') redirect('/panel')

  const { data: pendientes } = await s
    .from('entregas')
    .select('*, profiles(nombre, whatsapp)')
    .eq('estado', 'pendiente')
    .order('created_at')

  const conLinks = await Promise.all(
    (pendientes ?? []).map(async (e) => {
      const { data } = await s.storage.from('entregas').createSignedUrl(e.archivo_path, 3600)
      return { ...e, url: data?.signedUrl }
    })
  )

  return (
    <main>
      <h1>Corrección — {conLinks.length} pendientes</h1>
      <p>Las más viejas primero. Al guardar, el alumno ve la devolución en su panel.</p>
      {conLinks.map((e) => (
        <div key={e.id} className="card">
          <p>
            <b>{e.titulo}</b> {e.unidad && <span className="chip">{e.unidad}</span>} — {e.profiles?.nombre}
            {e.profiles?.whatsapp && <> · WhatsApp {e.profiles.whatsapp}</>} · {new Date(e.created_at).toLocaleDateString('es-AR')}
          </p>
          {e.url && <p><a className="btn sec" href={e.url} target="_blank">Abrir la entrega</a></p>}
          <form action={corregir}>
            <input type="hidden" name="entrega_id" value={e.id} />
            <label>Devolución</label>
            <textarea name="comentario" required rows={6} placeholder="Qué hizo bien, dónde falló y qué repasar (con unidad y ejercicios)" />
            <div className="grid">
              <div><label>Nota (opcional)</label><input name="nota" placeholder="Ej.: 7/10" /></div>
              <div><label>Minutos que te llevó</label><input name="minutos" type="number" min={1} /></div>
            </div>
            <button>Guardar corrección</button>
          </form>
        </div>
      ))}
    </main>
  )
}
