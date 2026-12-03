import Link from 'next/link'
import { sbAdmin } from '@/lib/supabase/server'
import { fechaHora } from '@/lib/fecha'

export const metadata = { robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function Entrar({ searchParams }: { searchParams: Promise<{ t?: string; nuevo?: string }> }) {
  const { t, nuevo } = await searchParams
  const { data: ins } = t && /^[0-9a-f-]{36}$/.test(t)
    ? await sbAdmin().from('inscripciones_abiertas').select('nombre, clases_abiertas(titulo, inicio, duracion_min, link, grabacion)').eq('token', t).maybeSingle()
    : { data: null }
  const c = (ins as any)?.clases_abiertas
  if (!c) return <main style={{ maxWidth: 560 }}><h1>No encontramos tu inscripción</h1><p><Link href="/clase-gratis">Anotate a la próxima clase</Link>.</p></main>
  const inicio = new Date(c.inicio).getTime()
  const ahora = Date.now()
  const abierto = ahora > inicio - 30 * 60e3 && ahora < inicio + (c.duracion_min + 30) * 60e3
  const terminada = ahora >= inicio + (c.duracion_min + 30) * 60e3
  return (
    <main style={{ maxWidth: 620 }}>
      {nuevo && <p className="card ok" role="status">¡Estás anotado{ins?.nombre ? `, ${ins.nombre.split(' ')[0]}` : ''}! Guardá esta página: acá aparece el link para entrar.</p>}
      <h1>{c.titulo}</h1>
      <p className="lead">{fechaHora(c.inicio)} · {c.duracion_min} minutos</p>
      {terminada ? (
        c.grabacion ? <p><a className="btn grande" href={c.grabacion} target="_blank" rel="noopener">Ver la grabación</a></p> : <p className="card">La clase ya terminó. La grabación va a estar en la <Link href="/clase-gratis">página de clases abiertas</Link>.</p>
      ) : abierto && c.link ? (
        <p><a className="btn grande" href={c.link} target="_blank" rel="noopener">Entrar a la clase</a></p>
      ) : (
        <p className="card">El link para entrar aparece acá media hora antes de empezar. El día de la clase también te lo mandamos por mail.</p>
      )}
      <p>Mientras tanto: <Link href="/diagnostico">hacé el diagnóstico gratis</Link> o <Link href="/juegos">jugá un rato</Link>.</p>
    </main>
  )
}
