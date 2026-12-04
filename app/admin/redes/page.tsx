import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { usuario, sbAdmin } from '@/lib/supabase/server'
import { cuenta, instagramConfigurado, publicar, type Publicacion } from '@/lib/instagram'
import { desdeFormulario, soloFecha, soloHora } from '@/lib/fecha'
import BotonEnviar from '@/components/BotonEnviar'

export const maxDuration = 300

async function esAdmin() {
  const u = await usuario()
  return u.perfil?.rol === 'admin' ? u.s : null
}

async function guardar(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  const id = String(form.get('id'))
  const dia = String(form.get('dia'))
  const hora = String(form.get('hora'))
  await s.from('publicaciones_ig').update({
    caption: String(form.get('caption')),
    primer_comentario: String(form.get('primer_comentario') ?? '') || null,
    fecha: desdeFormulario(dia, hora),
  }).eq('id', id).in('estado', ['borrador', 'aprobada', 'error'])
  revalidatePath('/admin/redes')
}

async function cambiarEstado(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  const id = String(form.get('id'))
  const a = String(form.get('a'))
  if (a === 'aprobada') await s.from('publicaciones_ig').update({ estado: 'aprobada', aprobada_at: new Date().toISOString(), error: null }).eq('id', id).in('estado', ['borrador', 'error'])
  if (a === 'borrador') await s.from('publicaciones_ig').update({ estado: 'borrador', aprobada_at: null }).eq('id', id).eq('estado', 'aprobada')
  revalidatePath('/admin/redes')
}

async function publicarAhora(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  const { data } = await sbAdmin().from('publicaciones_ig').select('*').eq('id', String(form.get('id'))).in('estado', ['aprobada', 'publicando']).maybeSingle()
  if (data) await publicar(data as Publicacion)
  revalidatePath('/admin/redes')
}

const ETIQUETA: Record<Publicacion['estado'], string> = {
  borrador: 'Para revisar',
  aprobada: 'Aprobada: se publica sola',
  publicando: 'Instagram la está procesando',
  publicada: 'Publicada',
  error: 'Error',
}

const diaInput = (f: string) => new Date(f).toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' })
const horaInput = (f: string) => new Date(f).toLocaleTimeString('en-GB', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit' })

async function Conexion() {
  if (!instagramConfigurado())
    return (
      <div className="card">
        <p><b>Instagram todavía no está conectado.</b> Falta cargar IG_ACCESS_TOKEN en Vercel. Mientras tanto podés revisar y aprobar: las aprobadas se publican cuando esté el token.</p>
      </div>
    )
  try {
    const c = await cuenta()
    return <div className="card"><p>Conectado a <b>@{c.username}</b>. El cron publica todos los días a las 18 las aprobadas cuya fecha ya llegó.</p></div>
  } catch (e) {
    return <div className="card"><p><b>El token de Instagram no funciona:</b> {(e as Error).message}</p></div>
  }
}

export default async function Redes() {
  const s = await esAdmin()
  if (!s) redirect('/panel')
  const { data } = await s.from('publicaciones_ig').select('*').order('fecha')
  const pubs = (data ?? []) as Publicacion[]

  return (
    <main>
      <p><a href="/admin">← Administración</a></p>
      <h1>Publicaciones de Instagram</h1>
      <p>Mirá cada pieza, corregí el texto si hace falta y aprobala. Solo se publica lo que aprobás, en la fecha y hora que figura.</p>
      <Conexion />

      {pubs.map((p) => {
        const editable = p.estado === 'borrador' || p.estado === 'aprobada' || p.estado === 'error'
        return (
          <section key={p.id} className="card" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 300px) minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
            <div>
              {p.tipo === 'reel' ? (
                <video src={p.medios[0]} controls preload="metadata" playsInline style={{ width: '100%', borderRadius: 12, background: '#000' }} />
              ) : (
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollSnapType: 'x mandatory' }}>
                  {p.medios.map((m) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={m} src={m} alt="" loading="lazy" style={{ width: '85%', flexShrink: 0, borderRadius: 12, scrollSnapAlign: 'start' }} />
                  ))}
                </div>
              )}
            </div>
            <div>
              <p style={{ margin: 0 }}>
                <span className="chip">{p.id} · {p.tipo}</span> <b>{p.titulo}</b>
              </p>
              <p style={{ margin: '6px 0' }}>
                {soloFecha(p.fecha)} a las {soloHora(p.fecha)} · <b>{ETIQUETA[p.estado]}</b>
                {p.permalink && <> · <a href={p.permalink} target="_blank" rel="noreferrer">Ver en Instagram</a></>}
              </p>
              {p.error && <p style={{ color: '#B3412E' }}>{p.error}</p>}

              <form action={guardar}>
                <input type="hidden" name="id" value={p.id} />
                <label htmlFor={`cap-${p.id}`}>Texto de la publicación</label>
                <textarea id={`cap-${p.id}`} name="caption" defaultValue={p.caption} rows={6} disabled={!editable} />
                {p.tipo === 'carrusel' && (
                  <>
                    <label htmlFor={`com-${p.id}`}>Primer comentario (opcional)</label>
                    <input id={`com-${p.id}`} name="primer_comentario" defaultValue={p.primer_comentario ?? ''} disabled={!editable} />
                  </>
                )}
                <div style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap' }}>
                  <div><label htmlFor={`dia-${p.id}`}>Día</label><input id={`dia-${p.id}`} type="date" name="dia" defaultValue={diaInput(p.fecha)} disabled={!editable} /></div>
                  <div><label htmlFor={`hora-${p.id}`}>Hora</label><input id={`hora-${p.id}`} type="time" name="hora" defaultValue={horaInput(p.fecha)} disabled={!editable} /></div>
                  {editable && <BotonEnviar className="btn sec" enviando="Guardando…">Guardar cambios</BotonEnviar>}
                </div>
              </form>

              <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                {(p.estado === 'borrador' || p.estado === 'error') && (
                  <form action={cambiarEstado}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="a" value="aprobada" /><BotonEnviar enviando="Aprobando…">Aprobar para publicar</BotonEnviar></form>
                )}
                {p.estado === 'aprobada' && (
                  <>
                    <form action={cambiarEstado}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="a" value="borrador" /><button className="btn sec">Volver a revisar</button></form>
                    {instagramConfigurado() && <form action={publicarAhora}><input type="hidden" name="id" value={p.id} /><BotonEnviar className="btn sec" enviando="Publicando… (puede tardar 1 o 2 minutos)">Publicar ahora</BotonEnviar></form>}
                  </>
                )}
                {p.estado === 'publicando' && instagramConfigurado() && (
                  <form action={publicarAhora}><input type="hidden" name="id" value={p.id} /><BotonEnviar className="btn sec" enviando="Revisando…">Revisar si ya terminó</BotonEnviar></form>
                )}
              </div>
            </div>
          </section>
        )
      })}
      {pubs.length === 0 && <p>No hay publicaciones cargadas.</p>}
    </main>
  )
}
