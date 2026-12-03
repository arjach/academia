import { MATERIAS, type ProfePublica } from '@/lib/profes'

const iniciales = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

export default function Profes({ profes, compacto = false }: { profes: ProfePublica[]; compacto?: boolean }) {
  if (!profes.length) return null
  return (
    <div className={compacto ? 'profes compacto' : 'profes'}>
      {profes.map((p) => (
        <figure key={p.id} className="profe-tarjeta">
          {p.foto_url ? <img src={p.foto_url} alt="" /> : <span className="profe-iniciales" aria-hidden>{iniciales(p.nombre)}</span>}
          <figcaption>
            <strong>{p.nombre}</strong>
            {p.materia && <span>{MATERIAS[p.materia]}</span>}
            {!compacto && p.bio && <p>{p.bio}</p>}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
