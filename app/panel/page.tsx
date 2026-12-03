import Link from 'next/link'
import { redirect } from 'next/navigation'
import { usuario, saldoAcumulado } from '@/lib/supabase/server'
import { UNIDADES, pesos } from '@/lib/unidades'

export default async function Panel({ searchParams }: { searchParams: Promise<{ pago?: string }> }) {
  const q = await searchParams
  const { s, user, perfil } = await usuario()
  if (!user) redirect('/login')

  const [{ data: acc }, { data: entregas }, { data: clases }, { data: diag }, { data: puede }, saldo] = await Promise.all([
    s.from('accesos').select('unidad').eq('user_id', user.id),
    s.from('entregas').select('*, correcciones(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
    s.from('clases').select('*').gte('fecha', new Date(Date.now() - 864e5 * 14).toISOString()).order('fecha'),
    s.from('diagnosticos').select('resultado, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    s.rpc('puede_entregar', { uid: user.id }),
    saldoAcumulado(user.id),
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
          <h2>Clases en vivo</h2>
          <table>
            <tbody>
              {clases.map((c) => (
                <tr key={c.id}>
                  <td>{new Date(c.fecha).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' })}</td>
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
