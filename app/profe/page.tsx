import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import GrabadorAudio from '@/components/GrabadorAudio'
import SubirFoto from '@/components/SubirFoto'
import { usuario, sbAdmin } from '@/lib/supabase/server'
import { enviarMail, link } from '@/lib/mail'
import { fechaHora, soloFecha, desdeFormulario } from '@/lib/fecha'
import { RESPUESTAS_CHECKIN, type RespuestaCheckin } from '@/lib/seguimiento'
import { ClasesAbiertasProfe, GruposProfe, VideosProfe } from '@/components/profe/SeccionesProfe'
import { MATERIAS } from '@/lib/profes'

async function corregir(form: FormData) {
  'use server'
  const { s, perfil } = await usuario()
  if (!perfil || perfil.rol === 'alumno') return
  const entregaId = String(form.get('entrega_id'))
  const puntajeTxt = String(form.get('puntaje') ?? '').replace(',', '.').trim()
  const puntaje = puntajeTxt === '' ? null : Math.min(10, Math.max(0, Number(puntajeTxt)))
  const audio = String(form.get('audio_path') ?? '') || null
  const { error } = await s.from('correcciones').insert({
    entrega_id: entregaId,
    comentario: String(form.get('comentario') ?? '').trim() || (audio ? 'Te dejé la devolución en el audio.' : ''),
    nota: String(form.get('nota') ?? '') || null,
    minutos: Number(form.get('minutos')) || null,
    puntaje: Number.isFinite(puntaje) ? puntaje : null,
    audio_path: audio,
  })
  if (error) return
  const { data: e } = await s.from('entregas').update({ estado: 'corregida' }).eq('id', entregaId).select('user_id, titulo, unidad').single()
  if (!e) return
  const errores = String(form.get('errores') ?? '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 20)
  if (errores.length) await s.from('errores').insert(errores.map((texto) => ({ user_id: e.user_id, entrega_id: entregaId, unidad: e.unidad, texto })))
  const { data: u } = await sbAdmin().auth.admin.getUserById(e.user_id)
  await enviarMail(u.user?.email, `Tu corrección está lista: ${e.titulo}`,
    `<p>${perfil.nombre ?? 'Tu profe'} corrigió <b>${e.titulo}</b>${audio ? ' y te dejó una devolución por audio' : ''}.</p>${errores.length ? `<p>Sumó ${errores.length} ${errores.length === 1 ? 'error' : 'errores'} a tu cuaderno para repasar.</p>` : ''}${link('/panel', 'Ver la corrección')}`)
  revalidatePath('/profe')
}

async function responderConsulta(form: FormData) {
  'use server'
  const { s, user, perfil } = await usuario()
  if (!user || !perfil || perfil.rol === 'alumno') return
  const id = String(form.get('consulta_id'))
  const audio = String(form.get('audio_path') ?? '') || null
  const respuesta = String(form.get('respuesta') ?? '').trim()
  if (!respuesta && !audio) return
  const { data: c } = await s.from('consultas').update({
    estado: 'respondida', profe_id: user.id, respuesta: respuesta || null, audio_path: audio,
    minutos: Number(form.get('minutos')) || null, respondida_at: new Date().toISOString(),
  }).eq('id', id).eq('estado', 'pendiente').select('user_id').single()
  if (!c) return
  const { data: u } = await sbAdmin().auth.admin.getUserById(c.user_id)
  await enviarMail(u.user?.email, 'Te respondieron la consulta',
    `<p>${perfil.nombre ?? 'Tu profe'} respondió tu consulta${audio ? ' con un audio' : ''}.</p>${link('/consultas', 'Ver la respuesta')}`)
  revalidatePath('/profe')
}

async function guardarPerfil(form: FormData) {
  'use server'
  const { s, user, perfil } = await usuario()
  if (!user || !perfil || perfil.rol === 'alumno') return
  await s.from('profiles').update({
    nombre: String(form.get('nombre') ?? '').trim() || null,
    whatsapp: String(form.get('whatsapp') ?? '').trim() || null,
    bio: String(form.get('bio') ?? '').trim().slice(0, 300) || null,
    foto_url: String(form.get('foto_url') ?? '') || null,
    materia: ['matematica', 'fisica', 'ambas'].includes(String(form.get('materia'))) ? String(form.get('materia')) : null,
  }).eq('id', user.id)
  revalidatePath('/profe')
}

async function publicarTurnos(form: FormData) {
  'use server'
  const { s, user, perfil } = await usuario()
  if (!user || !perfil || perfil.rol === 'alumno') return
  const inicio = new Date(desdeFormulario(String(form.get('dia')), String(form.get('hora'))))
  const semanas = Math.min(12, Math.max(1, Number(form.get('semanas')) || 1))
  const bienvenida = form.get('tipo') === 'bienvenida'
  const duracion = bienvenida ? 15 : Math.min(180, Math.max(15, Number(form.get('duracion')) || 60))
  const linkClase = String(form.get('link') ?? '').trim() || null
  const filas = Array.from({ length: semanas }, (_, i) => ({
    profe_id: user.id,
    inicio: new Date(inicio.getTime() + i * 7 * 864e5).toISOString(),
    duracion_min: duracion,
    link: linkClase,
    tipo: bienvenida ? 'bienvenida' : 'clase',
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

const diasDesde = (f: string | null) => (f ? Math.floor((Date.now() - new Date(f).getTime()) / 864e5) : null)
const wa = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`

export default async function Profe() {
  const { s, user, perfil } = await usuario()
  if (!user || !perfil || perfil.rol === 'alumno') redirect('/panel')
  const esAdmin = perfil.rol === 'admin'

  let consultaAlumnos = s.from('profiles').select('id, nombre, whatsapp, ultima_actividad, fecha_examen, profe_id').eq('rol', 'alumno')
  if (!esAdmin) consultaAlumnos = consultaAlumnos.eq('profe_id', user.id)
  const [{ data: pendientes }, { data: turnos }, { data: alumnos }] = await Promise.all([
    s.from('entregas').select('*, profiles(nombre, whatsapp, profe_id)').eq('estado', 'pendiente').order('created_at'),
    s.from('turnos').select('*').eq('profe_id', user.id).gt('inicio', new Date(Date.now() - 3600e3).toISOString()).order('inicio'),
    consultaAlumnos.order('ultima_actividad', { ascending: true, nullsFirst: true }),
  ])
  const ids = (alumnos ?? []).map((a) => a.id)
  const [{ data: checkins }, { data: progreso }, { data: errores }] = ids.length
    ? await Promise.all([
        s.from('checkins').select('user_id, respuesta, comentario, created_at').in('user_id', ids).order('created_at', { ascending: false }),
        s.from('progreso').select('user_id, unidad').in('user_id', ids),
        s.from('errores').select('user_id').in('user_id', ids).eq('repasado', false),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }]

  const reservadosIds = [...new Set((turnos ?? []).map((t) => t.alumno_id).filter(Boolean))] as string[]
  const { data: reservados } = reservadosIds.length ? await s.from('profiles').select('id, nombre, whatsapp').in('id', reservadosIds) : { data: [] }

  const { data: consultas } = await s.from('consultas').select('*, alumno:profiles!consultas_user_id_fkey(nombre, profe_id)').eq('estado', 'pendiente').order('created_at')
  const consultasConFoto = await Promise.all((consultas ?? []).map(async (c: any) => ({
    ...c,
    url: c.foto_path ? (await s.storage.from('entregas').createSignedUrl(c.foto_path, 3600)).data?.signedUrl : null,
  })))

  const conLinks = await Promise.all(
    (pendientes ?? []).map(async (e) => {
      const { data } = await s.storage.from('entregas').createSignedUrl(e.archivo_path, 3600)
      return { ...e, url: data?.signedUrl }
    })
  )

  return (
    <main>
      <h1>Panel de la profe</h1>

      <h2>Mis alumnos</h2>
      {(alumnos ?? []).length === 0 ? (
        <p>{esAdmin ? 'Todavía no hay alumnos registrados.' : 'Todavía no tenés alumnos asignados. Se asignan solos cuando alguien compra, o desde la administración.'}</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead><tr><th>Alumno</th><th>Última vez</th><th>¿Cómo le fue?</th><th>Avance</th></tr></thead>
            <tbody>
              {(alumnos ?? []).map((a) => {
                const dias = diasDesde(a.ultima_actividad)
                const ci = (checkins ?? []).find((c) => c.user_id === a.id)
                const hechas = (progreso ?? []).filter((p) => p.user_id === a.id && /^[MF]\d$/.test(p.unidad)).length
                const errs = (errores ?? []).filter((x) => x.user_id === a.id).length
                return (
                  <tr key={a.id}>
                    <td><b>{a.nombre}</b>{a.whatsapp && <><br /><a href={wa(a.whatsapp)}>WhatsApp</a></>}{a.fecha_examen && <><br /><span className="nota">Examen: {soloFecha(a.fecha_examen + 'T12:00:00-03:00')}</span></>}</td>
                    <td className={dias === null || dias >= 7 ? 'mal' : ''}>{dias === null ? 'Nunca entró' : dias === 0 ? 'Hoy' : `Hace ${dias} ${dias === 1 ? 'día' : 'días'}`}</td>
                    <td>{ci ? <><span className={'chip' + (ci.respuesta === 'trabado' ? ' mal' : ci.respuesta === 'bien' ? ' ok' : '')}>{RESPUESTAS_CHECKIN[ci.respuesta as RespuestaCheckin]}</span><span className="nota"> {soloFecha(ci.created_at)}</span>{ci.comentario && <><br />{ci.comentario}</>}</> : <span className="nota">Sin respuesta</span>}</td>
                    <td>{hechas} unidades terminadas<br /><span className="nota">{errs} errores por repasar</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <h2 id="consultas">Consultas con foto ({consultasConFoto.length})</h2>
      <p>Prometemos respuesta en menos de 24 horas. Un audio de un minuto suele alcanzar.</p>
      {consultasConFoto.length === 0 && <p className="nota">No hay consultas esperando.</p>}
      {consultasConFoto.map((c) => {
        const horas = Math.floor((Date.now() - new Date(c.created_at).getTime()) / 36e5)
        return (
          <div key={c.id} className="card">
            <p>
              <b>{c.alumno?.nombre ?? 'Alumno'}</b> {c.unidad && <span className="chip">{c.unidad}</span>}
              {c.alumno?.profe_id === user.id && <span className="chip fuerte">Tu alumno</span>}
              <span className={horas >= 20 ? 'chip mal' : 'chip'}>{horas < 1 ? 'Recién' : `Hace ${horas} h`}</span>
            </p>
            {c.url && <a href={c.url} target="_blank"><img src={c.url} alt="Foto de la consulta" className="consulta-img" /></a>}
            <p style={{ whiteSpace: 'pre-wrap' }}>{c.texto}</p>
            <form action={responderConsulta}>
              <input type="hidden" name="consulta_id" value={c.id} />
              <GrabadorAudio alumnoId={c.user_id} entregaId={`consulta-${c.id}`} />
              <label htmlFor={`r-${c.id}`}>Respuesta escrita</label>
              <textarea id={`r-${c.id}`} name="respuesta" rows={3} placeholder="Si grabaste un audio, puede quedar vacío." />
              <div className="grid"><div><label>Minutos que te llevó</label><input name="minutos" type="number" min={1} /></div></div>
              <button>Enviar respuesta</button>
            </form>
          </div>
        )
      })}

      <h2>Correcciones pendientes ({conLinks.length})</h2>
      <p>Las más viejas primero. Al guardar, el alumno ve la devolución en su panel y le llega un mail.</p>
      {conLinks.map((e) => (
        <div key={e.id} className="card">
          <p>
            <b>{e.titulo}</b> {e.unidad && <span className="chip">{e.unidad.replace('SIM-', 'Trabajo práctico ')}</span>} de {e.profiles?.nombre}
            {e.profiles?.profe_id === user.id && <span className="chip fuerte">Tu alumno</span>}. Enviada el {soloFecha(e.created_at)}.
          </p>
          {e.url && <p><a className="btn sec" href={e.url} target="_blank">Abrir la entrega</a></p>}
          <form action={corregir}>
            <input type="hidden" name="entrega_id" value={e.id} />
            <GrabadorAudio alumnoId={e.user_id} entregaId={e.id} />
            <label htmlFor={`c-${e.id}`}>Devolución escrita</label>
            <textarea id={`c-${e.id}`} name="comentario" rows={5} placeholder="Qué hizo bien, dónde falló y qué repasar. Si grabaste un audio, puede quedar vacío." />
            <label htmlFor={`e-${e.id}`}>Errores para su cuaderno (uno por línea)</label>
            <textarea id={`e-${e.id}`} name="errores" rows={3} placeholder={'Al dividir por −2 no invirtió la desigualdad\nOlvidó verificar la solución de la ecuación con raíz'} />
            <div className="grid">
              <div><label>Puntaje de 0 a 10 (para trabajos prácticos)</label><input name="puntaje" inputMode="decimal" placeholder="7,5" /></div>
              <div><label>Nota o comentario corto (opcional)</label><input name="nota" placeholder="Muy buen planteo" /></div>
              <div><label>Minutos que te llevó</label><input name="minutos" type="number" min={1} /></div>
            </div>
            <button>Guardar corrección</button>
          </form>
        </div>
      ))}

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
        <label className="check"><input type="checkbox" name="tipo" value="bienvenida" /> Es para entrevistas de bienvenida (15 minutos, gratis para quien compra el programa)</label>
        <label htmlFor="link">Link de Meet o Zoom (opcional, se lo mandamos al alumno al reservar)</label>
        <input id="link" name="link" type="url" placeholder="https://meet.google.com/abc-defg-hij" />
        <button>Publicar turno</button>
      </form>
      {(turnos ?? []).length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead><tr><th>Cuándo</th><th>Alumno y tema</th><th>Link</th><th></th></tr></thead>
            <tbody>
              {(turnos ?? []).map((t) => {
                const a = t.alumno_id ? reservados?.find((r) => r.id === t.alumno_id) : null
                return (
                  <tr key={t.id}>
                    <td style={{ textTransform: 'capitalize' }}>{fechaHora(t.inicio)}<br /><span className="nota">{t.duracion_min} min</span>{t.tipo === 'bienvenida' && <><br /><span className="chip fuerte">Bienvenida</span></>}</td>
                    <td>{a ? <><b>{a.nombre}</b>{a.whatsapp && <><br /><a href={wa(a.whatsapp)}>WhatsApp {a.whatsapp}</a></>}<br /><span className="nota">{t.tema || 'Sin tema indicado'}</span></> : <span className="chip">Libre</span>}</td>
                    <td>
                      <form action={cambiarLink} style={{ display: 'flex', gap: 6 }}>
                        <input type="hidden" name="turno" value={t.id} />
                        <input name="link" type="url" defaultValue={t.link ?? ''} placeholder="Link" style={{ margin: 0, minWidth: 160 }} />
                        <button className="btn sec">Guardar</button>
                      </form>
                    </td>
                    <td>{!t.alumno_id && <form action={borrarTurno}><input type="hidden" name="turno" value={t.id} /><button className="btn sec">Borrar</button></form>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <GruposProfe userId={user.id} esAdmin={esAdmin} />

      <ClasesAbiertasProfe />

      <VideosProfe userId={user.id} />

      <h2>Mi perfil</h2>
      <form action={guardarPerfil} className="card">
        <p style={{ marginTop: 0 }}>Tu foto, tu nombre y esta presentación aparecen en el inicio de la página, en las unidades de tu materia y en el panel de tus alumnos.</p>
        <label>Foto</label>
        <SubirFoto userId={user.id} actual={perfil.foto_url} />
        <div className="grid">
          <div><label htmlFor="p-nombre">Nombre</label><input id="p-nombre" name="nombre" defaultValue={perfil.nombre ?? ''} /></div>
          <div><label htmlFor="p-wa">WhatsApp</label><input id="p-wa" name="whatsapp" defaultValue={perfil.whatsapp ?? ''} placeholder="291 555 1234" /></div>
        </div>
        <label htmlFor="p-materia">Qué enseñás (se muestra en cada unidad de esa materia)</label>
        <select id="p-materia" name="materia" defaultValue={(perfil as any).materia ?? ''}>
          <option value="">Sin indicar</option>
          {Object.entries(MATERIAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label htmlFor="p-bio">Presentación corta</label>
        <textarea id="p-bio" name="bio" rows={3} maxLength={300} defaultValue={perfil.bio ?? ''} placeholder="Profe de matemática hace 20 años. Me encanta cuando algo que parecía imposible sale." />
        <button>Guardar perfil</button>
      </form>
    </main>
  )
}
