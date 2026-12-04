import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion'
import { Cierre, Cuaderno, Formula, Marca, Seguro, useEntrada, tex } from '../componentes'
import { C, F, s } from '../marca'

// R09 · (a + b)² en un dibujo (15 s)
export const R09_DURACION = s(15)

const U = 130 // px por unidad: a = 3, b = 2
const A = 3 * U
const B = 2 * U
const X0 = (1080 - 120 - (A + B)) / 2 + 40
const Y0 = 620

function Parte({ x, y, w, h, color, etiqueta, desde, parpadeo = false }: { x: number; y: number; w: number; h: number; color: string; etiqueta: string; desde: number; parpadeo?: boolean }) {
  const f = useCurrentFrame()
  const e = useEntrada(desde)
  const brillo = parpadeo && f > 0 ? 0.55 + 0.45 * Math.abs(Math.cos(f / 5)) : 1
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, opacity: e * brillo, border: `5px solid ${C.tinta}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.85 + 0.15 * e})` }}>
      <span style={{ fontSize: 58, color: color === C.vertice ? C.tinta : '#fff' }} dangerouslySetInnerHTML={{ __html: tex(etiqueta) }} />
    </div>
  )
}

function Cuadrado({ parpadeo = false, inicio = 0, dy = 0 }: { parpadeo?: boolean; inicio?: number; dy?: number }) {
  const Y = Y0 + dy
  const lado = (t: string, style: React.CSSProperties) => <div style={{ position: 'absolute', fontSize: 64, color: C.tinta, ...style }} dangerouslySetInnerHTML={{ __html: tex(t) }} />
  return (
    <>
      {lado('a', { left: X0 + A / 2 - 16, top: Y - 100 })}
      {lado('b', { left: X0 + A + B / 2 - 16, top: Y - 100 })}
      {lado('a', { left: X0 - 80, top: Y + A / 2 - 40 })}
      {lado('b', { left: X0 - 80, top: Y + A + B / 2 - 40 })}
      <Parte x={X0} y={Y} w={A} h={A} color={C.pizarron} etiqueta="a^2 = 9" desde={inicio} />
      <Parte x={X0 + A} y={Y} w={B} h={A} color={C.azul} etiqueta="ab = 6" desde={inicio + 30} parpadeo={parpadeo} />
      <Parte x={X0} y={Y + A} w={A} h={B} color={C.azul} etiqueta="ab = 6" desde={inicio + 60} parpadeo={parpadeo} />
      <Parte x={X0 + A} y={Y + A} w={B} h={B} color={C.vertice} etiqueta="b^2 = 4" desde={inicio + 90} />
    </>
  )
}

function Dibujo() {
  const f = useCurrentFrame()
  const total = interpolate(f, [140, 155], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return (
    <Cuaderno>
      <div style={{ position: 'absolute', top: 300, left: 80, right: 120, textAlign: 'center', fontFamily: F.titulo, fontWeight: 800, fontSize: 64, color: C.verde }}>Un cuadrado de lado a + b</div>
      <Cuadrado inicio={10} />
      <div style={{ position: 'absolute', top: Y0 + A + B + 60, left: 80, right: 120, textAlign: 'center', fontSize: 66, opacity: total }} dangerouslySetInnerHTML={{ __html: tex('5^2 = 25 = 9 + 6 + 6 + 4') }} />
    </Cuaderno>
  )
}

export function R09() {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(2)}>
        <Cuaderno>
          <Seguro style={{ justifyContent: 'center', alignItems: 'center', gap: 60 }}>
            <Formula size={96} partes={[{ tex: '(a+b)^2 = a^2 + b^2' }]} />
            <Marca bien={false} desde={12} size={80} />
          </Seguro>
        </Cuaderno>
      </Sequence>
      <Sequence from={s(2)} durationInFrames={s(7)}><Dibujo /></Sequence>
      <Sequence from={s(9)} durationInFrames={s(3)}>
        <Cuaderno>
          <div style={{ position: 'absolute', top: 280, left: 80, right: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
            <Formula size={76} partes={[{ tex: '(a+b)^2 = a^2 +' }, { tex: '2ab', color: C.azul }, { tex: '+ b^2' }]} />
            <Marca bien desde={10} size={70} />
          </div>
          <Cuadrado parpadeo inicio={-200} dy={130} />
        </Cuaderno>
      </Sequence>
      <Sequence from={s(12)}><Cierre cta="Curso gratis de 7 días" /></Sequence>
    </AbsoluteFill>
  )
}
