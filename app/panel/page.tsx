import { misGrupos } from '@/lib/grupos-estudio'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import PlanTabla from '@/components/PlanTabla'
import ParabolaAvance from '@/components/ParabolaAvance'
import { armarPlan, semanasHasta, ORDEN, type Resultado } from '@/lib/plan'
import { unidadesDelIngreso } from '@/lib/ingresos'
import { fechaCorta, fechaHora, soloFecha } from '@/lib/fecha'
import { enviarMail, link } from '@/lib/mail'
import { usuario, saldoAcumulado, sbAdmin } from '@/lib/supabase/server'
import { registrarActividad, RESPUESTAS_CHECKIN, type RespuestaCheckin } from '@/lib/seguimiento'
import { UNIDADES, pesos } from '@/lib/unidades'

async function guardarExamen(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) return
  await s.from('profiles').update({
    fecha_examen: String(form.get('fecha') ?? '') || null,
    solo_matematica: form.get('solo_mat') === 'on',
    universidad: ['UNS', 'UTN'].includes(String(form.get('universidad'))) ? String(form.get('universidad')) : null,
  }).eq('id', user.id)
  revalidatePath('/panel')
}

async function guardarDatos(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) return
  const familia = String(form.get('email_familia') ?? '').trim()
  await s.from('profiles').update({
    nombre: String(form.get('nombre') ?? '').trim() || null,
    whatsapp: String(form.get('whatsapp') ?? '').trim() || null,
    email_familia: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(familia) ? familia : null,
  }).eq('id', user.id)
  revalidatePath('/panel')
}

async function checkin(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) return
  const r = String(form.get('respuesta')) as RespuestaCheckin
  if (!(r in RESPUESTAS_CHECKIN)) return
  await s.from('checkins').insert({ respuesta: r, comentario: String(form.get('comentario') ?? '').trim().slice(0, 500) || null })
  revalidatePath('/panel')
}

type Correccion = { id: string; comentario: string; nota: string | null; puntaje: number | null; audio_path: string | null }
type Entrega = { id: string; titulo: string; unidad: string | null; estado: string; correcciones: Correccion[] }

async function reservarBienvenida(form: FormData) {
  'use server'
  const { s, user, perfil } = await usuario()
  if (!user) return
  const turno = String(form.get('turno'))
  const { error } = await s.rpc('reservar_bienvenida', { turno })
  if (error) return
  const { data: t } = await sbAdmin().from('turnos').select('profe_id, inicio').eq('id', turno).single()
  if (t) {
    const { data: pr } = await sbAdmin().auth.admin.getUserById(t.profe_id)
    await enviarMail(pr.user?.email, `Entrevista de bienvenida: ${perfil?.nombre ?? 'alumno nuevo'}`, `<p>${perfil?.nombre ?? 'Un alumno nuevo'} reservó su entrevista de bienvenida para el ${fechaHora(t.inicio)}.</p>${link('/profe', 'Ver mis turnos')}`)
  }
  revalidatePath('/panel')
}

