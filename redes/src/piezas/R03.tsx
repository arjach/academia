import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion'
import { Aparece, Cierre, Cuaderno, Formula, Marca, Seguro, Titulo } from '../componentes'
import { C, F, s } from '../marca'

// R03 · El error más común: −3² no es 9 (15 s)
export const R03_DURACION = s(15)

function Error() {
  const f = useCurrentFrame()
  const late = 1 + 0.08 * Math.sin(f / 4)
  return (
    <Cuaderno>
      <Seguro style={{ justifyContent: 'center', alignItems: 'center', gap: 70 }}>
        <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 70, color: C.verde }}>¿Está bien?</div>
        <Formula size={150} partes={[{ tex: '-3^2 =' }, { tex: '9', tachar: 70 }]} />
        <div style={{ height: 120, display: 'flex', alignItems: 'center' }}>
          {f < 60 ? (
            <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 110, color: C.vertice, transform: `scale(${late})`, display: 'inline-block' }}>¿?</span>
          ) : (
            <Marca bien={false} desde={60} size={80} />
          )}
        </div>
      </Seguro>
    </Cuaderno>
  )
}

function Explicacion() {
  const f = useCurrentFrame()
  const flecha = interpolate(f, [90, 110], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return (
    <Cuaderno>
      <Seguro style={{ justifyContent: 'center', alignItems: 'flex-start', gap: 60 }}>
        <Formula size={80} partes={[{ tex: '-3^2' }, { tex: '= -(3 \\cdot 3)', desde: 15 }, { tex: '= -9', desde: 40, color: C.bien }]} />
        <div style={{ position: 'relative' }}>
          <Formula size={80} desde={60} partes={[{ tex: '(-3)^2 = 9', color: C.azul }]} />
          <svg style={{ position: 'absolute', left: 30, top: 190, overflow: 'visible', opacity: flecha }} width="200" height="160">
            <path d="M 120 150 Q 60 120 50 20" fill="none" stroke={C.vertice} strokeWidth="12" strokeLinecap="round" />
            <path d="M 25 50 L 50 10 L 78 46" fill="none" stroke={C.vertice} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <Aparece desde={100} style={{ position: 'absolute', left: 170, top: 300, whiteSpace: 'nowrap' }}>
            <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 60, color: C.tinta, background: C.vertice, padding: '8px 24px', borderRadius: 16 }}>la diferencia está acá</span>
          </Aparece>
        </div>
      </Seguro>
    </Cuaderno>
  )
}

export function R03() {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(5)}><Error /></Sequence>
      <Sequence from={s(5)} durationInFrames={s(5)}><Explicacion /></Sequence>
      <Sequence from={s(10)} durationInFrames={s(2)}>
        <Cuaderno><Seguro style={{ justifyContent: 'center' }}><Titulo texto="La potencia va antes que el signo" size={104} /></Seguro></Cuaderno>
      </Sequence>
      <Sequence from={s(12)}><Cierre cta="Curso gratis: 7 errores en 7 días" /></Sequence>
    </AbsoluteFill>
  )
}
