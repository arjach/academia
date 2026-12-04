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
      <p><a className="btn sec" href="/admin/redes">Publicaciones de Instagram</a></p>
      <div className="grid">
        <div className="card"><p>Ingresos aprobados</p><p className="precio">{pesos(ingresos)}</p></div>
        <div className="card"><p>Embudo</p><p><b>{diagnosticos ?? 0}</b> diagnósticos → <b>{compradores}</b> compraron → <b>{enPrograma}</b> en el programa</p></div>
        <div className="card"><p>Minutos de corrección</p>{Object.entries(minutosPorProfe).map(([n, m]) => <p key={n}>{n}: {m} min</p>)}</div>
      </div>

      <Arrepentimientos />

      <GruposYCupones />

      <CursoGratis />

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

// Link de WhatsApp para números argentinos escritos de cualquier forma.
function waLink(n: string) {
  const d = n.replace(/\D/g, '').replace(/^0/, '')
  return `https://wa.me/${d.startsWith('54') ? d : '549' + d}`
}

async function crearCupon(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  const codigo = String(form.get('codigo') ?? '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 30)
  const pct = Math.min(90, Math.max(1, Number(form.get('pct')) || 0))
  if (!codigo || !pct) return
  await s.from('cupones').upsert({
    codigo, descuento_pct: pct,
    usos_max: Number(form.get('usos_max')) || null,
    vence: String(form.get('vence') ?? '') || null,
    solo_tipo: String(form.get('solo_tipo') ?? '') || null,
    nota: String(form.get('nota') ?? '').trim() || null,
    activo: true,
  })
  revalidatePath('/admin')
}

async function alternarCupon(form: FormData) {
  'use server'
  const s = await esAdmin()
  if (!s) return
  await s.from('cupones').update({ activo: form.get('activo') === 'true' }).eq('codigo', String(form.get('codigo')))
  revalidatePath('/admin')
}

async function estadoPedido(form: FormData) {
  'use server'
  if (!(await esAdmin())) return
  await sbAdmin().from('pedidos_grupo').update({ estado: String(form.get('estado')) }).eq('id', String(form.get('id')))
  revalidatePath('/admin')
}

async function GruposYCupones() {
  const s = await esAdmin()
  if (!s) return null
  const [{ data: cupones }, { data: pedidos }] = await Promise.all([
    s.from('cupones').select('*').order('created_at', { ascending: false }),
    sbAdmin().from('pedidos_grupo').select('*').order('created_at', { ascending: false }).limit(50),
  ])
  return (
    <>
      <h2 id="grupos">Pedidos de grupos y colegios</h2>
      {!pedidos?.length ? <p className="nota">Todavía no llegó ninguno. La página pública es /grupos.</p> : (
        <table>
          <thead><tr><th>Fecha</th><th>Quién</th><th>Cuántos</th><th>Mensaje</th><th>Estado</th></tr></thead>
          <tbody>
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td>{soloFecha(p.created_at)}</td>
                <td><b>{p.nombre}</b>{p.institucion && <> ({p.institucion})</>}<br /><span className="chip">{p.tipo}</span> <a href={`mailto:${p.email}`}>{p.email}</a>{p.whatsapp && <><br /><a href={waLink(p.whatsapp)}>{p.whatsapp}</a></>}</td>
                <td>{p.cantidad}</td>
                <td>{p.mensaje}</td>
                <td>
                  <form action={estadoPedido} className="fila-pack">
                    <input type="hidden" name="id" value={p.id} />
                    <select name="estado" defaultValue={p.estado} style={{ margin: 0 }}>
                      <option value="nuevo">Nuevo</option><option value="contactado">Contactado</option><option value="cerrado">Cerrado</option>
                    </select>
                    <button>Guardar</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Códigos de descuento</h2>
      <p className="nota">Para un grupo, creá un código con el cupo de alumnos y mandáselo. Se usa en la tienda, o con el link /tienda?cupon=CODIGO.</p>
      <form action={crearCupon} className="card">
        <div className="grid">
          <div><label htmlFor="cu-cod">Código</label><input id="cu-cod" name="codigo" required placeholder="COLEGIO-SANTAMARIA" /></div>
          <div><label htmlFor="cu-pct">Descuento (%)</label><input id="cu-pct" name="pct" type="number" min={1} max={90} required defaultValue={15} /></div>
          <div><label htmlFor="cu-usos">Usos máximos (vacío = sin límite)</label><input id="cu-usos" name="usos_max" type="number" min={1} /></div>
          <div><label htmlFor="cu-vence">Vence (opcional)</label><input id="cu-vence" name="vence" type="date" /></div>
          <div><label htmlFor="cu-tipo">Vale para</label>
            <select id="cu-tipo" name="solo_tipo" defaultValue="">
              <option value="">Todo</option><option value="programa">Solo el programa completo</option><option value="pack">Solo los packs</option><option value="consultas">Solo consultas</option><option value="tutoria">Solo clases individuales</option>
            </select>
          </div>
          <div><label htmlFor="cu-nota">Nota interna</label><input id="cu-nota" name="nota" placeholder="Grupo de 4 de Martina" /></div>
        </div>
        <button>Crear código</button>
      </form>
      {!!cupones?.length && (
        <table>
          <thead><tr><th>Código</th><th>Descuento</th><th>Usos</th><th>Vence</th><th>Nota</th><th></th></tr></thead>
          <tbody>
            {cupones.map((c) => (
              <tr key={c.codigo} className={c.activo ? '' : 'apagado'}>
                <td><b>{c.codigo}</b></td>
                <td>{c.descuento_pct} %{c.solo_tipo && <><br /><span className="nota">solo {c.solo_tipo}</span></>}</td>
                <td>{c.usos}{c.usos_max ? ` de ${c.usos_max}` : ''}</td>
                <td>{c.vence ?? '—'}</td>
                <td>{c.nota}</td>
                <td>
                  <form action={alternarCupon}>
                    <input type="hidden" name="codigo" value={c.codigo} />
                    <input type="hidden" name="activo" value={String(!c.activo)} />
                    <button className="btn sec">{c.activo ? 'Desactivar' : 'Activar'}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

async function CursoGratis() {
  const { data } = await sbAdmin().from('curso_suscriptores').select('nombre, email, whatsapp, dia, baja, created_at').order('created_at', { ascending: false }).limit(500)
  const subs = data ?? []
  if (!subs.length) return <><h2>Curso gratis por mail</h2><p className="nota">Todavía no se anotó nadie. La página es /curso-gratis.</p></>
  const activos = subs.filter((x) => !x.baja)
  const porDia = Array.from({ length: 7 }, (_, i) => activos.filter((x) => x.dia === i + 1).length)
  const conWa = subs.filter((x) => x.whatsapp && !x.baja).slice(0, 20)
  return (
    <>
      <h2>Curso gratis por mail</h2>
      <p><b>{subs.length}</b> anotados, {subs.length - activos.length} se dieron de baja. Van por el día: {porDia.map((n, i) => `${i + 1}: ${n}`).join(' · ')}.</p>
      {conWa.length > 0 && (
        <details>
          <summary>Últimos que dejaron WhatsApp ({conWa.length})</summary>
          <ul>{conWa.map((x) => <li key={x.email}>{x.nombre ?? x.email}: <a href={waLink(x.whatsapp!)}>{x.whatsapp}</a> (día {x.dia})</li>)}</ul>
        </details>
      )}
    </>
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
