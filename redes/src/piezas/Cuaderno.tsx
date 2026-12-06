import type { ReactNode } from 'react'
import { Img, staticFile, useCurrentFrame } from 'remotion'
import { Slide, LogoMark } from '../componentes'
import { C, F } from '../marca'

// Carruseles hechos con fotos reales del cuaderno de las profes.

const H1 = ({ children, size = 84 }: { children: ReactNode; size?: number }) => (
  <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: size, lineHeight: 1.08, color: C.verde, letterSpacing: -1 }}>{children}</div>
)
const P = ({ children, size = 42 }: { children: ReactNode; size?: number }) => <div style={{ fontSize: size, lineHeight: 1.32 }}>{children}</div>

// Foto del cuaderno "pegada" con cinta, levemente torcida.
function Foto({ src, giro = -1.2, ancho = 900 }: { src: string; giro?: number; ancho?: number }) {
  return (
    <div style={{ position: 'relative', alignSelf: 'center', transform: `rotate(${giro}deg)`, width: ancho }}>
      <div style={{ background: '#fff', padding: 14, borderRadius: 6, boxShadow: '0 10px 30px rgba(36,48,42,.18), 0 2px 6px rgba(36,48,42,.12)' }}>
        <Img src={staticFile(`cuaderno/${src}.jpg`)} style={{ width: '100%', display: 'block', borderRadius: 2 }} />
      </div>
      <div style={{ position: 'absolute', top: -22, left: '50%', width: 170, height: 44, marginLeft: -85, background: 'rgba(242,181,68,.55)', transform: 'rotate(3deg)', borderRadius: 3 }} />
    </div>
  )
}

const Firma = ({ quien }: { quien: string }) => (
  <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 32, color: C.pizarron }}>Del cuaderno de la profe {quien}</div>
)
const Chip = ({ children }: { children: ReactNode }) => (
  <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 46, background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 20, padding: '14px 26px' }}>{children}</span>
)

function Final({ n, total }: { n: number; total: number }) {
  return (
    <Slide n={n} total={total}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40 }}>
        <LogoMark size={140} />
        <H1 size={92}>Así explican las profes: con el cuaderno abierto</H1>
        <P>Si te cuesta física, hacé el diagnóstico gratis y te decimos qué repasar. Link en la bio.</P>
        <P size={36}>¿Dudas? WhatsApp 291 642-6370</P>
      </div>
    </Slide>
  )
}

const Resalta = ({ children }: { children: ReactNode }) => <b style={{ background: C.vertice, borderRadius: 10, padding: '0 12px' }}>{children}</b>
const Centro = ({ children }: { children: ReactNode }) => <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>{children}</div>

// ---------- CR1 · Ley de Ohm con el triángulo de Romina ----------
export function CR1() {
  const i = useCurrentFrame()
  const total = 6
  if (i === 0)
    return (
      <Slide n={1} total={total}>
        <Firma quien="Romina" />
        <H1 size={100}>El triángulo para no olvidarte nunca la Ley de Ohm</H1>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}><Foto src="ohm-triangulo" giro={-2} ancho={860} /></div>
      </Slide>
    )
  if (i === 1)
    return (
      <Slide n={2} total={total}>
        <Firma quien="Romina" />
        <H1>Tapá con el dedo la letra que buscás</H1>
        <P>Lo que queda a la vista es la fórmula. Arriba se divide, abajo se multiplica.</P>
        <div style={{ display: 'flex', gap: 22, justifyContent: 'center', flexWrap: 'wrap', marginTop: 10 }}>
          <Chip>V = I · R</Chip><Chip>I = V / R</Chip><Chip>R = V / I</Chip>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}><Foto src="ohm-triangulo" giro={1.2} ancho={760} /></div>
      </Slide>
    )
  if (i === 2)
    return (
      <Slide n={3} total={total}>
        <Firma quien="Romina" />
        <H1>Probalo con una estufa de tu casa</H1>
        <P>En la casa llegan 220 V. Por la estufa pasan 20 A. ¿Qué resistencia tiene?</P>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}><Foto src="ohm-ej2-enunciado" giro={-1} /></div>
        <P size={38}><b>Pensalo antes de pasar.</b> Pista: tapá la R.</P>
      </Slide>
    )
  if (i === 3)
    return (
      <Slide n={4} total={total}>
        <Firma quien="Romina" />
        <H1>Tapás la R y queda V sobre I</H1>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}><Foto src="ohm-ej2" giro={1} /></div>
        <P>R = 220 V ÷ 20 A = <b style={{ background: C.vertice, borderRadius: 10, padding: '0 12px' }}>11 Ω</b></P>
      </Slide>
    )
  if (i === 4)
    return (
      <Slide n={5} total={total}>
        <Firma quien="Romina" />
        <H1>Ahora vos</H1>
        <P>Un aparato funciona con 220 V y tiene 50 Ω de resistencia. ¿Qué corriente pasa?</P>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}><Foto src="ohm-ej3-enunciado" giro={-1.4} /></div>
        <P size={38}>Dejá tu resultado en los comentarios. La resolución de Romina está en el primer comentario.</P>
      </Slide>
    )
  return <Final n={6} total={total} />
}

