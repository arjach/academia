// La parábola del inicio: el camino del alumno sobre papel cuadriculado.
// Los puntos están calculados sobre la curva B(t) de M40,350 Q260,-150 480,350 (vértice en 260,100).
const PASOS = [
  { x: 106, y: 222, lineas: ['Diagnóstico gratis'], lx: 124, ly: 248, anchor: 'start' },
  { x: 172, y: 140, lineas: ['Tu plan semanal'], lx: 190, ly: 166, anchor: 'start' },
  { x: 225, y: 106, lineas: ['Correcciones', 'de las profes'], lx: 212, ly: 58, anchor: 'end' },
] as const

export default function HeroParabola() {
  return (
    <svg className="hero-curva" viewBox="0 0 520 380" role="img" aria-labelledby="curva-titulo">
      <title id="curva-titulo">Una parábola que sube desde el diagnóstico gratis, pasa por el plan y las correcciones y llega al vértice: el ingreso aprobado</title>
      <line x1="20" y1="350" x2="505" y2="350" className="eje" />
      <line x1="40" y1="365" x2="40" y2="30" className="eje" />
      <path d="M40 350 Q260 -150 480 350" className="trazo" pathLength={1} />
      {PASOS.map((p, i) => (
        <g key={p.lineas[0]} className="paso" style={{ animationDelay: `${1.1 + i * 0.25}s` }}>
          <circle cx={p.x} cy={p.y} r="7" />
          <text x={p.lx} y={p.ly} textAnchor={p.anchor}>
            {p.lineas.map((l, j) => <tspan key={l} x={p.lx} dy={j ? 21 : 0}>{l}</tspan>)}
          </text>
        </g>
      ))}
      <g className="vertice" style={{ animationDelay: '1.9s' }}>
        <circle cx="260" cy="100" r="13" />
        <text x="280" y="80">Ingreso aprobado</text>
      </g>
    </svg>
  )
}
