// La parábola del logo, con el punto del alumno avanzando hacia el vértice (el examen).
// Curva: M30,190 Q200,-90 370,190 → vértice en (200, 50). El avance recorre la rama izquierda.
function punto(t: number) {
  const u = 1 - t
  return { x: u * u * 30 + 2 * u * t * 200 + t * t * 370, y: u * u * 190 + 2 * u * t * -90 + t * t * 190 }
}

export default function ParabolaAvance({ hechas, total, examen }: { hechas: number; total: number; examen: string | null }) {
  const frac = total ? Math.min(1, hechas / total) : 0
  const p = punto(0.5 * frac)
  const camino = Array.from({ length: 21 }, (_, i) => punto((0.5 * frac * i) / 20))
  return (
    <svg viewBox="0 0 400 215" className="parabola-avance" role="img" aria-label={`Terminaste ${hechas} de ${total} unidades`}>
      <line x1="10" y1="190" x2="390" y2="190" stroke="#B9C9BC" strokeWidth="1.5" />
      <path d="M30 190 Q200 -90 370 190" fill="none" stroke="#D5DED6" strokeWidth="8" strokeLinecap="round" />
      {frac > 0 && <polyline points={camino.map((c) => `${c.x},${c.y}`).join(' ')} fill="none" stroke="#2F5D3A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />}
      <circle cx="200" cy="50" r="11" fill="#F2B544" stroke="#fff" strokeWidth="3" />
      <text x="216" y="36" className="t-vertice">{examen ? `Examen: ${examen}` : 'Tu examen'}</text>
      <circle cx={p.x} cy={p.y} r="9" fill="#fff" stroke="#2F5D3A" strokeWidth="4" />
      <text x={p.x - 14} y={p.y + 4} textAnchor="end" className="t-vos">Vos</text>
    </svg>
  )
}
