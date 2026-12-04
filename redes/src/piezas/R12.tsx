import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion'
import { Cierre, Cuaderno, Formula, Seguro, Titulo, useEntrada } from '../componentes'
import { C, F, s } from '../marca'

// R12 · Embocá la pelota: tiro oblicuo con g = 9,8 (20 s)
export const R12_DURACION = s(20)

const G = 9.8
const ESC = 16 // px por metro
const SUELO = 1180
const X0 = 130
const ARO_X = 48 // m
const ARO_Y = 48 * 1 - (G * 48 * 48) / (2 * 22 * 22 * 0.5) // altura del aro: por donde pasa el tiro 2 (≈ 1,35 m)

const px = (x: number) => X0 + x * ESC
const py = (y: number) => SUELO - y * ESC

function posicion(v: number, ang: number, t: number) {
  const a = (ang * Math.PI) / 180
  return { x: v * Math.cos(a) * t, y: v * Math.sin(a) * t - (G * t * t) / 2 }
}

function Tiro({ v, ang, mensaje, bien, quieto = false }: { v: number; ang: number; mensaje: string; bien: boolean; quieto?: boolean }) {
  const f = useCurrentFrame()
  const t = quieto ? 0 : f / 30
  const a = (ang * Math.PI) / 180
  const vuelo = bien ? ARO_X / (v * Math.cos(a)) : (2 * v * Math.sin(a)) / G
  const tt = Math.min(t, vuelo)
  const p = posicion(v, ang, tt)
  const llego = t >= vuelo
  const puntos = Array.from({ length: Math.floor(tt * 10) }, (_, k) => posicion(v, ang, k / 10))
  const msg = useEntrada(quieto ? 99999 : Math.ceil(vuelo * 30) + 2, 12)
  return (
    <>
      <svg width="1080" height="1920" style={{ position: 'absolute' }}>
        <line x1={60} y1={SUELO} x2={1000} y2={SUELO} stroke={C.tinta} strokeWidth="6" strokeLinecap="round" />
        {/* cañón */}
        <g transform={`rotate(${-ang} ${X0} ${SUELO - 10})`}>
          <rect x={X0 - 10} y={SUELO - 34} width="110" height="48" rx="14" fill={C.pizarron} />
        </g>
        <circle cx={X0} cy={SUELO - 6} r="34" fill={C.verde} />
        {/* aro */}
        <line x1={px(ARO_X) + 34} y1={py(ARO_Y)} x2={px(ARO_X) + 34} y2={SUELO} stroke={C.gris} strokeWidth="8" />
        <ellipse cx={px(ARO_X)} cy={py(ARO_Y)} rx="38" ry="12" fill="none" stroke={C.rojo} strokeWidth="9" />
        <text x={px(ARO_X)} y={SUELO + 60} fontSize="40" fontFamily="Nunito" fontWeight="800" fill={C.gris} textAnchor="middle">48 m</text>
        {puntos.map((q, k) => <circle key={k} cx={px(q.x)} cy={py(q.y)} r="5" fill={C.pizarron} opacity="0.5" />)}
        <circle cx={px(p.x)} cy={py(Math.max(p.y, 0)) - 14} r="22" fill={C.vertice} stroke={C.tinta} strokeWidth="4" />
        {llego && bien && Array.from({ length: 14 }, (_, k) => {
          const ang2 = (k / 14) * Math.PI * 2
          const r = Math.min(1, (t - vuelo) * 3) * 110
          return <rect key={k} x={px(ARO_X) + Math.cos(ang2) * r} y={py(ARO_Y) + Math.sin(ang2) * r - 40} width="16" height="6" rx="3" fill={k % 2 ? C.vertice : C.pizarron} transform={`rotate(${k * 40} ${px(ARO_X) + Math.cos(ang2) * r} ${py(ARO_Y) + Math.sin(ang2) * r - 40})`} />
        })}
      </svg>
      <div style={{ position: 'absolute', top: 560, left: 80, right: 120, fontFamily: F.titulo, fontWeight: 800, fontSize: 56, color: C.gris, textAlign: 'center' }}>
        v₀ = {v} m/s · α = {ang}°
      </div>
      <div style={{ position: 'absolute', top: 680, left: 80, right: 120, textAlign: 'center', opacity: msg, transform: `scale(${0.8 + 0.2 * msg})` }}>
        <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 84, color: '#fff', background: bien ? C.bien : C.rojo, borderRadius: 24, padding: '10px 34px' }}>{mensaje}</span>
      </div>
    </>
  )
}

const corto = 48 - (20 * 20 * Math.sin((60 * Math.PI) / 180)) / G // 12,65 m

export function R12() {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(3)}>
        <Cuaderno>
          <Tiro v={20} ang={30} mensaje="" bien={false} quieto />
          <div style={{ position: 'absolute', top: 300, left: 80, right: 120 }}><Titulo texto="¿Con qué ángulo la embocás?" size={100} /></div>
        </Cuaderno>
      </Sequence>
      <Sequence from={s(3)} durationInFrames={s(5)}>
        <Cuaderno>
          <div style={{ position: 'absolute', top: 300, left: 80, right: 120, fontFamily: F.titulo, fontWeight: 800, fontSize: 70, color: C.verde, textAlign: 'center' }}>Tiro 1</div>
          <Tiro v={20} ang={30} mensaje={`Te faltaron ${corto.toFixed(1).replace('.', ',')} m`} bien={false} />
        </Cuaderno>
      </Sequence>
      <Sequence from={s(8)} durationInFrames={s(5)}>
        <Cuaderno>
          <div style={{ position: 'absolute', top: 300, left: 80, right: 120, fontFamily: F.titulo, fontWeight: 800, fontSize: 70, color: C.verde, textAlign: 'center' }}>Tiro 2</div>
          <Tiro v={22} ang={45} mensaje="¡Adentro!" bien />
        </Cuaderno>
      </Sequence>
      <Sequence from={s(13)} durationInFrames={s(3)}>
        <Cuaderno>
          <Seguro style={{ justifyContent: 'center', alignItems: 'center', gap: 50 }}>
            <Titulo texto="El alcance sale de" size={80} />
            <Formula size={78} partes={[{ tex: '\\text{alcance} = \\dfrac{v_0^2 \\, \\operatorname{sen} 2\\alpha}{g}' }]} />
            <div style={{ fontSize: 44, color: C.gris }}>(si cae a la misma altura de la que sale)</div>
          </Seguro>
        </Cuaderno>
      </Sequence>
      <Sequence from={s(16)}><Cierre cta="Jugá y contanos tu racha" /></Sequence>
    </AbsoluteFill>
  )
}
