import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { usuario, sbAdmin } from '@/lib/supabase/server'
import { enviarMail, link } from '@/lib/mail'
import { fechaHora, diaClave } from '@/lib/fecha'

type Turno = { id: string; profe_id: string; inicio: string; duracion_min: number; link: string | null; alumno_id: string | null; tema: string | null }

async function reservar(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) redirect('/login?next=/clases')
  const turnoId = String(form.get('turno'))
  const tema = String(form.get('tema') ?? '').trim()
  const { error } = await s.rpc('reservar_turno', { turno: turnoId, tema_txt: tema })
  if (error) redirect('/clases?error=' + encodeURIComponent(error.message))

  const admin = sbAdmin()
  const { data: t } = await admin.from('turnos').select('*').eq('id', turnoId).single()
  if (t) {
    const [{ data: profe }, { data: alumno }, { data: perfilAlumno }] = await Promise.all([
      admin.auth.admin.getUserById(t.profe_id),
      admin.auth.admin.getUserById(user.id),
      admin.from('profiles').select('nombre, whatsapp').eq('id', user.id).single(),
    ])
    const cuando = fechaHora(t.inicio)
    await enviarMail(alumno.user?.email, `Clase reservada: ${cuando}`,
      `<p>Tu clase individual quedó reservada para el <b>${cuando}</b> (${t.duracion_min} minutos).</p>${t.link ? `<p>Link de la videollamada: <a href="${t.link}">${t.link}</a></p>` : '<p>La profe te va a mandar el link antes de la clase.</p>'}${link('/clases', 'Ver mis clases')}`)
    await enviarMail(profe.user?.email, `Nueva clase reservada: ${cuando}`,
      `<p><b>${perfilAlumno?.nombre ?? 'Un alumno'}</b> reservó tu turno del <b>${cuando}</b>.</p><p>Tema: ${tema || 'sin especificar'}</p>${perfilAlumno?.whatsapp ? `<p>WhatsApp: ${perfilAlumno.whatsapp}</p>` : ''}${link('/profe', 'Ver mis turnos')}`)
  }
  revalidatePath('/clases')
  redirect('/clases?ok=reservada')
}

async function cancelar(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) redirect('/login?next=/clases')
  const turnoId = String(form.get('turno'))
  const { data: t } = await sbAdmin().from('turnos').select('profe_id, inicio').eq('id', turnoId).single()
  const { error } = await s.rpc('cancelar_turno', { turno: turnoId })
  if (error) redirect('/clases?error=' + encodeURIComponent(error.message))
  if (t) {
    const { data: profe } = await sbAdmin().auth.admin.getUserById(t.profe_id)
    await enviarMail(profe.user?.email, `Clase cancelada: ${fechaHora(t.inicio)}`,
      `<p>El alumno canceló la clase del <b>${fechaHora(t.inicio)}</b>. El turno volvió a quedar libre.</p>`)
  }
  revalidatePath('/clases')
  redirect('/clases?ok=cancelada')
}

