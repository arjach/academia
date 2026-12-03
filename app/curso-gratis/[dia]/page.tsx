import Link from 'next/link'
import { notFound } from 'next/navigation'
import Md from '@/components/Md'
import { sbAdmin } from '@/lib/supabase/server'
import { LECCIONES, leccion } from '@/lib/curso'

export const metadata = { robots: { index: false } }

export default async function Leccion({ params, searchParams }: { params: Promise<{ dia: string }>; searchParams: Promise<{ t?: string; nuevo?: string }> }) {
  const dia = Number((await params).dia)
  const { t, nuevo } = await searchParams
  const l = leccion(dia)
  if (!l) notFound()
  const { data: sub } = t && /^[0-9a-f-]{36}$/.test(t)
    ? await sbAdmin().from('curso_suscriptores').select('nombre, dia, token').eq('token', t).maybeSingle()
    : { data: null }
  if (!sub) {
    return (
      <main style={{ maxWidth: 640 }}>
        <h1>Esta lección es parte del curso gratis</h1>
        <p className="card">Anotate y te llega una lección por día. <Link href="/curso-gratis">Quiero el curso</Link></p>
      </main>
    )
  }
  const habilitado = Math.max(sub.dia, 1)
  if (dia > habilitado) {
    return (
      <main style={{ maxWidth: 640 }}>
        <h1>Día {dia}: todavía no</h1>
        <p className="card">Esta lección te llega por mail en {dia - habilitado === 1 ? 'el próximo envío' : `${dia - habilitado} días`}. Mientras tanto, <Link href={`/curso-gratis/${habilitado}?t=${t}`}>repasá la del día {habilitado}</Link> o <Link href="/juegos">probá los juegos</Link>.</p>
      </main>
    )
  }
  return (
    <main className="curso" style={{ maxWidth: 760 }}>
      {nuevo && <p className="card ok" role="status">¡Listo{sub.nombre ? `, ${sub.nombre.split(' ')[0]}` : ''}! Esta es la primera lección. Las próximas te llegan por mail, una por día.</p>}
      <nav className="curso-dias" aria-label="Días del curso">
        {LECCIONES.map((x) => x.dia <= habilitado
          ? <Link key={x.dia} href={`/curso-gratis/${x.dia}?t=${t}`} aria-current={x.dia === dia ? 'page' : undefined}>{x.dia}</Link>
          : <span key={x.dia} aria-label={`Día ${x.dia}, todavía no`}>{x.dia}</span>)}
      </nav>
      <p className="nota">Día {dia} de {LECCIONES.length}</p>
      <article className="material">
        <h1>{l.titulo}</h1>
        <Md>{l.cuerpo}</Md>
        <h2>Probate</h2>
        <p>{l.ejercicio.enunciado}</p>
        <details className="curso-respuesta"><summary>Ver la respuesta</summary><p>{l.ejercicio.respuesta}</p></details>
      </article>
      <div className="curso-siguiente">
        {dia === LECCIONES.length
          ? <><Link href="/diagnostico" className="btn grande">Hacer el diagnóstico gratis</Link><Link href="/tienda" className="btn sec">Usar mi código CURSO7</Link></>
          : <p>{dia < habilitado ? <Link href={`/curso-gratis/${dia + 1}?t=${t}`} className="btn">Seguir con el día {dia + 1}</Link> : 'Mañana te llega la próxima lección.'} ¿No querés esperar? <Link href="/diagnostico">Hacé el diagnóstico gratis</Link>.</p>}
      </div>
    </main>
  )
}
