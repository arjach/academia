import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { usuario, sbAdmin } from '@/lib/supabase/server'
import { enviarMail, link } from '@/lib/mail'
import { fechaHora, soloFecha, desdeFormulario } from '@/lib/fecha'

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

// Publica uno o varios turnos (el mismo día y hora, repetido semana a semana).
async function publicarTurnos(form: FormData) {
  'use server'
  const { s, user, perfil } = await usuario()
  if (!user || !perfil || perfil.rol === 'alumno') return
  const inicio = new Date(desdeFormulario(String(form.get('dia')), String(form.get('hora'))))
  const semanas = Math.min(12, Math.max(1, Number(form.get('semanas')) || 1))
  const duracion = Math.min(180, Math.max(15, Number(form.get('duracion')) || 60))
  const linkClase = String(form.get('link') ?? '').trim() || null
  const filas = Array.from({ length: semanas }, (_, i) => ({
    profe_id: user.id,
    inicio: new Date(inicio.getTime() + i * 7 * 864e5).toISOString(),
    duracion_min: duracion,
    link: linkClase,
  })).filter((f) => new Date(f.inicio).getTime() > Date.now())
  if (filas.length) await s.from('turnos').insert(filas)
  revalidatePath('/profe')
}

async function borrarTurno(form: FormData) {
  'use server'
  const { s, perfil } = await usuario()
  if (!perfil || perfil.rol === 'alumno') return
  await s.from('turnos').delete().eq('id', String(form.get('turno'))).is('alumno_id', null)
  revalidatePath('/profe')
}

async function cambiarLink(form: FormData) {
  'use server'
  const { s, perfil } = await usuario()
  if (!perfil || perfil.rol === 'alumno') return
  await s.from('turnos').update({ link: String(form.get('link') ?? '').trim() || null }).eq('id', String(form.get('turno')))
  revalidatePath('/profe')
}

export default async function Profe() {
  const { s, user, perfil } = await usuario()
  if (!user || !perfil || perfil.rol === 'alumno') redirect('/panel')

  const [{ data: pendientes }, { data: turnos }] = await Promise.all([
    s.from('entregas').select('*, profiles(nombre, whatsapp)').eq('estado', 'pendiente').order('created_at'),
    s.from('turnos').select('*').eq('profe_id', user.id).gt('inicio', new Date(Date.now() - 3600e3).toISOString()).order('inicio'),
  ])
  const alumnosIds = [...new Set((turnos ?? []).map((t) => t.alumno_id).filter(Boolean))] as string[]
  const { data: alumnos } = alumnosIds.length
    ? await s.from('profiles').select('id, nombre, whatsapp').in('id', alumnosIds)
    : { data: [] }
  const alumno = (id: string) => alumnos?.find((a) => a.id === id)

  const conLinks = await Promise.all(
    (pendientes ?? []).map(async (e) => {
      const { data } = await s.storage.from('entregas').createSignedUrl(e.archivo_path, 3600)
      return { ...e, url: data?.signedUrl }
    })
  )

  return (
    <main>
      <h1>Panel de la profe</h1>

      <h2>Mis clases individuales</h2>
      <form action={publicarTurnos} className="card">
        <p style={{ marginTop: 0 }}>Publicá un horario libre. Si lo repetís, se crea el mismo turno las semanas siguientes.</p>
        <div className="grid">
          <div><label htmlFor="dia">Día</label><input id="dia" name="dia" type="date" required /></div>
          <div><label htmlFor="hora">Hora (Argentina)</label><input id="hora" name="hora" type="time" required /></div>
          <div><label htmlFor="duracion">Duración (minutos)</label><input id="duracion" name="duracion" type="number" defaultValue={60} min={15} max={180} step={15} /></div>
          <div><label htmlFor="semanas">Repetir durante</label>
            <select id="semanas" name="semanas" defaultValue="1">
              {[1, 2, 4, 8, 12].map((n) => <option key={n} value={n}>{n === 1 ? 'Solo esta vez' : `${n} semanas`}</option>)}
            </select>
          </div>
        </div>
        <label htmlFor="link">Link de Meet o Zoom (opcional, se lo mandamos al alumno al reservar)</label>
        <input id="link" name="link" type="url" placeholder="https://meet.google.com/abc-defg-hij" />
        <button>Publicar turno</button>
      </form>

      {(turnos ?? []).length === 0 ? (
        <p>No tenés turnos publicados.</p>
      ) : (
        <table>
          <thead><tr><th>Cuándo</th><th>Alumno y tema</th><th>Link</th><th></th></tr></thead>
          <tbody>
            {(turnos ?? []).map((t) => {
              const a = t.alumno_id ? alumno(t.alumno_id) : null
              return (
                <tr key={t.id}>
                  <td style={{ textTransform: 'capitalize' }}>{fechaHora(t.inicio)}<br /><span className="nota">{t.duracion_min} min</span></td>
                  <td>
                    {a ? (
                      <>
                        <b>{a.nombre}</b>{a.whatsapp && <><br /><a href={`https://wa.me/${a.whatsapp.replace(/\D/g, '')}`}>WhatsApp {a.whatsapp}</a></>}
                        <br /><span className="nota">{t.tema || 'Sin tema indicado'}</span>
                      </>
                    ) : <span className="chip">Libre</span>}
                  </td>
                  <td>
                    <form action={cambiarLink} style={{ display: 'flex', gap: 6 }}>
                      <input type="hidden" name="turno" value={t.id} />
                      <input name="link" type="url" defaultValue={t.link ?? ''} placeholder="Link" style={{ margin: 0, minWidth: 160 }} />
                      <button className="btn sec">Guardar</button>
                    </form>
                  </td>
                  <td>
                    {!t.alumno_id && (
                      <form action={borrarTurno}><input type="hidden" name="turno" value={t.id} /><button className="btn sec">Borrar</button></form>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      <h2>Correcciones pendientes ({conLinks.length})</h2>
      <p>Las más viejas primero. Al guardar, el alumno ve la devolución en su panel y le llega un mail.</p>
      {conLinks.map((e) => (
        <div key={e.id} className="card">
          <p>
            <b>{e.titulo}</b> {e.unidad && <span className="chip">{e.unidad}</span>} de {e.profiles?.nombre}
            {e.profiles?.whatsapp && <>, WhatsApp {e.profiles.whatsapp}</>}. Enviada el {soloFecha(e.created_at)}.
          </p>
          {e.url && <p><a className="btn sec" href={e.url} target="_blank">Abrir la entrega</a></p>}
          <form action={corregir}>
            <input type="hidden" name="entrega_id" value={e.id} />
            <label>Devolución</label>
            <textarea name="comentario" required rows={6} placeholder="Qué hizo bien, dónde falló y qué repasar (con unidad y ejercicios)" />
            <div className="grid">
              <div><label>Nota (opcional)</label><input name="nota" placeholder="7/10" /></div>
              <div><label>Minutos que te llevó</label><input name="minutos" type="number" min={1} /></div>
            </div>
            <button>Guardar corrección</button>
          </form>
        </div>
      ))}
    </main>
  )
}
