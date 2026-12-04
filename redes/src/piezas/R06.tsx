import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion'
import { Cierre, Cuaderno, Seguro, Titulo, useEntrada, tex } from '../componentes'
import { C, F, s } from '../marca'

// R06 · Desafío de cálculo mental (15 s)
export const R06_DURACION = s(15)

const CUENTAS = [
  { q: '15\\,\\%\\ \\text{de}\\ 200', ops: ['15', '30', '20', '300'], ok: 1 },
  { q: '2^3 \\cdot 2^4 = 2^{\\,?}', ops: ['12', '1', '7', '64'], ok: 2 },
  { q: '72\\ \\text{km/h} = \\ ?\\ \\text{m/s}', ops: ['20', '7{,}2', '36', '259'], ok: 0 },
  { q: '\\log_2 8', ops: ['4', '16', '2', '3'], ok: 3 },
]
const POR = 60 // 2 s por cuenta
const INICIO = 60

function Barra() {
  const f = useCurrentFrame()
  const resto = interpolate(f, [0, INICIO + CUENTAS.length * POR + 30], [1, 0], { extrapolateRight: 'clamp' })
  return (
    <div style={{ position: 'absolute', top: 260, left: 80, right: 120, height: 34, background: C.cuadricula, borderRadius: 999 }}>
      <div style={{ width: `${resto * 100}%`, height: '100%', background: resto < 0.2 ? C.rojo : C.pizarron, borderRadius: 999 }} />
    </div>
  )
}

function Cuenta({ i }: { i: number }) {
  const f = useCurrentFrame()
  const c = CUENTAS[i]
  const e = useEntrada(0)
  const revela = f > 36
  return (
    <div style={{ opacity: e, transform: `translateX(${(1 - e) * 80}px)`, display: 'flex', flexDirection: 'column', gap: 60 }}>
      <div style={{ fontSize: 110, textAlign: 'center', color: C.tinta }} dangerouslySetInnerHTML={{ __html: tex(c.q) }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
        {c.ops.map((o, k) => {
          const ok = revela && k === c.ok
          return (
            <div key={k} style={{ background: ok ? C.bien : '#fff', color: ok ? '#fff' : C.tinta, border: `5px solid ${ok ? C.bien : C.cuadricula}`, borderRadius: 28, padding: '34px 0', textAlign: 'center', fontSize: 84, transform: ok ? `scale(${1 + 0.06 * Math.max(0, 1 - (f - 36) / 8)})` : undefined }}>
              <span dangerouslySetInnerHTML={{ __html: tex(o) }} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Desafio() {
  const f = useCurrentFrame()
  const aciertos = Math.max(0, Math.min(CUENTAS.length, Math.floor((f - INICIO - 36) / POR) + 1))
  return (
    <Cuaderno>
      <Barra />
      <Seguro style={{ justifyContent: 'center' }}>
        {f < INICIO ? (
          <Titulo texto="¿Cuántas sacás en un minuto?" size={108} />
        ) : (
          CUENTAS.map((_, i) => (
            <Sequence key={i} from={INICIO + i * POR} durationInFrames={i === CUENTAS.length - 1 ? POR + 30 : POR} layout="none">
              <Cuenta i={i} />
            </Sequence>
          ))
        )}
      </Seguro>
      {f >= INICIO && (
        <div style={{ position: 'absolute', bottom: 400, left: 80, right: 120, textAlign: 'center', fontFamily: F.titulo, fontWeight: 800, fontSize: 64, color: C.verde }}>
          Aciertos: <span style={{ color: C.tinta, background: C.vertice, borderRadius: 14, padding: '0 22px' }}>{aciertos}</span>
        </div>
      )}
    </Cuaderno>
  )
}

export function R06() {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={INICIO + CUENTAS.length * POR + 30}><Desafio /></Sequence>
      <Sequence from={INICIO + CUENTAS.length * POR + 30}><Cierre cta="Jugá y comentá tu récord" /></Sequence>
    </AbsoluteFill>
  )
}
