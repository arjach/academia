import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { usuario, sbAdmin } from '@/lib/supabase/server'
import { informesMensuales } from '@/lib/informes'
import { pesos } from '@/lib/unidades'
import { cotizacion, aPesos } from '@/lib/precios'
import { fechaCorta, soloFecha, desdeFormulario } from '@/lib/fecha'

async function esAdmin() {
  const u = await usuario()
  return u.perfil?.rol === 'admin' ? u.s : null
}

async function guardarPrecio(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  await s.from('productos').update({
    precio_ars: Number(form.get('precio')),
    precio_usd: Number(form.get('usd')) || null,
    activo: form.get('activo') === 'on',
  }).eq('id', String(form.get('id')))
  revalidatePath('/admin')
}

async function nuevaClase(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  await s.from('clases').insert({
    titulo: String(form.get('titulo')),
    fecha: desdeFormulario(String(form.get('fecha')).slice(0, 10), String(form.get('fecha')).slice(11, 16)),
    link: String(form.get('link') ?? '') || null,
  })
  revalidatePath('/admin')
}

async function cargarGrabacion(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  await s.from('clases').update({ grabacion: String(form.get('grabacion')) || null }).eq('id', String(form.get('id')))
  revalidatePath('/admin')
}

async function asignarProfe(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  await sbAdmin().from('profiles').update({ profe_id: String(form.get('profe_id')) || null }).eq('id', String(form.get('alumno_id')))
  revalidatePath('/admin')
}

async function mandarInformes() {
  'use server'
  const s = await esAdmin()
  if (!s) return
  await informesMensuales()
  revalidatePath('/admin')
}