export default async function Clases({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const q = await searchParams
  const { s, user } = await usuario()
  if (!user) redirect('/login?next=/clases')

  const [{ data: creditos }, { data: mios }, { data: libres }] = await Promise.all([
    s.rpc('tutorias_disponibles', { uid: user.id }),
    s.from('turnos').select('*').eq('alumno_id', user.id).order('inicio', { ascending: false }),
    s.from('turnos').select('*').is('alumno_id', null).eq('tipo', 'clase').gt('inicio', new Date(Date.now() + 2 * 3600e3).toISOString()).order('inicio').limit(60),
  ])
  const ids = [...new Set([...(mios ?? []), ...(libres ?? [])].map((t: Turno) => t.profe_id))]
  const { data: profes } = ids.length ? await sbAdmin().from('profiles').select('id, nombre').in('id', ids) : { data: [] }
  const nombreProfe = (id: string) => profes?.find((p) => p.id === id)?.nombre ?? 'Profe'

  const ahora = Date.now()
  const proximas = (mios ?? []).filter((t: Turno) => new Date(t.inicio).getTime() + t.duracion_min * 60e3 > ahora).reverse()
  const pasadas = (mios ?? []).filter((t: Turno) => new Date(t.inicio).getTime() + t.duracion_min * 60e3 <= ahora)
  const disponibles = Number(creditos ?? 0)

  const porDia = new Map<string, Turno[]>()
  for (const t of (libres ?? []) as Turno[]) {
    const k = diaClave(t.inicio)
    porDia.set(k, [...(porDia.get(k) ?? []), t])
  }

  return (
    <main>
      <p><Link href="/panel">Volver a mi panel</Link></p>
      <h1>Clases individuales</h1>
      <p className="prosa">Una hora por videollamada con una profe, solo para vos. Traé los ejercicios que te trabaron o pedí repasar un tema antes del examen.</p>

      {q.error && <p className="card mal" role="alert">{q.error}</p>}
      {q.ok === 'reservada' && <p className="card ok">Clase reservada. Te mandamos un mail con los datos.</p>}
      {q.ok === 'cancelada' && <p className="card">Clase cancelada. La podés usar en otro turno.</p>}

      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
        <p style={{ margin: 0 }}>
          {disponibles > 0 ? <>Tenés <b>{disponibles} {disponibles === 1 ? 'clase disponible' : 'clases disponibles'}</b> para reservar.</> : 'No tenés clases disponibles.'}
        </p>
        <Link className={disponibles > 0 ? 'btn sec' : 'btn'} href="/tienda#clases">Comprar una clase</Link>
      </div>

      {proximas.length > 0 && (
        <>
          <h2>Tus próximas clases</h2>
          {proximas.map((t: Turno) => (
            <div key={t.id} className="card destacado">
              <h3 style={{ textTransform: 'capitalize' }}>{fechaHora(t.inicio)}</h3>
              <p>Con {nombreProfe(t.profe_id)}, {t.duracion_min} minutos.{t.tema ? ` Tema: ${t.tema}.` : ''}</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {t.link ? <a className="btn" href={t.link} target="_blank" rel="noopener">Entrar a la videollamada</a> : <span className="nota">La profe te va a mandar el link antes de la clase.</span>}
                {new Date(t.inicio).getTime() - ahora > 24 * 3600e3 && (
                  <form action={cancelar}><input type="hidden" name="turno" value={t.id} /><button className="btn sec">Cancelar</button></form>
                )}
              </div>
            </div>
          ))}
        </>
      )}

      <h2>Turnos libres</h2>
      {porDia.size === 0 ? (
        <p>Por ahora no hay turnos publicados. Las profes suman horarios cada semana: volvé a mirar en unos días.</p>
      ) : (
        [...porDia.entries()].map(([dia, turnos]) => (
          <section key={dia}>
            <h3 style={{ textTransform: 'capitalize', marginTop: 24 }}>{dia}</h3>
            <div className="grid">
              {turnos.map((t) => (
                <div key={t.id} className="card" style={{ margin: 0 }}>
                  <p style={{ margin: 0 }}>
                    <b>{new Date(t.inicio).toLocaleTimeString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit' })} h</b>, {t.duracion_min} min con {nombreProfe(t.profe_id)}
                  </p>
                  {disponibles > 0 ? (
                    <form action={reservar} style={{ marginTop: 10 }}>
                      <input type="hidden" name="turno" value={t.id} />
                      <label htmlFor={`tema-${t.id}`}>¿Qué querés ver?</label>
                      <input id={`tema-${t.id}`} name="tema" placeholder="Inecuaciones con módulo" maxLength={500} />
                      <button>Reservar</button>
                    </form>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ))
      )}

      {pasadas.length > 0 && (
        <>
          <h2>Clases anteriores</h2>
          <table>
            <tbody>
              {pasadas.map((t: Turno) => (
                <tr key={t.id}><td style={{ textTransform: 'capitalize' }}>{fechaHora(t.inicio)}</td><td>{nombreProfe(t.profe_id)}</td><td>{t.tema ?? ''}</td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  )
}
