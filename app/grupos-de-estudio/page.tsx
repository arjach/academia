import Link from 'next/link'
import { usuario } from '@/lib/supabase/server'
import { gruposActivos, type GrupoEstudio } from '@/lib/grupos-estudio'
import { pesos } from '@/lib/unidades'
import { soloFecha } from '@/lib/fecha'
import { MARCA, linkWhatsapp } from '@/lib/marca'

export const metadata = { title: `Grupos de estudio y maratón pre-examen | ${MARCA.nombre}`, description: 'Grupos de 4 a 6 alumnos con una profe fija, y maratones intensivas la semana antes del examen de ingreso.' }
export const dynamic = 'force-dynamic'

function Tarjeta({ g, logueado }: { g: GrupoEstudio; logueado: boolean }) {
  const libres = Math.max(0, g.cupo - g.inscriptos)
  return (
    <article className="card grupo-estudio">
      <div className="grupo-cabeza">
        {g.profe?.foto_url && <img src={g.profe.foto_url} alt="" />}
        <div>
          <h3>{g.nombre}</h3>
          {g.profe?.nombre && <p className="nota">Con {g.profe.nombre}</p>}
        </div>
      </div>
      <p className="grupo-horario">{g.horario}</p>
      {(g.inicio || g.fin) && <p className="nota">{g.inicio && `Empieza el ${soloFecha(g.inicio + 'T12:00:00-03:00')}`}{g.fin && ` · termina el ${soloFecha(g.fin + 'T12:00:00-03:00')}`}</p>}
      {g.descripcion && <p>{g.descripcion}</p>}
      <p className="grupo-pie">
        <span className="precio">{pesos(g.precio)}</span>
        <span className={libres <= 2 ? 'chip mal' : 'chip'}>{libres === 0 ? 'Sin lugares' : `${libres} ${libres === 1 ? 'lugar' : 'lugares'}`}</span>
      </p>
      {libres > 0 && (logueado
        ? <form action="/api/checkout" method="post"><input type="hidden" name="producto_id" value={g.producto_id} /><button>Inscribirme</button></form>
        : <Link className="btn" href="/login?next=/grupos-de-estudio">Entrá para inscribirte</Link>)}
    </article>
  )
}

export default async function GruposDeEstudio() {
  const [{ user }, grupos] = await Promise.all([usuario(), gruposActivos()])
  const maratones = grupos.filter((g) => g.tipo === 'maraton')
  const comunes = grupos.filter((g) => g.tipo === 'grupo')
  return (
    <main>
      <h1>Grupos de estudio con una profe</h1>
      <p className="lead">Entre 4 y 6 alumnos, siempre con la misma profe, dos veces por semana. Más atención que en una clase grande y más barato que una individual.</p>
      {maratones.length > 0 && (
        <>
          <h2>Maratón pre-examen</h2>
          <p>La semana antes del examen: clases intensivas de repaso, trabajos prácticos con reloj y 10 consultas con foto para la recta final.</p>
          <div className="grupos-grilla">{maratones.map((g) => <Tarjeta key={g.id} g={g} logueado={!!user} />)}</div>
        </>
      )}
      <h2>Grupos abiertos</h2>
      {comunes.length ? <div className="grupos-grilla">{comunes.map((g) => <Tarjeta key={g.id} g={g} logueado={!!user} />)}</div>
        : <div className="card">
            <p>Ahora no hay grupos con lugar. Los armamos a pedido: si te interesa, avisanos qué ingreso rendís y en qué horarios podés.</p>
            {linkWhatsapp() && <a className="btn" href={linkWhatsapp('Hola, me interesa un grupo de estudio para el ingreso.')} target="_blank" rel="noopener">Quiero un grupo</a>}
            <p className="nota">¿Son varios amigos? Mirá los <Link href="/grupos">descuentos para grupos</Link>.</p>
          </div>}
      <p className="nota-legal">El precio cubre el período indicado en cada grupo. Al inscribirte aceptás los <Link href="/terminos">términos y condiciones</Link>.</p>
    </main>
  )
}