export default async function Admin() {
  const s = await esAdmin()
  if (!s) redirect('/panel')

  const [{ count: diagnosticos }, { data: compras }, { data: productos }, { data: correcciones }, { data: clases }] = await Promise.all([
    s.from('diagnosticos').select('*', { count: 'exact', head: true }),
    s.from('compras').select('*, productos(nombre, tipo), profiles(nombre)').order('created_at', { ascending: false }),
    s.from('productos').select('*').order('orden'),
    s.from('correcciones').select('minutos, profiles(nombre)'),
    s.from('clases').select('*').order('fecha', { ascending: false }).limit(10),
  ])
  const cot = await cotizacion()
  const aprobadas = (compras ?? []).filter((c) => c.estado === 'aprobada')
  const ingresos = aprobadas.reduce((t, c) => t + c.monto_ars, 0)
  const compradores = new Set(aprobadas.map((c) => c.user_id)).size
  const enPrograma = new Set(aprobadas.filter((c) => c.productos?.tipo === 'programa').map((c) => c.user_id)).size

  const minutosPorProfe: Record<string, number> = {}
  for (const c of correcciones ?? []) {
    const nombre = (c.profiles as { nombre?: string } | null)?.nombre ?? '—'
    minutosPorProfe[nombre] = (minutosPorProfe[nombre] ?? 0) + (c.minutos ?? 0)
  }

  return (
    <main>
      <h1>Administración</h1>
      <div className="grid">
        <div className="card"><p>Ingresos aprobados</p><p className="precio">{pesos(ingresos)}</p></div>
        <div className="card"><p>Embudo</p><p><b>{diagnosticos ?? 0}</b> diagnósticos → <b>{compradores}</b> compraron → <b>{enPrograma}</b> en el programa</p></div>
        <div className="card"><p>Minutos de corrección</p>{Object.entries(minutosPorProfe).map(([n, m]) => <p key={n}>{n}: {m} min</p>)}</div>
      </div>

      <Arrepentimientos />

      <AlumnosYProfes />

      <h2>Precios</h2>
      <p>Cotización usada ({process.env.DOLAR_TIPO ?? 'oficial'}, venta): {cot ? pesos(cot) : 'no disponible, se usan los precios en pesos'}. Si cargás USD, el precio en pesos se calcula solo; si dejás USD vacío, se cobra el precio en pesos fijo.</p>
      <table>
        <thead><tr><th>Producto</th><th>USD · ARS fijo · activo</th><th>Se cobra hoy</th></tr></thead>
        <tbody>
          {(productos ?? []).map((p) => (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>
                <form action={guardarPrecio} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input type="hidden" name="id" value={p.id} />
                  <input name="usd" type="number" step="0.5" placeholder="USD" defaultValue={p.precio_usd ?? ''} style={{ width: 80, margin: 0 }} />
                  <input name="precio" type="number" defaultValue={p.precio_ars} style={{ width: 110, margin: 0 }} />
                  <input name="activo" type="checkbox" defaultChecked={p.activo} style={{ width: 'auto', margin: 0 }} />
                  <button>Guardar</button>
                </form>
              </td>
              <td>{pesos(aPesos(p, cot))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Clases grupales en vivo</h2>
      <form action={nuevaClase} className="card">
        <div className="grid">
          <div><label>Título</label><input name="titulo" required placeholder="Repaso M4 — Funciones" /></div>
          <div><label>Fecha y hora (Argentina)</label><input name="fecha" type="datetime-local" required /></div>
          <div><label>Link de Meet o Zoom</label><input name="link" /></div>
        </div>
        <button>Agregar clase</button>
      </form>
      {(clases ?? []).map((c) => (
        <form key={c.id} action={cargarGrabacion} className="card" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ flex: 1 }}>{fechaCorta(c.fecha)}: {c.titulo}</span>
          <input type="hidden" name="id" value={c.id} />
          <input name="grabacion" defaultValue={c.grabacion ?? ''} placeholder="Link de la grabación" style={{ flex: 2, margin: 0 }} />
          <button>Guardar</button>
        </form>
      ))}

      <h2>Últimas compras</h2>
      <table>
        <thead><tr><th>Fecha</th><th>Alumno</th><th>Producto</th><th>Monto</th><th>Estado</th></tr></thead>
        <tbody>
          {(compras ?? []).slice(0, 50).map((c) => (
            <tr key={c.id}>
              <td>{soloFecha(c.created_at)}</td>
              <td>{c.profiles?.nombre}</td>
              <td>{c.productos?.nombre}</td>
              <td>{pesos(c.monto_ars)}</td>
              <td className={c.estado === 'aprobada' ? 'ok' : c.estado === 'rechazada' ? 'mal' : ''}>{c.estado}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}

async function resolverArrepentimiento(form: FormData) {
  'use server'
  if (!(await esAdmin())) return
  await sbAdmin().from('arrepentimientos').update({ estado: String(form.get('estado')) }).eq('id', String(form.get('id')))
  revalidatePath('/admin')
}

async function Arrepentimientos() {
  const { data } = await sbAdmin().from('arrepentimientos').select('*').order('created_at', { ascending: false }).limit(50)
  if (!data?.length) return null
  const pendientes = data.filter((a) => a.estado === 'pendiente').length
  return (
    <>
      <h2>Pedidos de arrepentimiento {pendientes > 0 && <span className="chip mal">{pendientes} pendientes</span>}</h2>
      <p className="nota">Hay que devolver el dinero por el mismo medio de pago si el pedido llegó dentro de los 10 días de la compra y el material no se usó. Escribile a la persona antes de marcarlo.</p>
      <table>
        <thead><tr><th>Fecha</th><th>Código</th><th>Quién</th><th>Qué pidió</th><th>Estado</th></tr></thead>
        <tbody>
          {data.map((a) => (
            <tr key={a.id}>
              <td>{soloFecha(a.created_at)}</td>
              <td>{a.codigo}</td>
              <td>{a.nombre}<br /><a href={`mailto:${a.email}`}>{a.email}</a></td>
              <td>{a.detalle}{a.motivo && <><br /><span className="nota">{a.motivo}</span></>}</td>
              <td>
                <form action={resolverArrepentimiento} className="fila-pack">
                  <input type="hidden" name="id" value={a.id} />
                  <select name="estado" defaultValue={a.estado} style={{ margin: 0 }}>
                    <option value="pendiente">Pendiente</option>
                    <option value="resuelto">Devuelto</option>
                    <option value="rechazado">No corresponde</option>
                  </select>
                  <button>Guardar</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

async function AlumnosYProfes() {
  const admin = sbAdmin()
  const [{ data: alumnos }, { data: profes }] = await Promise.all([
    admin.from('profiles').select('id, nombre, profe_id, email_familia, ultima_actividad').eq('rol', 'alumno').order('created_at', { ascending: false }).limit(200),
    admin.from('profiles').select('id, nombre').in('rol', ['profe', 'admin']),
  ])
  return (
    <>
      <h2>Alumnos y profes asignadas</h2>
      <p className="nota">Cuando un alumno compra por primera vez se le asigna la profe con menos alumnos. Acá lo podés cambiar.</p>
      {(alumnos ?? []).length === 0 ? <p>Todavía no hay alumnos.</p> : (
        <table>
          <thead><tr><th>Alumno</th><th>Profe</th><th>Familia</th></tr></thead>
          <tbody>
            {(alumnos ?? []).map((a) => (
              <tr key={a.id}>
                <td>{a.nombre ?? 'Sin nombre'}</td>
                <td>
                  <form action={asignarProfe} style={{ display: 'flex', gap: 6 }}>
                    <input type="hidden" name="alumno_id" value={a.id} />
                    <select name="profe_id" defaultValue={a.profe_id ?? ''} style={{ margin: 0 }}>
                      <option value="">Sin asignar</option>
                      {(profes ?? []).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                    </select>
                    <button className="btn sec">Guardar</button>
                  </form>
                </td>
                <td>{a.email_familia ? 'Recibe informe' : <span className="nota">Sin mail</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <form action={mandarInformes} style={{ marginTop: 12 }}>
        <button className="btn sec">Mandar ahora el informe mensual a las familias</button>
        <span className="nota"> Se manda solo el día 1 de cada mes. Necesita Resend configurado.</span>
      </form>
    </>
  )
}
