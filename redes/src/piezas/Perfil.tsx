import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { Cuaderno, tex } from '../componentes'
import { useFuentes } from '../fuentes'
import { C, F } from '../marca'

// ---------- Foto de perfil: el logo ocupa todo el círculo, sin borde blanco ----------
// Se lee como un gráfico: ejes, la parábola y el punto en el vértice.
export function Avatar() {
  useFuentes()
  return (
    <AbsoluteFill style={{ background: C.pizarron }}>
      <svg width="1080" height="1080" viewBox="0 0 1080 1080">
        {/* cuadrícula suave para que se lea como cuaderno */}
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i} stroke="#FFF7EC" strokeOpacity="0.08" strokeWidth="4">
            <line x1={i * 108} y1="0" x2={i * 108} y2="1080" />
            <line x1="0" y1={i * 108} x2="1080" y2={i * 108} />
          </g>
        ))}
        {/* ejes */}
        <line x1="150" y1="790" x2="930" y2="790" stroke="#FFF7EC" strokeOpacity="0.6" strokeWidth="18" strokeLinecap="round" />
        <line x1="540" y1="880" x2="540" y2="170" stroke="#FFF7EC" strokeOpacity="0.6" strokeWidth="18" strokeLinecap="round" />
        {/* parábola */}
        <path d="M 230 900 Q 540 -40 850 900" fill="none" stroke="#FFF7EC" strokeWidth="58" strokeLinecap="round" />
        {/* vértice */}
        <circle cx="540" cy="430" r="78" fill={C.vertice} />
      </svg>
    </AbsoluteFill>
  )
}

// ---------- Portadas de historias destacadas ----------
const DESTACADAS = [
  { titulo: 'Qué es', icono: 'parabola' },
  { titulo: 'Diagnóstico', icono: 'check' },
  { titulo: 'Precios', icono: 'peso' },
  { titulo: 'Profes', icono: 'lapiz' },
  { titulo: 'Contacto', icono: 'chat' },
] as const

function Icono({ tipo }: { tipo: (typeof DESTACADAS)[number]['icono'] }) {
  const s = { fill: 'none', stroke: '#FFF7EC', strokeWidth: 36, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg width="520" height="520" viewBox="0 0 520 520">
      {tipo === 'parabola' && (
        <>
          <path d="M 90 430 Q 260 -60 430 430" {...s} />
          <circle cx="260" cy="185" r="44" fill={C.vertice} />
        </>
      )}
      {tipo === 'check' && (
        <>
          <rect x="110" y="70" width="300" height="380" rx="40" {...s} />
          <path d="M 175 270 L 240 335 L 355 200" {...s} stroke={C.vertice} />
        </>
      )}
      {tipo === 'peso' && (
        <>
          <path d="M 330 150 Q 290 110 240 115 Q 160 125 165 195 Q 172 255 260 265 Q 350 275 352 340 Q 352 410 260 410 Q 200 410 165 370" {...s} />
          <line x1="245" y1="70" x2="245" y2="455" {...s} stroke={C.vertice} />
          <line x1="215" y1="70" x2="215" y2="455" {...s} stroke={C.vertice} />
        </>
      )}
      {tipo === 'lapiz' && (
        <>
          <path d="M 120 400 L 150 300 L 350 100 L 420 170 L 220 370 Z" {...s} />
          <path d="M 120 400 L 210 375" {...s} stroke={C.vertice} />
        </>
      )}
      {tipo === 'chat' && (
        <>
          <path d="M 100 420 L 130 330 A 170 170 0 1 1 200 400 Z" {...s} />
          <circle cx="200" cy="250" r="20" fill={C.vertice} />
          <circle cx="270" cy="250" r="20" fill={C.vertice} />
          <circle cx="340" cy="250" r="20" fill={C.vertice} />
        </>
      )}
    </svg>
  )
}

export function Destacada() {
  useFuentes()
  const i = useCurrentFrame()
  const d = DESTACADAS[i]
  return (
    <AbsoluteFill style={{ background: C.pizarron, alignItems: 'center', justifyContent: 'center' }}>
      <Icono tipo={d.icono} />
    </AbsoluteFill>
  )
}
export const NOMBRES_DESTACADAS = DESTACADAS.map((d) => d.titulo)

// ---------- Portadas de los reels (se ven bien recortadas 3:4 en la grilla) ----------
export const PORTADAS: Record<string, { arriba: string; grande: string; formula?: boolean }> = {
  R01: { arriba: 'Ingreso a la universidad · Bahía Blanca', grande: '¿Qué es Academia Parábola?' },
  R03: { arriba: 'El error más común', grande: '-3^2 = 9 \\ ?', formula: true },
  R04: { arriba: 'Física del ingreso', grande: '¿Se cae o se queda?' },
  R06: { arriba: 'Desafío', grande: '¿Cuántas sacás en un minuto?' },
  R09: { arriba: 'Álgebra en un dibujo', grande: '(a+b)^2', formula: true },
  R12: { arriba: 'Tiro oblicuo', grande: '¿Con qué ángulo la embocás?' },
}
export const IDS_PORTADAS = Object.keys(PORTADAS)

export function Portada() {
  useFuentes()
  const i = useCurrentFrame()
  const p = PORTADAS[IDS_PORTADAS[i]]
  return (
    <Cuaderno>
      {/* zona central 1080×1440: es lo que muestra la grilla del perfil */}
      <AbsoluteFill style={{ top: 240, bottom: 240, padding: '0 90px', justifyContent: 'center', alignItems: 'center', gap: 50, textAlign: 'center' }}>
        <svg width="260" height="200" viewBox="0 0 64 50">
          <path d="M6 46 Q32 -14 58 46" fill="none" stroke={C.pizarron} strokeWidth="6" strokeLinecap="round" />
          <circle cx="32" cy="16" r="6" fill={C.vertice} />
        </svg>
        <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 52, color: C.tinta, background: C.vertice, borderRadius: 18, padding: '8px 28px' }}>{p.arriba}</div>
        {p.formula ? (
          <div style={{ fontSize: 190, color: C.verde }} dangerouslySetInnerHTML={{ __html: tex(p.grande) }} />
        ) : (
          <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 120, lineHeight: 1.04, letterSpacing: -2, color: C.verde }}>{p.grande}</div>
        )}
      </AbsoluteFill>
    </Cuaderno>
  )
}
