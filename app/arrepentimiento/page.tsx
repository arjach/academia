import { redirect } from 'next/navigation'
import Link from 'next/link'
import crypto from 'crypto'
import { sbAdmin } from '@/lib/supabase/server'
import { enviarMail } from '@/lib/mail'
import { MARCA, dato } from '@/lib/marca'

export const metadata = { title: `Botón de arrepentimiento | ${MARCA.nombre}` }

// Solicitud de revocación (Ley 24.240 art. 34, CCyC art. 1110, Disposición SSDCyLC 954/2025).
// Sin registración ni login: se genera el código al instante y se avisa por mail al consumidor y a la administración.
async function solicitar(form: FormData) {
  'use server'
  const nombre = String(form.get('nombre') ?? '').trim().slice(0, 120)
  const email = String(form.get('email') ?? '').trim().slice(0, 200)
  const detalle = String(form.get('detalle') ?? '').trim().slice(0, 1000)
  if (!nombre || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !detalle) redirect('/arrepentimiento?error=1')

  const codigo = 'ARR-' + crypto.randomBytes(4).toString('hex').toUpperCase()
  const admin = sbAdmin()
  const { error } = await admin.from('arrepentimientos').insert({ codigo, nombre, email, detalle, motivo: String(form.get('motivo') ?? '').trim().slice(0, 500) || null })
  if (error) redirect('/arrepentimiento?error=2')

  await enviarMail(email, `Recibimos tu solicitud de arrepentimiento (${codigo})`,
    `<p>Hola ${nombre}. Recibimos tu solicitud de revocación de compra.</p><p><b>Código de tu solicitud: ${codigo}</b></p><p>Detalle: ${detalle}</p><p>Vamos a gestionar la devolución por el mismo medio de pago. Cualquier consulta, respondé este mail.</p><p>${MARCA.nombre}</p>`)
  const { data: admins } = await admin.from('profiles').select('id').eq('rol', 'admin')
  for (const a of admins ?? []) {
    const { data: u } = await admin.auth.admin.getUserById(a.id)
    await enviarMail(u.user?.email, `Solicitud de arrepentimiento ${codigo}`,
      `<p><b>${nombre}</b> (${email}) pidió revocar una compra.</p><p>Detalle: ${detalle}</p><p>Hay que confirmarle y devolver el dinero desde Mercado Pago. Plazo para informarle el código: 24 horas (ya se le mostró en pantalla y se le mandó por mail).</p>`)
  }
  redirect(`/arrepentimiento?codigo=${codigo}`)
}

export default async function Arrepentimiento({ searchParams }: { searchParams: Promise<{ codigo?: string; error?: string }> }) {
  const q = await searchParams
  if (q.codigo) {
    return (
      <main style={{ maxWidth: 680 }}>
        <h1>Recibimos tu solicitud</h1>
        <p className="card destacado">Código de tu solicitud: <b style={{ fontSize: '1.3rem' }}>{q.codigo}</b></p>
        <p>Guardalo. También te lo mandamos por mail. Vamos a gestionar la devolución por el mismo medio de pago que usaste.</p>
        <p><Link href="/">Volver al inicio</Link></p>
      </main>
    )
  }
  return (
    <main style={{ maxWidth: 680 }}>
      <h1>Botón de arrepentimiento</h1>
      <p>
        Podés revocar tu compra dentro de los 10 días corridos desde que la hiciste, sin dar motivos, según el artículo 34 de la Ley 24.240 y
        el artículo 1110 del Código Civil y Comercial. No necesitás cuenta ni iniciar sesión. Al enviar el formulario te mostramos el código
        de tu solicitud y te lo mandamos por mail.
      </p>
      <p className="nota">
        No aplica si el servicio ya fue efectivamente utilizado, por ejemplo una corrección ya entregada o una clase ya dada. Ver los{' '}
        <Link href="/terminos">términos y condiciones</Link>.
      </p>
      {q.error && <p className="card mal" role="alert">Revisá los datos: necesitamos tu nombre, un mail válido y qué compraste.</p>}
      <form action={solicitar} className="card">
        <label htmlFor="nombre">Nombre y apellido</label>
        <input id="nombre" name="nombre" required maxLength={120} />
        <label htmlFor="email">Mail con el que compraste</label>
        <input id="email" name="email" type="email" required maxLength={200} />
        <label htmlFor="detalle">Qué compraste y cuándo</label>
        <input id="detalle" name="detalle" required maxLength={1000} placeholder="Pack M3, el 2 de diciembre" />
        <label htmlFor="motivo">Motivo (opcional)</label>
        <textarea id="motivo" name="motivo" rows={3} maxLength={500} />
        <button className="btn grande">Enviar solicitud de arrepentimiento</button>
      </form>
      <p className="nota">Consultas: {dato(MARCA.email)}</p>
    </main>
  )
}
