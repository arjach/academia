import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, Easing } from 'remotion'
import { Aparece, Cierre, Cuaderno, Formula, Seguro, Titulo } from '../componentes'
import { C, F, s } from '../marca'

// R04 · ¿Se cae o se queda? Plano inclinado (20 s)
export const R04_DURACION = s(20)

const MU_E = 0.6 // se mueve si tg α > 0,6, o sea α > 31°
const MU_D = 0.5
const P = { x: 110, y: 1340 } // vértice de abajo del plano
const L = 860
const LADO = 130
const PX_M = 120 // px por metro para el deslizamiento

const rad = (g: number) => (g * Math.PI) / 180
const ALFA_LIMITE = (Math.atan(MU_E) * 180) / Math.PI

function Flecha({ x, y, dx, dy, color, texto }: { x: number; y: number; dx: number; dy: number; color: string; texto: string }) {
  const largo = Math.hypot(dx, dy)
  if (largo < 4) return null
  const ux = dx / largo
  const uy = dy / largo
  const px = -uy
  const py = ux
  const fx = x + dx
  const fy = y + dy
  const punta = `M ${fx - ux * 30 + px * 18} ${fy - uy * 30 + py * 18} L ${fx} ${fy} L ${fx - ux * 30 - px * 18} ${fy - uy * 30 - py * 18}`
  return (
    <g>
      <line x1={x} y1={y} x2={fx} y2={fy} stroke={color} strokeWidth="10" strokeLinecap="round" />
      <path d={punta} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <text x={fx + ux * 34 + px * 30} y={fy + uy * 34 + py * 30 + 14} fontSize="44" fontFamily="Nunito" fontWeight="800" fill={color} textAnchor="middle">{texto}</text>
    </g>
  )
}

function Plano() {
  const f = useCurrentFrame()
  // El ángulo sube de 20° a 35° entre los 8 y los 13 s (cuadros 240 a 390 del video).
  const alfa = interpolate(f, [240, 370], [20, 35], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) })
  // Cuadro en que el ángulo pasa el límite.
  let inicio = 9999
  for (let k = 240; k <= 370; k++) {
    const a = interpolate(k, [240, 370], [20, 35], { easing: Easing.inOut(Easing.quad) })
    if (a > ALFA_LIMITE) { inicio = k; break }
  }
  const t = Math.max(0, (f - inicio) / 30)
  const ac = 9.8 * (Math.sin(rad(alfa)) - MU_D * Math.cos(rad(alfa)))
  const desliza = f > inicio ? Math.min(0.5 * ac * t * t * PX_M, 560) : 0
  const d = 640 - desliza
  const ux = Math.cos(rad(alfa))
  const uy = -Math.sin(rad(alfa))
  const nx = -Math.sin(rad(alfa))
  const ny = -Math.cos(rad(alfa))
  const cx = P.x + d * ux + (LADO / 2) * nx
  const cy = P.y + d * uy + (LADO / 2) * ny
  const arriba = { x: P.x + L * ux, y: P.y + L * uy }
  const flechas = interpolate(f, [90, 110], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const peso = 230
  const normal = peso * Math.cos(rad(alfa))
  const roce = f > inicio ? MU_D * peso * Math.cos(rad(alfa)) : peso * Math.sin(rad(alfa))
  const sx = (v: number) => v * flechas
  const arco = `M ${P.x + 150} ${P.y} A 150 150 0 0 0 ${P.x + 150 * ux} ${P.y + 150 * uy}`
  return (
    <svg width="1080" height="1920" style={{ position: 'absolute' }}>
      <line x1={60} y1={P.y} x2={1000} y2={P.y} stroke={C.tinta} strokeWidth="6" strokeLinecap="round" />
      <polygon points={`${P.x},${P.y} ${arriba.x},${P.y} ${arriba.x},${arriba.y}`} fill={C.cuadricula} stroke={C.pizarron} strokeWidth="10" strokeLinejoin="round" />
      <path d={arco} fill="none" stroke={C.vertice} strokeWidth="8" />
      <g transform={`rotate(${-alfa} ${cx} ${cy})`}>
        <rect x={cx - LADO / 2} y={cy - LADO / 2} width={LADO} height={LADO} rx="14" fill={C.vertice} stroke={C.tinta} strokeWidth="6" />
        <text x={cx} y={cy + 16} fontSize="46" fontFamily="Nunito" fontWeight="800" fill={C.tinta} textAnchor="middle">5 kg</text>
      </g>
      {flechas > 0 && (
        <g opacity={flechas}>
          <Flecha x={cx} y={cy} dx={0} dy={sx(peso)} color={C.tinta} texto="P" />
          <Flecha x={cx} y={cy} dx={sx(normal) * nx} dy={sx(normal) * ny} color={C.azul} texto="N" />
          <Flecha x={cx - (LADO / 2) * nx} y={cy - (LADO / 2) * ny} dx={sx(roce) * ux} dy={sx(roce) * uy} color={C.rojo} texto="Roz" />
        </g>
      )}
      <text x={P.x + 175} y={P.y - 30} fontSize="54" fontFamily="Nunito" fontWeight="800" fill={C.tinta}>{Math.round(alfa)}°</text>
    </svg>
  )
}

function Rotulo() {
  const f = useCurrentFrame()
  const texto = f < 90 ? '¿Se cae o se queda?' : f < 240 ? 'El rozamiento alcanza' : f < 330 ? 'Si inclinás más…' : '¡Se va!'
  const clave = f < 90 ? 0 : f < 240 ? 90 : f < 330 ? 240 : 330
  return (
    <div style={{ position: 'absolute', top: 290, left: 80, right: 120 }}>
      <Titulo key={clave} texto={texto} desde={clave} size={92} />
    </div>
  )
}

export function R04() {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(13)}>
        <Cuaderno><Plano /><Rotulo /></Cuaderno>
      </Sequence>
      <Sequence from={s(13)} durationInFrames={s(3)}>
        <Cuaderno>
          <Seguro style={{ justifyContent: 'center', alignItems: 'center', gap: 50 }}>
            <Titulo texto="Se mueve si" size={84} />
            <Formula size={120} partes={[{ tex: '\\operatorname{tg}\\alpha > \\mu' }]} />
            <Aparece desde={25}><div style={{ fontFamily: F.texto, fontSize: 46, textAlign: 'center', color: C.gris }}>μ: coeficiente de rozamiento estático</div></Aparece>
          </Seguro>
        </Cuaderno>
      </Sequence>
      <Sequence from={s(16)}><Cierre cta="Movelo vos en la página" /></Sequence>
    </AbsoluteFill>
  )
}
