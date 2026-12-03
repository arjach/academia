import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { usuario } from '@/lib/supabase/server'
import { UNIDADES } from '@/lib/unidades'
import { soloFecha } from '@/lib/fecha'

async function alternar(form: FormData) {
  'use server'
  const { s, user } = await usuario()
  if (!user) return
  await s.from('errores').update({ repasado: form.get('repasado') === 'si' }).eq('id', String(form.get('id'))).eq('user_id', user.id)
  revalidatePath('/cuaderno')
  revalidatePath('/panel')
}

type Error = { id: string; unidad: string | null; texto: string; repasado: boolean; created_at: string }

export default async function Cuaderno() {
  const { s, user } = await usuario()
  if (!user) redirect('/login?next=/cuaderno')
  const { data } = await s.from('errores').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
  const errores = (data ?? []) as Error[]
  const pendientes = errores.filter((e) => !e.repasado)
  const porUnidad = new Map<string, Error[]>()
  for (const e of pendientes) porUnidad.set(e.unidad ?? 'Otros', [...(porUnidad.get(e.unidad ?? 'Otros') ?? []), e])

  return (
    <main>
      <p><Link href="/panel">Volver a mi panel</Link></p>
      <h1>Cuaderno de errores</h1>
      <p className="prosa">Cada vez que una profe corrige una entrega, anota acá los errores que conviene que repases. Antes del examen, repasá esta lista: es lo que más rinde.</p>

      {pendientes.length === 0 ? (
        <p className="card">{errores.length ? 'Repasaste todos tus errores. Muy bien.' : 'Todavía no hay errores anotados. Aparecen cuando una profe corrige tus entregas.'}</p>
      ) : (
        [...porUnidad.entries()].map(([u, lista]) => (
          <section key={u}>
            <h2>{UNIDADES[u] ? `${u}: ${UNIDADES[u]}` : u.replace('SIM-', 'Trabajo práctico ')}</h2>
            {lista.map((e) => (
              <form key={e.id} action={alternar} className="error-item">
                <input type="hidden" name="id" value={e.id} />
                <p>{e.texto}<br /><span className="nota">Anotado el {soloFecha(e.created_at)}</span></p>
                <button name="repasado" value="si" className="btn sec">Ya lo repasé</button>
              </form>
            ))}
            {UNIDADES[u] && <p><Link href={`/material/${u}`}>Abrir la unidad {u}</Link></p>}
          </section>
        ))
      )}

      {errores.some((e) => e.repasado) && (
        <>
          <h2>Ya repasados</h2>
          {errores.filter((e) => e.repasado).map((e) => (
            <form key={e.id} action={alternar} className="error-item repasado">
              <input type="hidden" name="id" value={e.id} />
              <p>{e.texto}</p>
              <button name="repasado" value="no" className="btn sec">Volver a la lista</button>
            </form>
          ))}
        </>
      )}
    </main>
  )
}