export default async function Panel({ searchParams }: { searchParams: Promise<{ pago?: string; diag?: string }> }) {
  const q = await searchParams
  const { s, user, perfil } = await usuario()
  if (!user) redirect('/login')
  await registrarActividad(user.id)
  // Viene de "Guardalo en tu panel": el diagnóstico que hizo sin cuenta pasa a ser suyo.
  if (q.diag && /^[0-9a-f-]{36}$/.test(q.diag)) {
    const { data: d } = await sbAdmin().from('diagnosticos').update({ user_id: user.id }).eq('id', q.diag).is('user_id', null).select('respuestas').maybeSingle()
    const u = d?.respuestas?._universidad
    if (u === 'UNS' || u === 'UTN') await sbAdmin().from('profiles').update({ universidad: u, solo_matematica: !!d?.respuestas?._solo_matematica }).eq('id', user.id)
  }

  const hace6dias = new Date(Date.now() - 6 * 864e5).toISOString()
  const [{ data: acc }, { data: entregas }, { data: clases }, { data: diag }, { data: puede }, saldo, { data: tutorias }, { data: proxTurno }, { data: hechas }, { count: errPend }, { data: ultimoCheckin }] = await Promise.all([
    s.from('accesos').select('unidad').eq('user_id', user.id),
    s.from('entregas').select('*, correcciones(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
    s.from('clases').select('*').gte('fecha', new Date(Date.now() - 864e5 * 14).toISOString()).order('fecha'),
    s.from('diagnosticos').select('resultado, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    s.rpc('puede_entregar', { uid: user.id }),
    saldoAcumulado(user.id),
    s.rpc('tutorias_disponibles', { uid: user.id }),
    s.from('turnos').select('inicio').eq('alumno_id', user.id).gt('inicio', new Date().toISOString()).order('inicio').limit(1).maybeSingle(),
    s.from('progreso').select('unidad').eq('user_id', user.id),
    s.from('errores').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('repasado', false),
    s.from('checkins').select('created_at').eq('user_id', user.id).gte('created_at', hace6dias).limit(1).maybeSingle(),
  ])

  const admin = sbAdmin()
  // Entrevista de bienvenida: solo con el programa y si todavía no la reservó.
  const { data: compraPrograma } = await admin.from('compras').select('id, productos!inner(tipo)').eq('user_id', user.id).eq('estado', 'aprobada').eq('productos.tipo', 'programa').limit(1).maybeSingle()
  const { data: bienvenida } = compraPrograma
    ? await admin.from('turnos').select('inicio, link').eq('alumno_id', user.id).eq('tipo', 'bienvenida').maybeSingle()
    : { data: null }
  let turnosBienvenida: { id: string; inicio: string }[] = []
  if (compraPrograma && !bienvenida) {
    let q = admin.from('turnos').select('id, inicio, profe_id').eq('tipo', 'bienvenida').is('alumno_id', null)
      .gt('inicio', new Date(Date.now() + 3600e3).toISOString()).lt('inicio', new Date(Date.now() + 14 * 864e5).toISOString()).order('inicio').limit(12)
    if (perfil?.profe_id) q = q.eq('profe_id', perfil.profe_id)
    turnosBienvenida = (await q).data ?? []
  }
  const grupos = await misGrupos(user.id)
  const { data: profe } = perfil?.profe_id
    ? await admin.from('profiles').select('nombre, foto_url, bio, whatsapp').eq('id', perfil.profe_id).single()
    : { data: null }

  // Audios firmados y promedio de cada trabajo práctico (solo si lo hicieron al menos 3 alumnos más).
  const lista = (entregas ?? []) as Entrega[]
  const audios = new Map<string, string>()
  const promedios = new Map<string, { prom: number; n: number }>()
  for (const e of lista) {
    for (const c of e.correcciones ?? []) {
      if (c.audio_path) {
        const { data } = await s.storage.from('audios').createSignedUrl(c.audio_path, 3600)
        if (data?.signedUrl) audios.set(c.id, data.signedUrl)
      }
    }
    if (e.unidad?.startsWith('SIM-') && !promedios.has(e.unidad)) {
      const { data: otros } = await admin.from('correcciones').select('puntaje, entregas!inner(unidad, user_id)')
        .eq('entregas.unidad', e.unidad).neq('entregas.user_id', user.id).not('puntaje', 'is', null)
      const pts = (otros ?? []).map((o) => Number(o.puntaje))
      if (pts.length >= 3) promedios.set(e.unidad, { prom: pts.reduce((a, b) => a + b, 0) / pts.length, n: pts.length })
    }
  }

  const unidades = (acc ?? []).map((a) => a.unidad).filter((u) => UNIDADES[u]).sort()
  const terminadas = new Set((hechas ?? []).map((h) => h.unidad))
  const delIngreso = unidadesDelIngreso((perfil as any)?.universidad, !!perfil?.solo_matematica, ORDEN)
  const total = delIngreso.length
  const nHechas = [...terminadas].filter((u) => delIngreso.includes(u)).length
  const corregidas = lista.filter((e) => e.estado === 'corregida').length
  const wa = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`

  return (
    <main>
      <h1>Hola, {perfil?.nombre ?? 'alumno'}</h1>
      {q.pago === 'ok' && <p className="card ok">¡Pago recibido! El acceso se activa en unos segundos; si no lo ves, recargá la página.</p>}
      {q.pago === 'pendiente' && <p className="card">Tu pago está pendiente. Te habilitamos apenas se acredite.</p>}
      {perfil && perfil.rol !== 'alumno' && (
        <p className="card"><Link href="/profe">Panel de la profe</Link>{perfil.rol === 'admin' && <>{' '}y <Link href="/admin">administración</Link></>}</p>
      )}

      <div className="fila-dos">
        {profe ? (
          <div className="card tu-profe">
            {profe.foto_url ? <img src={profe.foto_url} alt="" className="avatar grande" /> : <span className="avatar grande vacio" aria-hidden="true" />}
            <div>
              <p className="nota" style={{ margin: 0 }}>Tu profe</p>
              <h3 style={{ margin: '0 0 4px' }}>{profe.nombre}</h3>
              {profe.bio && <p style={{ margin: '0 0 8px' }}>{profe.bio}</p>}
              {profe.whatsapp && <a className="btn sec" href={wa(profe.whatsapp)}>Escribile por WhatsApp</a>}
            </div>
          </div>
        ) : (
          <div className="card"><h3>Tu profe</h3><p style={{ margin: 0 }}>Cuando empieces con un pack o el programa, te asignamos una profe que va a seguir tu avance.</p></div>
        )}

        {!ultimoCheckin ? (
          <form action={checkin} className="card">
            <h3>¿Cómo te fue esta semana?</h3>
            <p className="nota" style={{ marginTop: 0 }}>Tu profe lo ve y, si te trabaste, te escribe.</p>
            <input name="comentario" placeholder="Algo que quieras contarle (opcional)" maxLength={500} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(Object.keys(RESPUESTAS_CHECKIN) as RespuestaCheckin[]).map((r) => (
                <button key={r} name="respuesta" value={r} className={r === 'bien' ? 'btn' : 'btn sec'}>{RESPUESTAS_CHECKIN[r]}</button>
              ))}
            </div>
          </form>
        ) : (
          <div className="card"><h3>¿Cómo te fue esta semana?</h3><p style={{ margin: 0 }}>Gracias por contarnos. La semana que viene te volvemos a preguntar.</p></div>
        )}
      </div>

      <h2>Tu avance</h2>
      <div className="avance">
        <ParabolaAvance hechas={nHechas} total={total} examen={perfil?.fecha_examen ? soloFecha(perfil.fecha_examen + 'T12:00:00-03:00') : null} />
        <ul className="cifras">
          <li><b>{nHechas} de {total}</b> unidades terminadas</li>
          <li><b>{corregidas}</b> {corregidas === 1 ? 'entrega corregida' : 'entregas corregidas'}</li>
          <li><b>{errPend ?? 0}</b> errores para repasar en tu <Link href="/cuaderno">cuaderno de errores</Link></li>
        </ul>
      </div>

      <p className="card consulta-aviso"><b>¿Te trabaste con un ejercicio?</b> Mandale una foto a una profe y te responde en menos de 24 horas. <Link href="/consultas" className="btn sec">Hacer una consulta</Link></p>

      <h2>Mi material</h2>
      {unidades.length ? (
        <div className="grid">
          {unidades.map((u) => (
            <Link key={u} href={`/material/${u}`} className="card" style={{ textDecoration: 'none', margin: 0 }}>
              <b>{u}</b> {UNIDADES[u] ?? u} {terminadas.has(u) && <span className="chip ok">Terminada</span>}
            </Link>
          ))}
        </div>
      ) : (
        <p className="card">Todavía no tenés material. Mirá el <Link href="/temario">temario</Link> o <Link href="/diagnostico">hacé el diagnóstico</Link> para saber por dónde empezar.</p>
      )}
      {unidades.some((u) => /^[MF]\d$/.test(u)) && (
        <p className="acciones-material">
          <Link href="/tp-online" className="btn">Hacer un trabajo práctico online</Link>
          <span>Ocho ejercicios con reloj y nota. Para practicar una unidad, entrá a su material y tocá «Practicar». Y si querés un recreo, <Link href="/juegos">probá los juegos</Link>.</span>
        </p>
      )}
      <p><Link href="/material/RES">Resúmenes de todas las unidades (gratis)</Link></p>
      {saldo > 0 && <p>Acumulaste {pesos(saldo)} para descontar del <Link href="/tienda">programa completo</Link>.</p>}

      {diag && (
        <>
          <h2>Último diagnóstico</h2>
          <p className="card">
            {Object.entries(diag.resultado as Record<string, { bien: number; total: number }>).map(([u, x]) => (
              <span key={u} className={'chip ' + (x.bien / x.total < 0.7 ? 'mal' : 'ok')}>{u} {x.bien}/{x.total}</span>
            ))}
          </p>
        </>
      )}

      <h2>Mi plan de estudio</h2>
      <form action={guardarExamen} className="card" style={{ display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap' }}>
        <div><label>Fecha de tu examen</label><input type="date" name="fecha" defaultValue={perfil?.fecha_examen ?? ''} style={{ margin: 0 }} /></div>
        <div><label htmlFor="univ">¿Dónde rendís?</label>
          <select id="univ" name="universidad" defaultValue={(perfil as any)?.universidad ?? ''} style={{ margin: 0 }}>
            <option value="">Otra universidad o todavía no sé</option><option value="UNS">UNS</option><option value="UTN">UTN Bahía Blanca</option>
          </select>
        </div>
        <label style={{ fontWeight: 400 }}><input type="checkbox" name="solo_mat" defaultChecked={!!perfil?.solo_matematica} style={{ width: 'auto', marginRight: 6 }} />Mi carrera no tiene física</label>
        <button>Guardar</button>
      </form>
      {diag ? (
        <>
          <p>
            {perfil?.fecha_examen ? `Faltan ${semanasHasta(perfil.fecha_examen)} semanas.` : 'Sin fecha cargada, el plan es de 10 semanas.'} Las unidades marcadas
            “a fondo” son las que te costaron en el diagnóstico.{(perfil as any)?.universidad ? ` El plan incluye solo lo que entra en el ingreso de la ${(perfil as any).universidad}.` : ' Elegí dónde rendís y el plan se ajusta a lo que entra en tu examen.'}
          </p>
          <PlanTabla plan={armarPlan(diag.resultado as Resultado, perfil?.fecha_examen ? semanasHasta(perfil.fecha_examen) : 10, !!perfil?.solo_matematica, (perfil as any)?.universidad)} />
        </>
      ) : (
        <p>Hacé el <Link href="/diagnostico">diagnóstico</Link> y tu plan se arma solo según lo que te falta.</p>
      )}

      {compraPrograma && (
        <section className="card bienvenida">
          <h2 style={{ marginTop: 0 }}>Tu entrevista de bienvenida</h2>
          {bienvenida ? (
            <p>Reservada para el <b>{fechaHora(bienvenida.inicio)}</b>.{bienvenida.link && <> <a href={bienvenida.link} target="_blank" rel="noopener">Link de la videollamada</a>.</>}</p>
          ) : turnosBienvenida.length ? (
            <>
              <p>15 minutos por videollamada con {profe?.nombre ?? 'tu profe'} para conocerte y ajustar tu plan. Elegí un horario:</p>
              <div className="bienvenida-turnos">
                {turnosBienvenida.map((t) => (
                  <form key={t.id} action={reservarBienvenida}><input type="hidden" name="turno" value={t.id} /><button className="btn sec">{fechaHora(t.inicio)}</button></form>
                ))}
              </div>
            </>
          ) : (
            <p>Tu profe va a publicar horarios para una charla de 15 minutos. Te avisamos por mail.</p>
          )}
        </section>
      )}

      {grupos.length > 0 && (
        <>
          <h2>Mis grupos</h2>
          {grupos.map((g) => (
            <div key={g.id} className="card">
              <p style={{ margin: 0 }}><b>{g.nombre}</b> {g.tipo === 'maraton' && <span className="chip fuerte">Maratón</span>}<br />{g.horario}{g.profe?.nombre && <> · con {g.profe.nombre}</>}</p>
              {g.link && <p style={{ marginBottom: 0 }}><a className="btn" href={g.link} target="_blank" rel="noopener">Entrar a la clase</a></p>}
            </div>
          ))}
        </>
      )}

      <h2>Clases individuales</h2>
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <p style={{ margin: 0 }}>
          {proxTurno ? <>Tu próxima clase: <b>{fechaCorta(proxTurno.inicio)}</b>.</> : 'Una hora en vivo con una profe, solo para vos.'}
          {Number(tutorias ?? 0) > 0 && <> Tenés {Number(tutorias)} para reservar.</>}
        </p>
        <Link className="btn sec" href="/clases">{Number(tutorias ?? 0) > 0 ? 'Reservar turno' : 'Ver clases individuales'}</Link>
      </div>

      <h2>Mis entregas</h2>
      {puede ? <Link className="btn" href="/entregas/nueva">Subir una entrega</Link> : <p>Para mandar entregas a corregir necesitás el programa o una <Link href="/tienda">corrección</Link>.</p>}
      {lista.map((e) => (
        <div key={e.id} className="card">
          <b>{e.titulo}</b> {e.unidad && <span className="chip">{e.unidad.replace('SIM-', 'Trabajo práctico ')}</span>}{' '}
          <span className={e.estado === 'corregida' ? 'ok' : 'nota'}>{e.estado === 'corregida' ? 'Corregida' : 'Esperando corrección'}</span>
          {e.correcciones?.map((c) => {
            const prom = e.unidad ? promedios.get(e.unidad) : undefined
            return (
              <div key={c.id} style={{ marginTop: 10 }}>
                {c.puntaje !== null && (
                  <p style={{ margin: '0 0 6px' }}>
                    <b>Puntaje: {String(c.puntaje).replace('.', ',')} de 10.</b>
                    {prom && <span className="nota"> El promedio de los demás alumnos en este trabajo práctico es {prom.prom.toFixed(1).replace('.', ',')}.</span>}
                  </p>
                )}
                {c.nota && <p style={{ margin: '0 0 6px' }}><b>Nota: {c.nota}</b></p>}
                {audios.get(c.id) && <audio controls src={audios.get(c.id)} style={{ width: '100%', margin: '4px 0 8px' }} />}
                <div style={{ whiteSpace: 'pre-wrap' }}>{c.comentario}</div>
              </div>
            )
          })}
        </div>
      ))}

      {!!clases?.length && (
        <>
          <h2>Clases grupales en vivo</h2>
          <table>
            <tbody>
              {clases.map((c) => (
                <tr key={c.id}>
                  <td>{fechaCorta(c.fecha)}</td>
                  <td>{c.titulo}</td>
                  <td>{c.grabacion ? <a href={c.grabacion}>Grabación</a> : c.link ? <a href={c.link}>Entrar</a> : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h2>Mis datos</h2>
      <form action={guardarDatos} className="card">
        <div className="grid">
          <div><label htmlFor="nombre">Nombre</label><input id="nombre" name="nombre" defaultValue={perfil?.nombre ?? ''} /></div>
          <div><label htmlFor="whatsapp">WhatsApp</label><input id="whatsapp" name="whatsapp" defaultValue={perfil?.whatsapp ?? ''} placeholder="291 555 1234" /></div>
        </div>
        <label htmlFor="email_familia">Mail de tu mamá, papá o tutor (opcional)</label>
        <input id="email_familia" name="email_familia" type="email" defaultValue={perfil?.email_familia ?? ''} placeholder="familia@gmail.com" />
        <p className="nota" style={{ marginTop: -6 }}>Si lo cargás, le mandamos un resumen corto de tu avance una vez por mes. Lo podés borrar cuando quieras.</p>
        <button>Guardar</button>
      </form>
    </main>
  )
}
