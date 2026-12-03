import Link from 'next/link'
import { redirect } from 'next/navigation'
import { usuario } from '@/lib/supabase/server'
import { ejercicios, mezclar } from '@/lib/practica'
import { unidadesConAcceso } from '@/lib/acceso'
import { UNIDADES } from '@/lib/unidades'
import { fechaCorta } from '@/lib/fecha'
import TpOnline from '@/components/TpOnline'

export default async function TpOnlinePage({ searchParams }: { searchParams: Promise<{ u?: string | string[] }> }) {
  const { s, user, perfil } = await usuario()
  if (!user) redirect('/login')
  const disponibles = (await unidadesConAcceso(s, user.id, perfil?.rol)).filter((u) => /^[MF]\d$/.test(u)).sort()
  const pedidas = [(await searchParams).u ?? []].flat().map((u) => u.toUpperCase()).filter((u) => disponibles.includes(u))

  if (pedidas.length) {
    const items = mezclar(pedidas.flatMap((u) => ejercicios(u).filter((e) => e.auto))).slice(0, 8)
    return (
      <main>
        <h1>Trabajo práctico online</h1>
        <p className="lead">{items.length} ejercicios de {pedidas.join(', ')}. Tenés 20 minutos; si se termina el tiempo, se entrega solo.</p>
        <TpOnline items={items} unidades={pedidas} />
      </main>
    )
  }

  const { data: anteriores } = await s.from('tp_online').select('unidades, correctas, total, segundos, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5)

  return (
    <main>
      <h1>Trabajo práctico online</h1>
      <p className="lead">Ocho ejercicios al azar de las unidades que elijas, con reloj de 20 minutos y nota al final. Sirve para medirte antes del examen.</p>
      {disponibles.length === 0 ? (
        <p className="card">Para armar un trabajo práctico necesitás al menos una unidad. <Link href="/tienda">Ver precios</Link></p>
      ) : (
        <form className="card tp-elegir">
          <fieldset>
            <legend>¿De qué unidades?</legend>
            <div className="tp-unidades">
              {disponibles.map((u) => (
                <label key={u}><input type="checkbox" name="u" value={u} /> {u}: {UNIDADES[u]}</label>
              ))}
            </div>
          </fieldset>
          <button className="grande">Empezar</button>
        </form>
      )}
      {!!anteriores?.length && (
        <section>
          <h2>Tus últimos trabajos prácticos</h2>
          <ul>
            {anteriores.map((t: any, i: number) => (
              <li key={i}><strong>{Math.round((t.correctas / t.total) * 100) / 10} / 10</strong> en {t.unidades.join(', ')}, {fechaCorta(t.created_at)}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