// ---------- CR2 · Por qué tu casa está en paralelo ----------
export function CR2() {
  const i = useCurrentFrame()
  const total = 5
  if (i === 0)
    return (
      <Slide n={1} total={total}>
        <Firma quien="Romina" />
        <H1 size={96}>¿Por qué no se apaga toda la casa cuando se quema una lamparita?</H1>
        <Centro><Foto src="casa-no-serie" giro={-1.5} /></Centro>
      </Slide>
    )
  if (i === 1)
    return (
      <Slide n={2} total={total}>
        <Firma quien="Romina" />
        <H1>Si la casa estuviera en serie…</H1>
        <P>La corriente pasaría por todos los aparatos, uno detrás del otro. Cada aparato nuevo la haría más chica, y si uno se rompe, <Resalta>se corta para todos</Resalta>.</P>
        <Centro><Foto src="casa-serie" giro={1} ancho={860} /></Centro>
      </Slide>
    )
  if (i === 2)
    return (
      <Slide n={3} total={total}>
        <Firma quien="Romina" />
        <H1>Por eso se conecta en paralelo</H1>
        <P>Cada aparato recibe los 220 V por su lado. Si uno se rompe, los demás siguen andando.</P>
        <Centro><Foto src="casa-paralelo" giro={-1} ancho={880} /></Centro>
      </Slide>
    )
  if (i === 3)
    return (
      <Slide n={4} total={total}>
        <Firma quien="Romina" />
        <H1>Las preguntas que les deja a sus alumnos</H1>
        <Centro><Foto src="casa-preguntas" giro={1.2} /></Centro>
        <P size={38}>¿Te animás con la de la factura? <b>¿Por qué aumenta el consumo cuando conectás más aparatos?</b> Respondé en los comentarios.</P>
      </Slide>
    )
  return <Final n={5} total={total} />
}

// ---------- CR3 · Térmica, fusible y disyuntor ----------
function Fila({ que, cuida, despues }: { que: string; cuida: string; despues: string }) {
  return (
    <div style={{ background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 24, padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 48, color: C.verde }}>{que}</div>
      <P size={36}>{cuida}</P>
      <P size={32}><span style={{ color: C.gris }}>{despues}</span></P>
    </div>
  )
}

export function CR3() {
  const i = useCurrentFrame()
  const total = 6
  if (i === 0)
    return (
      <Slide n={1} total={total}>
        <Firma quien="Romina" />
        <H1 size={96}>Térmica, fusible y disyuntor: ¿qué hace cada uno?</H1>
        <Centro><Foto src="proteccion-intro" giro={-1.5} ancho={820} /></Centro>
      </Slide>
    )
  if (i === 1)
    return (
      <Slide n={2} total={total}>
        <Firma quien="Romina" />
        <H1>La llave térmica cuida los cables</H1>
        <P>Si pasa demasiada corriente, una tira de dos metales se calienta, se curva y corta. Arreglás el problema y la volvés a subir.</P>
        <Centro><Foto src="proteccion-termica" giro={1} ancho={700} /></Centro>
      </Slide>
    )
  if (i === 2)
    return (
      <Slide n={3} total={total}>
        <Firma quien="Romina" />
        <H1>El fusible hace lo mismo, pero se sacrifica</H1>
        <Centro><Foto src="proteccion-fusible" giro={-1} /></Centro>
        <P>Tiene un filamento que se derrite cuando pasa <Resalta>demasiada corriente</Resalta>. Corta el circuito y hay que cambiarlo por uno nuevo.</P>
      </Slide>
    )
  if (i === 3)
    return (
      <Slide n={4} total={total}>
        <Firma quien="Romina" />
        <H1>El disyuntor te cuida a vos</H1>
        <P>Compara la corriente que entra con la que sale. Si no da igual, es que se está escapando por algún lado (por ejemplo, por una persona), y corta enseguida.</P>
        <Centro><Foto src="proteccion-disyuntor" giro={1.2} ancho={860} /></Centro>
      </Slide>
    )
  if (i === 4)
    return (
      <Slide n={5} total={total}>
        <H1>En una línea</H1>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
          <Fila que="Llave térmica" cuida="Corta si pasa demasiada corriente: cuida los cables." despues="Después: la volvés a subir." />
          <Fila que="Fusible" cuida="Lo mismo, con un filamento que se derrite." despues="Después: se cambia por uno nuevo." />
          <Fila que="Disyuntor diferencial" cuida="Corta si se escapa corriente: cuida a las personas." despues="Después: lo subís cuando encontraste la falla." />
        </div>
        <P size={36}>¿A vos cuál se te salta más seguido?</P>
      </Slide>
    )
  return <Final n={6} total={total} />
}
