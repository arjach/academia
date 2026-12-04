import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import Md from '@/components/Md'
import { usuario } from '@/lib/supabase/server'
import { leerUnidad } from '@/lib/contenido'
import { registrarActividad } from '@/lib/seguimiento'
import { UNIDADES } from '@/lib/unidades'
import Profes from '@/components/Profes'
import IngresoChips from '@/components/IngresoChips'
import VideosUnidad from '@/components/VideosUnidad'
import { profesPublicas, profesDeUnidad } from '@/lib/profes'

async function marcar(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) return
  const unidad = String(form.get('unidad'))
  if (form.get('accion') === 'desmarcar') await s.from('progreso').delete().eq('user_id', user.id).eq('unidad', unidad)
  else await s.from('progreso').upsert({ user_id: user.id, unidad })
  revalidatePath(`/material/${unidad}`)
  revalidatePath('/panel')
}

export default async function Material({ params }: { params: Promise<{ unidad: string }> }) {
  const codigo = (await params).unidad.toUpperCase()
  if (!UNIDADES[codigo]) notFound()
  const { s, user, perfil } = await usuario()
  if (!user) redirect('/login')

  const staff = perfil?.rol === 'profe' || perfil?.rol === 'admin'
  const libre = codigo === 'RES'
  const [{ data: acceso }, { data: hecha }] = await Promise.all([
    s.from('accesos').select('unidad').eq('user_id', user.id).eq('unidad', codigo).maybeSingle(),
    s.from('progreso').select('unidad').eq('user_id', user.id).eq('unidad', codigo).maybeSingle(),
  ])
  if (!acceso && !staff && !libre) {
    return (
      <main>
        <h1>{codigo}: {UNIDADES[codigo]}</h1>
        <p className="card">Todavía no tenés esta unidad. <Link href={`/temario/${codigo}`}>Mirá qué incluye</Link> o <Link href={`/tienda?unidades=${codigo}`}>conseguila en la tienda</Link>.</p>
      </main>
    )
  }
  await registrarActividad(user.id)

  const md = leerUnidad(codigo)
  const explican = profesDeUnidad(await profesPublicas(), codigo)
  const seMarca = /^[MF]\d$/.test(codigo) || codigo === 'SIM'

  return (
    <main>
      <p className="material-nav">
        <Link href="/panel">Volver a mi panel</Link>
        {/^[MF]\d$/.test(codigo) && <Link href={`/practica/${codigo}`} className="btn">Practicar con corrección al instante</Link>}
      </p>
      {explican.length > 0 && <div className="explican"><span>Te acompañan en esta unidad</span><Profes profes={explican} compacto /></div>}
      {/^[MF]\d$/.test(codigo) && (
        <details className="ingreso-box" open={!!(perfil as any)?.universidad}>
          <summary>Qué entra de esta unidad en {(perfil as any)?.universidad ? `el ingreso de la ${(perfil as any).universidad}` : 'cada ingreso'}</summary>
          <IngresoChips unidad={codigo} detalle universidad={(perfil as any)?.universidad} />
        </details>
      )}
      <VideosUnidad unidad={codigo} />
      <article className="material">
        {md ? <Md>{md}</Md> : <p>El material de esta unidad se está cargando.</p>}
      </article>
      {/^[MF]\d$/.test(codigo) && <p><Link href={`/practica/${codigo}`} className="btn">Practicar los ejercicios de {codigo}</Link></p>}
      {seMarca && (
        <form action={marcar} className="marcar-unidad">
          <input type="hidden" name="unidad" value={codigo} />
          {hecha ? (
            <><span className="chip ok">Unidad terminada</span><button name="accion" value="desmarcar" className="btn sec">Desmarcar</button></>
          ) : (
            <><span>¿Terminaste la teoría y los ejercicios?</span><button name="accion" value="marcar">Marcar como terminada</button></>
          )}
        </form>
      )}
    </main>
  )
}
