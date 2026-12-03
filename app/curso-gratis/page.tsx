import { redirect } from 'next/navigation'
import { sbAdmin } from '@/lib/supabase/server'
import { enviarLeccion } from '@/lib/curso-envio'
import { LECCIONES } from '@/lib/curso'
import { MARCA } from '@/lib/marca'

export const metadata = {
  title: `Curso gratis: 7 errores que hacen desaprobar el ingreso | ${MARCA.nombre}`,
  description: 'Una lección corta por día, durante 7 días, con los errores más comunes de matemática y física en el ingreso a la UNS y la UTN.',
}

async function anotarse(form: FormData) {
  'use server'
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const nombre = String(form.get('nombre') ?? '').trim().slice(0, 80) || null
  const whatsapp = String(form.get('whatsapp') ?? '').replace(/[^\d+]/g, '').slice(0, 20) || null
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) redirect('/curso-gratis?error=mail')
  const admin = sbAdmin()
  const { data: existe } = await admin.from('curso_suscriptores').select('id, email, nombre, token, dia, baja').eq('email', email).maybeSingle()
  if (existe) {
    if (existe.baja) await admin.from('curso_suscriptores').update({ baja: false }).eq('id', existe.id)
    redirect(`/curso-gratis/${Math.max(1, existe.dia)}?t=${existe.token}`)
  }
  const { data: sub } = await admin.from('curso_suscriptores').insert({ email, nombre, whatsapp }).select('id, email, nombre, token, dia').single()
  if (!sub) redirect('/curso-gratis?error=1')
  await enviarLeccion(sub, 1)
  redirect(`/curso-gratis/1?t=${sub.token}&nuevo=1`)
}

export default async function CursoGratis({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <main className="curso">
      <section className="curso-hero">
        <div>
          <h1>7 días, 7 errores que hacen desaprobar el ingreso</h1>
          <p className="lead">Una lección corta por día en tu mail, con los errores más comunes de matemática y física y cómo evitarlos. Gratis.</p>
          <form action={anotarse} className="card curso-form">
            <label htmlFor="cg-nombre">Tu nombre</label>
            <input id="cg-nombre" name="nombre" autoComplete="given-name" placeholder="Martina" />
            <label htmlFor="cg-email">Tu mail</label>
            <input id="cg-email" name="email" type="email" required autoComplete="email" placeholder="martina@gmail.com" />
            <label htmlFor="cg-wa">WhatsApp (opcional, para avisarte de clases en vivo gratis)</label>
            <input id="cg-wa" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="291 412 3456" />
            <button className="grande">Quiero el curso gratis</button>
            {error && <p className="mal" role="alert">{error === 'mail' ? 'Revisá el mail: parece que le falta algo.' : 'No se pudo anotar. Probá de nuevo.'}</p>}
            <p className="nota">La primera lección la ves apenas te anotás. Podés darte de baja cuando quieras.</p>
          </form>
        </div>
        <ol className="curso-temario">
          {LECCIONES.map((l) => <li key={l.dia}><span>Día {l.dia}</span>{l.titulo}</li>)}
        </ol>
      </section>
    </main>
  )
}
