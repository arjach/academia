import Link from 'next/link'
import { usuario, saldoAcumulado, precioPrograma } from '@/lib/supabase/server'
import { pesos } from '@/lib/unidades'
import { cotizacion, aPesos } from '@/lib/precios'
import { buscarCupon, aplicaA, conDescuento, normalizar } from '@/lib/cupones'
import { linkWhatsapp } from '@/lib/marca'

type Producto = { id: string; nombre: string; descripcion: string; tipo: string; unidades: string[]; precio_ars: number; precio_usd: number | null }

export default async function Tienda({ searchParams }: { searchParams: Promise<{ unidades?: string; pago?: string; cupon?: string }> }) {
  const q = await searchParams
  const marcadas = (q.unidades ?? '').split(',').filter(Boolean)
  const { s, user } = await usuario()
  const { data } = await s.from('productos').select('*').eq('activo', true).order('orden')
  const cot = await cotizacion()
  const pedido = q.cupon ? normalizar(q.cupon) : ''
  const cupon = pedido ? await buscarCupon(pedido) : null
  const productos = ((data ?? []) as Producto[]).map((p) => ({ ...p, precio_ars: aPesos(p, cot) }))

  let saldo = 0
  let tengo = new Set<string>()
  if (user) {
    saldo = await saldoAcumulado(user.id)
    const { data: acc } = await s.from('accesos').select('unidad').eq('user_id', user.id)
    tengo = new Set((acc ?? []).map((a) => a.unidad))
  }

  const Comprar = ({ p }: { p: Producto }) => {
    if (!user) return <Link className="btn sec" href="/login?next=/tienda">Entrá para comprar</Link>
    if (p.tipo === 'pack' && p.unidades.every((u) => tengo.has(u))) return <span className="ok">Ya lo tenés</span>
    return (
      <form action="/api/checkout" method="post">
        <input type="hidden" name="producto_id" value={p.id} />
        {aplicaA(cupon, p.tipo) && <input type="hidden" name="cupon" value={cupon!.codigo} />}
        <button>Comprar</button>
      </form>
    )
  }

  // Precio que se muestra: con el cupón aplicado si corresponde.
  const Precio = ({ p, base }: { p: Producto; base: number }) =>
    aplicaA(cupon, p.tipo)
      ? <><span className="tachado">{pesos(base)}</span> <span className="precio">{pesos(conDescuento(base, cupon!.descuento_pct))}</span></>
      : <span className="precio">{pesos(base)}</span>

  const programa = productos.find((p) => p.tipo === 'programa')
  const packs = productos.filter((p) => p.tipo === 'pack')
  const otros = productos.filter((p) => !['pack', 'programa', 'grupo', 'maraton'].includes(p.tipo))

  return (
    <main>
      <h1>Tienda</h1>
      {linkWhatsapp() && <p>¿Dudas antes de comprar? <a href={linkWhatsapp('Hola, tengo una consulta antes de comprar en Academia Parábola.')} target="_blank" rel="noopener">Escribinos por WhatsApp</a> y te responde una profe.</p>}
      {q.pago === 'error' && <p className="card mal">El pago no se completó. Podés intentar de nuevo.</p>}
      {saldo > 0 && <p className="card">Tenés {pesos(saldo)} acumulados que se descuentan del programa completo.</p>}
      <form className="cupon-form" method="get">
        {q.unidades && <input type="hidden" name="unidades" value={q.unidades} />}
        <label htmlFor="cupon">¿Tenés un código de descuento?</label>
        <div><input id="cupon" name="cupon" defaultValue={pedido} placeholder="CURSO7" autoCapitalize="characters" /><button className="btn sec">Aplicar</button></div>
        {pedido && (cupon
          ? <p className="ok" role="status">Código {cupon.codigo}: {cupon.descuento_pct} % de descuento{cupon.solo_tipo === 'programa' ? ' en el programa completo' : cupon.solo_tipo === 'pack' ? ' en los packs por unidad' : ''}.</p>
          : <p className="mal" role="alert">Ese código no existe, venció o ya se usó.</p>)}
      </form>

      {programa && (
        <div className="card destacado">
          <h2>{programa.nombre}</h2>
          <p>{programa.descripcion}</p>
          <p>
            {saldo > 0 && !aplicaA(cupon, 'programa') && <span className="tachado">{pesos(programa.precio_ars)}</span>}
            <Precio p={programa} base={precioPrograma(programa.precio_ars, saldo)} />
          </p>
          <Comprar p={programa} />
        </div>
      )}

      <h2>Packs por unidad</h2>
      <p className="nota">Teoría, ejercicios resueltos paso a paso y práctica con corrección al instante. {marcadas.length > 0 && 'Resaltamos los que te recomienda tu diagnóstico.'}</p>
      <div className="lista-packs">
        {(['M', 'F'] as const).map((area) => (
          <div key={area}>
            <h3>{area === 'M' ? 'Matemática' : 'Física'}</h3>
            {packs.filter((p) => p.unidades[0].startsWith(area)).map((p) => (
              <div key={p.id} className={'fila-pack' + (marcadas.includes(p.unidades[0]) ? ' reco' : '')}>
                <Link className="nombre" href={`/temario/${p.unidades[0]}`}>{p.nombre.replace(/^Pack /, '')}</Link>
                <span className="acciones"><span className="monto">{aplicaA(cupon, p.tipo) ? pesos(conDescuento(p.precio_ars, cupon!.descuento_pct)) : pesos(p.precio_ars)}</span><Comprar p={p} /></span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <h2 id="clases">Trabajos prácticos, consultas, correcciones y clases individuales</h2>
      <div className="grid">
        {otros.map((p) => (
          <div key={p.id} className="card">
            <h3>{p.nombre}</h3>
            <p>{p.descripcion}</p>
            <p><Precio p={p} base={p.precio_ars} /></p>
            <Comprar p={p} />
          </div>
        ))}
      </div>
      <p className="card">¿Preferís estudiar en grupo chico con una profe fija? <Link href="/grupos-de-estudio">Mirá los grupos de estudio y la maratón pre-examen</Link>.</p>
      <p className="card">¿Son un grupo de amigos o un colegio? <Link href="/grupos">Mirá los descuentos para grupos</Link>.</p>
      <p className="nota-legal">Al comprar aceptás los <Link href="/terminos">términos y condiciones</Link>. Tenés 10 días para arrepentirte de la compra con el <Link href="/arrepentimiento">botón de arrepentimiento</Link>.</p>
    </main>
  )
}
