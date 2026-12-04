import Link from 'next/link'
import { notFound } from 'next/navigation'
import Md from '@/components/Md'
import { UNIDADES, pesos } from '@/lib/unidades'
import { temario } from '@/lib/temario'
import { usuario } from '@/lib/supabase/server'
import { cotizacion, aPesos } from '@/lib/precios'
import Interactivo from '@/components/interactivos'
import { CON_INTERACTIVO } from '@/lib/interactivos'
import Profes from '@/components/Profes'
import IngresoChips from '@/components/IngresoChips'
import VideosUnidad from '@/components/VideosUnidad'
import { profesPublicas, profesDeUnidad } from '@/lib/profes'

export async function generateMetadata({ params }: { params: Promise<{ unidad: string }> }) {
  const c = (await params).unidad.toUpperCase()
  return { title: `${UNIDADES[c] ?? 'Temario'} | Academia Parábola` }
}

export default async function TemarioUnidad({ params }: { params: Promise<{ unidad: string }> }) {
  const codigo = (await params).unidad.toUpperCase()
  if (!UNIDADES[codigo] || codigo === 'RES') notFound()
  const t = temario(codigo)
  const explican = profesDeUnidad(await profesPublicas(), codigo)
  if (!t) notFound()

  const { s, user } = await usuario()
  const idProducto = codigo === 'SIM' ? 'simulacros' : `pack-${codigo.toLowerCase()}`
  const [{ data: p }, cot, acceso] = await Promise.all([
    s.from('productos').select('*').eq('id', idProducto).maybeSingle(),
    cotizacion(),
    user ? s.from('accesos').select('unidad').eq('user_id', user.id).eq('unidad', codigo).maybeSingle() : Promise.resolve({ data: null }),
  ])
  const precio = p ? aPesos(p, cot) : null

  return (
    <main>
      <p><Link href="/temario">Todo el temario</Link></p>
      <span className="chip">{codigo}</span>
      <h1>{t.titulo.replace(/^\d+\.\s*/, '')}</h1>
      <p className="prosa">{t.nivel}</p>

      <div className="compra-modulo">
        <div>
          {codigo === 'SIM'
            ? <p style={{ margin: 0 }}>Incluye {t.temas.length} trabajos prácticos completos con resolución y criterios de puntaje.</p>
            : <p style={{ margin: 0 }}>Incluye la teoría completa, <b>{t.resueltos} ejercicios resueltos</b> paso a paso y <b>{t.practica} ejercicios para practicar</b> con corrección al instante.</p>}
          {precio !== null && !acceso.data && <p className="precio" style={{ margin: '6px 0 0' }}>{pesos(precio)}</p>}
        </div>
        {acceso.data ? (
          <Link className="btn" href={`/material/${codigo}`}>Ir al material</Link>
        ) : user && p ? (
          <form action="/api/checkout" method="post"><input type="hidden" name="producto_id" value={p.id} /><button className="btn grande">Comprar este módulo</button><small className="nota-legal">Al comprar aceptás los <Link href="/terminos">términos</Link>.</small></form>
        ) : (
          <Link className="btn grande" href={`/login?next=/temario/${codigo}`}>Entrá para comprarlo</Link>
        )}
      </div>

      <h2>{codigo === 'SIM' ? 'Qué incluye' : 'Temas'}</h2>
      <ol className="temas">{t.temas.map((x) => <li key={x}>{x}</li>)}</ol>

      {/^[MF]\d$/.test(codigo) && <><h2>¿Entra en tu ingreso?</h2><IngresoChips unidad={codigo} detalle /></>}

      {explican.length > 0 && <><h2>Quién te la explica</h2><Profes profes={explican} /></>}
      <VideosUnidad unidad={codigo} max={1} />

      {CON_INTERACTIVO.includes(codigo) && (
        <>
          <h2>Probá uno de los dibujos del módulo</h2>
          <p>Dentro del material hay dibujos que se mueven, para ver la idea antes de hacer cuentas.</p>
          <Interactivo id={codigo} />
        </>
      )}

      {t.ficha && (
        <>
          <h2>Ficha de resumen</h2>
          <div className="material"><Md>{t.ficha}</Md></div>
        </>
      )}

      {t.muestra && (
        <>
          <h2>Un ejercicio resuelto de muestra</h2>
          <div className="material"><Md>{t.muestra}</Md></div>
        </>
      )}

      <p style={{ marginTop: 28 }}>
        ¿No estás seguro de si lo necesitás? <Link href="/diagnostico">El diagnóstico gratis</Link> te dice qué módulos te conviene estudiar.
      </p>
    </main>
  )
}
