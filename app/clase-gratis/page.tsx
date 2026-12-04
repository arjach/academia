import Link from 'next/link'
import { redirect } from 'next/navigation'
import { sbAdmin } from '@/lib/supabase/server'
import { enviarMail, link } from '@/lib/mail'
import { fechaHora, soloFecha } from '@/lib/fecha'
import { proximaClaseAbierta } from '@/lib/clases-abiertas'
import { MARCA, linkWhatsapp } from '@/lib/marca'

export const metadata = { title: `Clase abierta gratis | ${MARCA.nombre}`, description: 'Una vez por mes, una profe resuelve en vivo ejercicios del ingreso a la universidad. Gratis, con inscripción.' }
export const dynamic = 'force-dynamic'

async function anotarse(form: FormData) {
  'use server'
  const claseId = String(form.get('clase_id'))
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const nombre = String(form.get('nombre') ?? '').trim().slice(0, 80) || null
  const whatsapp = String(form.get('whatsapp') ?? '').replace(/[^\d+ ]/g, '').slice(0, 25) || null
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) redirect('/clase-gratis?error=1')
  const admin = sbAdmin()
  const { data: clase } = await admin.from('clases_abiertas').select('titulo, inicio').eq('id', claseId).single()
  if (!clase) redirect('/clase-gratis')
  const { data: existe } = await admin.from('inscripciones_abiertas').select('token').eq('clase_id', claseId).eq('email', email).maybeSingle()
  if (existe) redirect(`/clase-gratis/entrar?t=${existe.token}`)
  const { data: ins } = await admin.from('inscripciones_abiertas').insert({ clase_id: claseId, email, nombre, whatsapp }).select('token').single()
  if (!ins) redirect('/clase-gratis?error=1')
  await enviarMail(email, `Estás anotado: ${clase.titulo}`,
    `<p>¡Listo! Te esperamos el <b>${fechaHora(clase.inicio)}</b> en la clase abierta <b>${clase.titulo}</b>.</p><p>El día de la clase te mandamos un recordatorio con el link.</p>${link(`/clase-gratis/entrar?t=${ins.token}`, 'Guardar el link de la clase')}`)
  redirect(`/clase-gratis/entrar?t=${ins.token}&nuevo=1`)
}

export default async function ClaseGratis({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  const clase = await proximaClaseAbierta()
  const admin = sbAdmin()
  const [{ data: grabadas }, profe] = await Promise.all([
    admin.from('clases_abiertas').select('id, titulo, inicio, grabacion').not('grabacion', 'is', null).lt('inicio', new Date().toISOString()).order('inicio', { ascending: false }).limit(6),
    clase ? admin.from('profiles').select('nombre, foto_url').eq('id', clase.profe_id).single().then((r) => r.data) : null,
  ])
  return (
    <main style={{ maxWidth: 820 }}>
      <h1>Clase abierta gratis</h1>
      <p className="lead">Una vez por mes, una profe resuelve en vivo ejercicios del ingreso y responde preguntas. Es gratis; solo hay que anotarse.</p>
      {clase ? (
        <section className="card clase-abierta">
          <p className="clase-fecha">{fechaHora(clase.inicio)} · {clase.duracion_min} minutos · por videollamada</p>
          <h2>{clase.titulo}</h2>
          {clase.descripcion && <p>{clase.descripcion}</p>}
          {profe?.nombre && <p className="clase-profe">{profe.foto_url && <img src={profe.foto_url} alt="" />} La da {profe.nombre}</p>}
          <form action={anotarse} className="clase-form">
            <input type="hidden" name="clase_id" value={clase.id} />
            <div className="grid">
              <div><label htmlFor="ca-nombre">Nombre</label><input id="ca-nombre" name="nombre" autoComplete="given-name" /></div>
              <div><label htmlFor="ca-email">Mail</label><input id="ca-email" name="email" type="email" required autoComplete="email" /></div>
              <div><label htmlFor="ca-wa">WhatsApp (opcional)</label><input id="ca-wa" name="whatsapp" type="tel" autoComplete="tel" /></div>
            </div>
            <button className="grande">Anotarme gratis</button>
            {error && <p className="mal" role="alert">Revisá el mail.</p>}
          </form>
        </section>
      ) : (
        <div className="card">
          <p>Todavía no hay fecha para la próxima clase. Anotate al <Link href="/curso-gratis">curso gratis por mail</Link> y te avisamos cuando se abra la inscripción.</p>
          {linkWhatsapp() && <p>También podés <a href={linkWhatsapp('Hola, quiero que me avisen de la próxima clase abierta gratis.')} target="_blank" rel="noopener">pedirnos por WhatsApp</a> que te avisemos.</p>}
        </div>
      )}
      {!!grabadas?.length && (
        <>
          <h2>Clases anteriores</h2>
          <ul className="grabadas">{grabadas.map((g) => <li key={g.id}><a href={g.grabacion!} target="_blank" rel="noopener">{g.titulo}</a> <span className="nota">({soloFecha(g.inicio)})</span></li>)}</ul>
        </>
      )}
    </main>
  )
}
