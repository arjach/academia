import { INGRESO, UNIVERSIDADES, enIngreso, sinDatos, type Universidad } from '@/lib/ingresos'

// Chips "Entra en UNS / UTN" de una unidad. Con detalle, muestra qué parte entra en cada una.
export default function IngresoChips({ unidad, detalle = false, universidad }: { unidad: string; detalle?: boolean; universidad?: Universidad | null }) {
  const cuales = (Object.keys(INGRESO) as Universidad[]).filter((u) => !universidad || u === universidad)
  const items = cuales.map((u) => ({ u, c: enIngreso(u, unidad) }))
  const entra = items.filter((i) => i.c)
  if (!detalle) {
    return (
      <span className="ingreso-chips">
        {entra.map(({ u, c }) => <span key={u} className={`chip ingreso ${c!.nivel}`} title={c!.nota}>{u}{c!.nivel === 'parcial' ? ' (parte)' : ''}</span>)}
        {!entra.length && (items.some(({ u }) => sinDatos(u, unidad))
          ? cuales.includes('UNS') && <span className="chip ingreso complementaria">No entra en UNS</span>
          : <span className="chip ingreso complementaria">Complementaria</span>)}
      </span>
    )
  }
  return (
    <div className="ingreso-detalle">
      {items.map(({ u, c }) => (
        <p key={u}>
          <span className={`chip ingreso ${c ? c.nivel : 'complementaria'}`}>{UNIVERSIDADES[u]}</span>{' '}
          {c ? <>{c.nivel === 'completa' ? 'Entra completa.' : 'Entra una parte.'} {c.nota}</>
            : sinDatos(u, unidad) ? 'Todavía no tenemos el cuadernillo de física de la UTN: si rendís ahí, estudiá al menos F1, F2 y F3.'
            : 'No figura en el cuadernillo de ingreso: es complementaria (sirve para primer año).'}
        </p>
      ))}
    </div>
  )
}
