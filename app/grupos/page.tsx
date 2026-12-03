import Link from 'next/link'
import { redirect } from 'next/navigation'
import { sbAdmin } from '@/lib/supabase/server'
import { enviarMail, link } from '@/lib/mail'
import { MARCA } from '@/lib/marca'

export const metadata = {
  title: `Grupos y colegios | ${MARCA.nombre}`,
  description: 'Descuentos para grupos de amigos y convenios con colegios para preparar el ingreso a la UNS y la UTN.',
}

async function pedir(form: FormData) {
  'use server'
  const tipo = String(form.get('tipo'))
  const datos = {
    tipo: ['amigos', 'colegio', 'profe'].includes(tipo) ? tipo : 'amigos',
    nombre: String(form.get('nombre') ?? '').trim().slice(0, 100),
    institucion: String(form.get('institucion') ?? '').trim().slice(0, 120) || null,
    email: String(form.get('email') ?? '').trim().toLowerCase().slice(0, 120),
    whatsapp: String(form.get('whatsapp') ?? '').replace(/[^\d+ ]/g, '').slice(0, 25) || null,
    cantidad: Math.min(500, Math.max(1, Number(form.get('cantidad')) || 1)),
    mensaje: String(form.get('mensaje') ?? '').trim().slice(0, 1500) || null,
  }
  if (!datos.nombre || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(datos.email)) redirect('/grupos?error=1#pedido')
  const admin = sbAdmin()
  await admin.from('pedidos_grupo').insert(datos)
  const { data: admins } = await admin.from('profiles').select('id').eq('rol', 'admin')
  for (const a of admins ?? []) {
    const { data } = await admin.auth.admin.getUserById(a.id)
    await enviarMail(data.user?.email, `Pedido de grupo: ${datos.institucion ?? datos.nombre} (${datos.cantidad})`,
      `<p><b>${datos.nombre}</b>${datos.institucion ? ` de ${datos.institucion}` : ''} pide precio para ${datos.cantidad} alumnos (${datos.tipo}).</p><p>${datos.email}${datos.whatsapp ? ` · ${datos.whatsapp}` : ''}</p><p>${(datos.mensaje ?? '').replace(/</g, '&lt;')}</p>${link('/admin#grupos', 'Ver en la administración')}`)
  }
  redirect('/grupos?listo=1#pedido')
}

export default async function Grupos({ searchParams }: { searchParams: Promise<{ listo?: string; error?: string }> }) {
  const { listo, error } = await searchParams
  return (
    <main>
      <h1>Grupos y colegios</h1>
      <p className="lead">Estudiar con amigos rinde más, y sale más barato. Para colegios armamos convenios a medida.</p>

      <div className="grupos-planes">
        <article className="card">
          <h2>Grupo de amigos</h2>
          <p className="grupos-desc">De 3 a 5 personas</p>
          <p className="grupos-pct">15 % <span>de descuento</span></p>
          <p>Cada uno tiene su cuenta, su plan y su profe. El descuento vale para todo lo de la tienda.</p>
        </article>
        <article className="card">
          <h2>Grupo grande</h2>
          <p className="grupos-desc">6 personas o más</p>
          <p className="grupos-pct">25 % <span>de descuento</span></p>
          <p>Ideal para un curso entero o un grupo de estudio. Pueden pedir una clase grupal solo para ustedes.</p>
        </article>
        <article className="card destacado">
          <h2>Colegios y profesores</h2>
          <p className="grupos-desc">Convenio a medida</p>
          <p className="grupos-pct">A medida</p>
          <p>Diagnóstico para todo el curso, informe por alumno para el colegio y una charla gratis sobre cómo es el ingreso a la UNS y a la UTN.</p>
        </article>
      </div>

      <h2 id="pedido">Pedí el código para tu grupo</h2>
      {listo ? (
        <p className="card ok" role="status">¡Recibimos tu pedido! Te escribimos en menos de 24 horas con el código de descuento o la propuesta para el colegio.</p>
      ) : (
        <form action={pedir} className="card grupos-form">
          <fieldset>
            <legend>Somos</legend>
            <div className="tp-unidades">
              <label><input type="radio" name="tipo" value="amigos" defaultChecked /> Un grupo de amigos</label>
              <label><input type="radio" name="tipo" value="colegio" /> Un colegio</label>
              <label><input type="radio" name="tipo" value="profe" /> Profe o tutor con alumnos</label>
            </div>
          </fieldset>
          <div className="grid">
            <div><label htmlFor="g-nombre">Tu nombre</label><input id="g-nombre" name="nombre" required autoComplete="name" /></div>
            <div><label htmlFor="g-inst">Colegio o institución (si corresponde)</label><input id="g-inst" name="institucion" /></div>
            <div><label htmlFor="g-email">Mail</label><input id="g-email" name="email" type="email" required autoComplete="email" /></div>
            <div><label htmlFor="g-wa">WhatsApp</label><input id="g-wa" name="whatsapp" type="tel" autoComplete="tel" /></div>
            <div><label htmlFor="g-cant">¿Cuántos alumnos?</label><input id="g-cant" name="cantidad" type="number" min={1} defaultValue={3} required /></div>
          </div>
          <label htmlFor="g-msg">¿Algo más que tengamos que saber?</label>
          <textarea id="g-msg" name="mensaje" rows={3} placeholder="Somos de 5.º año del colegio X y queremos preparar el ingreso a Ingeniería en la UNS." />
          <button>Pedir el código</button>
          {error && <p className="mal" role="alert">Revisá el nombre y el mail.</p>}
        </form>
      )}
      <p className="nota">¿Querés probar antes? <Link href="/diagnostico">El diagnóstico es gratis</Link> y cada uno puede hacerlo desde su celular.</p>
    </main>
  )
}
