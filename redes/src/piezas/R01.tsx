import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion'
import { Aparece, Cierre, Contador, Cuaderno, Seguro, Titulo, Trazo, useAvance, useEntrada } from '../componentes'
import { C, F, s } from '../marca'

// R01 · Presentación (20 s)
export const R01_DURACION = s(20)

function Gancho() {
  return (
    <Cuaderno>
      <Seguro style={{ justifyContent: 'center' }}>
        <Titulo texto="¿Rendís el ingreso este verano?" size={112} />
      </Seguro>
    </Cuaderno>
  )
}

function QueEs() {
  const items = ['Matemática', 'Física', 'Con profes reales']
  return (
    <Cuaderno>
      <Trazo d="M 180 1530 Q 520 380 860 1530" desde={0} hasta={40} grosor={14} />
      <Seguro style={{ justifyContent: 'flex-start', paddingTop: 400, gap: 44 }}>
        {items.map((t, i) => (
          <Aparece key={t} desde={8 + i * 30}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 28, fontFamily: F.titulo, fontWeight: 800, fontSize: 84, color: C.verde }}>
              <span style={{ width: 70, height: 70, borderRadius: 999, background: i === 2 ? C.vertice : C.pizarron, color: i === 2 ? C.tinta : '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 46 }}>✓</span>
              {t}
            </div>
          </Aparece>
        ))}
      </Seguro>
    </Cuaderno>
  )
}

function TodoIgual() {
  const f = useCurrentFrame()
  const tacha = useAvance(15, 35)
  const escribe = useAvance(55, 95)
  const lapizX = interpolate(escribe, [0, 1], [90, 900])
  return (
    <Cuaderno>
      <Seguro style={{ justifyContent: 'center', gap: 90 }}>
        <div style={{ position: 'relative', fontFamily: F.titulo, fontWeight: 800, fontSize: 80, color: C.gris }}>
          Estudiar todo igual
          <svg style={{ position: 'absolute', left: -10, top: 0, overflow: 'visible' }} width="820" height="110">
            <line x1="0" y1="62" x2={820 * tacha} y2="50" stroke={C.rojo} strokeWidth="12" strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ position: 'relative', fontFamily: F.titulo, fontWeight: 800, fontSize: 80, color: C.bien }}>
          <span style={{ clipPath: `inset(0 ${100 - escribe * 100}% 0 0)`, display: 'inline-block' }}>Estudiar lo que te falta</span>
          {f > 50 && escribe < 1 && (
            <svg style={{ position: 'absolute', left: lapizX - 90, top: -60 }} width="90" height="150" viewBox="0 0 90 150">
              <g transform="rotate(30 45 75)">
                <rect x="33" y="10" width="24" height="100" rx="4" fill={C.vertice} />
                <polygon points="33,110 57,110 45,140" fill={C.tinta} />
              </g>
            </svg>
          )}
        </div>
      </Seguro>
    </Cuaderno>
  )
}

function Tarjeta({ n, unidad, texto, desde }: { n: number; unidad: string; texto: string; desde: number }) {
  const e = useEntrada(desde)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 36, background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 32, padding: '34px 44px', opacity: e, transform: `translateX(${(1 - e) * -60}px)` }}>
      <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 110, color: C.pizarron, minWidth: 300 }}>
        <Contador de={0} a={n} desde={desde} hasta={desde + 30} /> <span style={{ fontSize: 60 }}>{unidad}</span>
      </div>
      <div style={{ fontSize: 54, lineHeight: 1.2 }}>{texto}</div>
    </div>
  )
}

function Puertas() {
  return (
    <Cuaderno>
      <Seguro style={{ justifyContent: 'center', gap: 40 }}>
        <Tarjeta n={15} unidad="min" texto="Diagnóstico gratis" desde={0} />
        <Tarjeta n={7} unidad="días" texto="Curso por mail" desde={25} />
        <Tarjeta n={24} unidad="h" texto="Te responde una profe" desde={50} />
      </Seguro>
    </Cuaderno>
  )
}

export function R01() {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(2)}><Gancho /></Sequence>
      <Sequence from={s(2)} durationInFrames={s(4)}><QueEs /></Sequence>
      <Sequence from={s(6)} durationInFrames={s(5)}><TodoIgual /></Sequence>
      <Sequence from={s(11)} durationInFrames={s(5)}><Puertas /></Sequence>
      <Sequence from={s(16)}><Cierre cta="Hacé el diagnóstico gratis" /></Sequence>
    </AbsoluteFill>
  )
}
