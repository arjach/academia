import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import PlanTabla from '@/components/PlanTabla'
import { armarPlan, semanasHasta, type Resultado } from '@/lib/plan'
import { fechaCorta } from '@/lib/fecha'
import { usuario, saldoAcumulado } from '@/lib/supabase/server'
import { UNIDADES, pesos } from '@/lib/unidades'

async function guardarExamen(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) return
  await s.from('profiles').update({
    fecha_examen: String(form.get('fecha') ?? '') || null,
    solo_matematica: form.get('solo_mat') === 'on',
  }).eq('id', user.id)
  revalidatePath('/panel')
}

export default async function Panel({ searchParams }: { searchParams: Promise<{ pago?: string }> }) {
  const q = await searchParams
  const { s, user, perfil } = await usuario()
  if (!user) redirect('/login')

  const [{ data: acc }, { data: entregas }, { data: clases }, { data: diag }, { data: puede }, saldo, { data: tutorias }, { data: proxTurno }] = await Promise.all([
    s.from('accesos').select('unidad').eq('user_id', user.id),
    s.from('entregas').select('*, correcciones(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
    s.from('clases').select('*').gte('fecha', new Date(Date.now() - 864e5 * 14).toISOString()).order('fecha'),
    s.from('diagnosticos').select('resultado, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    s.rpc('puede_entregar', { uid: user.id }),
    saldoAcumulado(user.id),
    s.rpc('tutorias_disponibles', { uid: user.id }),
    s.from('turnos').select('inicio').eq('alumno_id', user.id).gt('inicio', new Date().toISOString()).order('inicio').limit(1).maybeSingle(),
  ])
  const unidades = (acc ?? []).map((a) => a.unidad).sort()

  return (
    <main>
      <h1>Hola, {perfil?.nombre ?? 'alumno'}</h1>
      {q.pago === 'ok' && <p className="card ok">¡Pago recibido! El acceso se activa en unos segundos; si no lo ves, recargá la página.</p>}
      {q.pago === 'pendiente' && <p className="card">Tu pago está pendiente. Te habilitamos apenas se acredite.</p>}
      {perfil && perfil.rol !== 'alumno' && (
        <p className="card"><Link href="/profe">Panel de corrección</Link>{perfil.rol === 'admin' && <> · <Link href="/admin">Administración</Link></>}</p>
      )}

      <h2>Mi material</h2>
      {unidades.length ? (
        <div className="grid">
          {unidades.map((u) => (
            <Link key={u} href={`/material/${u}`} className="card" style={{ textDecoration: 'none' }}><b>{u}</b> — {UNIDADES[u] ?? u}</Link>
          ))}
        </div>
      ) : (
        <p className="card">Todavía no tenés material. <Link href="/diagnostico">Hacé el diagnóstico</Link> para saber por dónde empezar.</p>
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
        <label style={{ fontWeight: 400 }}><input type="checkbox" name="solo_mat" defaultChecked={!!perfil?.solo_matematica} style={{ width: 'auto', marginRight: 6 }} />Mi carrera no tiene física</label>
        <button>Guardar</button>
      </form>
      {diag ? (
        <>
          <p>
            {perfil?.fecha_examen ? `Faltan ${semanasHasta(perfil.fecha_examen)} semanas.` : 'Sin fecha cargada, el plan es de 10 semanas.'} Las unidades marcadas
            “a fondo” son las que te costaron en el diagnóstico.
          </p>
          <PlanTabla plan={armarPlan(diag.resultado as Resultado, perfil?.fecha_examen ? semanasHasta(perfil.fecha_examen) : 10, !!perfil?.solo_matematica)} />
        </>
      ) : (
        <p>Hacé el <Link href="/diagnostico">diagnóstico</Link> y tu plan se arma solo según lo que te falta.</p>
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
      {(entregas ?? []).map((e) => (
        <div key={e.id} className="card">
          <b>{e.titulo}</b> {e.unidad && <span className="chip">{e.unidad}</span>} — <span className={e.estado === 'corregida' ? 'ok' : ''}>{e.estado}</span>
          {e.correcciones?.map((c: { id: string; comentario: string; nota: string | null }) => (
            <div key={c.id} style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{c.nota && <p><b>Nota: {c.nota}</b></p>}{c.comentario}</div>
          ))}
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
    </main>
  )
}
