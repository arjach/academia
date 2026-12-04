import type { ReactNode } from 'react'
import { useCurrentFrame } from 'remotion'
import { Slide, tex } from '../componentes'
import { C, F } from '../marca'

// Cada carrusel es una composición de N cuadros: el cuadro i es la slide i + 1.

const H1 = ({ children, size = 92 }: { children: ReactNode; size?: number }) => (
  <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: size, lineHeight: 1.06, color: C.verde, letterSpacing: -1 }}>{children}</div>
)
const P = ({ children, size = 44 }: { children: ReactNode; size?: number }) => <div style={{ fontSize: size, lineHeight: 1.3 }}>{children}</div>
const T = ({ t, size = 64, color }: { t: string; size?: number; color?: string }) => <span style={{ fontSize: size, color }} dangerouslySetInnerHTML={{ __html: tex(t) }} />
const Resaltado = ({ children }: { children: ReactNode }) => <span style={{ background: C.vertice, color: C.tinta, borderRadius: 12, padding: '0 14px' }}>{children}</span>

function Portada({ titulo, sub }: { titulo: ReactNode; sub?: string }) {
  return (
    <>
      <svg width="1080" height="1350" style={{ position: 'absolute', left: -90, top: -96 }}>
        <path d="M 800 1300 Q 960 760 1120 1300" fill="none" stroke={C.pizarron} strokeWidth="14" strokeLinecap="round" opacity="0.12" />
      </svg>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40 }}>
        <H1 size={110}>{titulo}</H1>
        {sub && <P size={50}>{sub}</P>}
      </div>
    </>
  )
}

// ---------- C02 · ¿Llegás bien al ingreso? ----------
const PREGUNTAS = [
  { q: '-2^2 + (-2)^2 = \\ ?', ops: ['8', '0', '-8', '4'] },
  { q: '(x+3)^2 = \\ ?', ops: ['x^2 + 9', 'x^2 + 6x + 9', 'x^2 + 3x + 9', '2x + 6'] },
  { q: '72\\ \\text{km/h son\\ldots}', ops: ['20\\ \\text{m/s}', '7{,}2\\ \\text{m/s}', '259\\ \\text{m/s}', '36\\ \\text{m/s}'] },
  { q: '\\operatorname{sen} 30^\\circ = \\ ?', ops: ['\\tfrac{\\sqrt3}{2}', '1', '\\tfrac12', '\\tfrac{\\sqrt2}{2}'] },
  { q: '\\text{Si } 2x - 1 > 5\\text{:}', ops: ['x > 2', 'x > 3', 'x < 3', 'x > 6'] },
]

export function C02() {
  const i = useCurrentFrame()
  const total = 6
  if (i === 0)
    return (
      <Slide n={1} total={total}>
        <Portada titulo={<>¿Llegás bien al ingreso?</>} sub="Probate con 5 preguntas que aparecen en todos los ingresos. Sin calculadora." />
      </Slide>
    )
  const p = PREGUNTAS[i - 1]
  const largo = p.ops.some((o) => o.length > 10)
  return (
    <Slide n={i + 1} total={total}>
      <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 44, color: C.gris }}>Pregunta {i} de 5</div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40 }}>
      <div style={{ background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 28, padding: '64px 40px', textAlign: 'center' }}>
        <T t={p.q} size={p.q.length > 30 ? 72 : 92} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: largo ? '1fr' : '1fr 1fr', gap: 24 }}>
        {p.ops.map((o, k) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 26, background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 24, padding: largo ? '22px 30px' : '40px 30px' }}>
            <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 44, color: '#fff', background: C.pizarron, borderRadius: 999, width: 68, height: 68, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{'ABCD'[k]}</span>
            <T t={o} size={62} />
          </div>
        ))}
      </div>
      </div>
      {i === 5 && <P size={46}><b>Respuestas en los comentarios.</b> ¿Cuántas sacaste?</P>}
    </Slide>
  )
}

// ---------- C05 · 7 errores ----------
const ERRORES = [
  { t: 'El signo menos', mal: '-3^2 = 9', bien: '-3^2 = -9', nota: 'La potencia va antes que el signo.' },
  { t: 'Simplificar en una suma', mal: '\\dfrac{x+6}{6} = x + 1', bien: '\\dfrac{x+6}{6} = \\dfrac{x}{6} + 1', nota: 'Solo se simplifican factores, no términos.' },
  { t: 'Dividir por un negativo', mal: '-2x > 6 \\Rightarrow x > -3', bien: '-2x > 6 \\Rightarrow x < -3', nota: 'Al dividir por un número negativo, la desigualdad se da vuelta.' },
  { t: 'El cuadrado de una suma', mal: '(a+b)^2 = a^2 + b^2', bien: '(a+b)^2 = a^2 + 2ab + b^2', nota: 'Falta el doble producto: dibujá el cuadrado y lo ves.' },
  { t: 'La raíz de una suma', mal: '\\sqrt{9+16} = 3 + 4 = 7', bien: '\\sqrt{9+16} = \\sqrt{25} = 5', nota: 'La raíz no se reparte en la suma.' },
  { t: 'Mezclar unidades', mal: '72\\ \\tfrac{\\text{km}}{\\text{h}} \\cdot 10\\ \\text{s} = 720\\ \\text{m}', bien: '20\\ \\tfrac{\\text{m}}{\\text{s}} \\cdot 10\\ \\text{s} = 200\\ \\text{m}', nota: 'Primero pasá todo a las mismas unidades: 72 km/h son 20 m/s.' },
]

export function C05() {
  const i = useCurrentFrame()
  const total = 9
  if (i === 0)
    return (
      <Slide n={1} total={total}>
        <Portada titulo={<><span style={{ color: C.vertice, fontSize: 220, display: 'block', lineHeight: 1 }}>7</span>errores que hacen desaprobar el ingreso</>} sub="Guardalo para repasar antes del examen." />
      </Slide>
    )
  if (i === 7)
    return (
      <Slide n={8} total={total}>
        <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 44, color: C.gris }}>Error 7</div>
        <H1>Estudiar todo igual</H1>
        <Caja bien={false}><P size={50}>Repasar todo, todo el tiempo, sin saber qué te falta.</P></Caja>
        <Caja bien><P size={50}>Medirte primero y estudiar lo que te falta.</P></Caja>
        <P>Con un diagnóstico de 15 minutos sabés por dónde empezar.</P>
      </Slide>
    )
  if (i === 8)
    return (
      <Slide n={9} total={total}>
        <Portada titulo={<>Te los explicamos uno por día, <Resaltado>gratis</Resaltado>, en tu mail</>} sub="Curso de 7 días con un ejercicio para probarte. Anotate desde el link de la bio." />
      </Slide>
    )
  const e = ERRORES[i - 1]
  return (
    <Slide n={i + 1} total={total}>
      <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 44, color: C.gris }}>Error {i}</div>
      <H1>{e.t}</H1>
      <Caja bien={false}><T t={e.mal} size={62} /></Caja>
      <Caja bien><T t={e.bien} size={62} /></Caja>
      <P>{e.nota}</P>
    </Slide>
  )
}

function Caja({ bien, children }: { bien: boolean; children: ReactNode }) {
  const color = bien ? C.bien : C.rojo
  return (
    <div style={{ position: 'relative', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, padding: '50px 36px 36px', textAlign: 'center' }}>
      <span style={{ position: 'absolute', top: -30, left: 30, fontFamily: F.titulo, fontWeight: 800, fontSize: 40, color: '#fff', background: color, borderRadius: 999, padding: '4px 24px' }}>{bien ? '✓ Bien' : '✗ Mal'}</span>
      {children}
    </div>
  )
}

// ---------- C08 · Qué entra en tu ingreso ----------
const PIE_C08 = 'Según los cuadernillos oficiales de ingreso de cada universidad.'

function Lista({ items }: { items: string[] }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40 }}>
      {items.map((t) => (
        <div key={t} style={{ display: 'flex', gap: 26, alignItems: 'flex-start', fontSize: 56, lineHeight: 1.25 }}>
          <span style={{ width: 26, height: 26, borderRadius: 999, background: C.vertice, marginTop: 20, flexShrink: 0 }} />
          {t}
        </div>
      ))}
    </div>
  )
}

function Columna({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div style={{ flex: 1, background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 28, padding: '36px 34px', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 60, color: C.pizarron }}>{titulo}</div>
      <div style={{ fontSize: 48, lineHeight: 1.3 }}>{children}</div>
    </div>
  )
}

export function C08() {
  const i = useCurrentFrame()
  const total = 6
  const slides = [
    <Slide key={0} n={1} total={total} pie={PIE_C08}>
      <Portada titulo={<>¿Qué entra en tu ingreso?</>} sub="Matemática y física de la UNS y de la UTN Bahía Blanca, tema por tema." />
      <div style={{ display: 'flex', gap: 30 }}>
        <Columna titulo="UNS">Matemática y física</Columna>
        <Columna titulo="UTN">Matemática</Columna>
      </div>
    </Slide>,
    <Slide key={1} n={2} total={total} pie={PIE_C08}>
      <H1>Entra en las dos</H1>
      <Lista items={['Números reales, potencias y raíces', 'Expresiones algebraicas y polinomios: Ruffini y factorización', 'Ecuaciones e inecuaciones', 'Funciones: lineal y cuadrática']} />
    </Slide>,
    <Slide key={2} n={3} total={total} pie={PIE_C08}>
      <H1>Trigonometría</H1>
      <div style={{ flex: 1, display: 'flex', gap: 30, alignItems: 'center' }}>
        <Columna titulo="UNS">Ángulos en grados y radianes, y razones en el triángulo rectángulo.</Columna>
        <Columna titulo="UTN">Además: teoremas del seno y del coseno y ecuaciones trigonométricas.</Columna>
      </div>
    </Slide>,
    <Slide key={3} n={4} total={total} pie={PIE_C08}>
      <H1>Lo que cambia</H1>
      <div style={{ flex: 1, display: 'flex', gap: 30, alignItems: 'center' }}>
        <Columna titulo="Solo UNS">Logaritmos y sus propiedades.</Columna>
        <Columna titulo="Solo UTN">Geometría: triángulos, cuadriláteros, áreas y círculo. Ecuaciones con valor absoluto.</Columna>
      </div>
    </Slide>,
    <Slide key={4} n={5} total={total} pie={PIE_C08}>
      <H1>Física en la UNS</H1>
      <Lista items={['Magnitudes, unidades y vectores', 'Cinemática en una dimensión: MRU, MRUV, caída libre y tiro vertical', 'Dinámica: leyes de Newton, rozamiento y plano inclinado']} />
      <P size={40}>El tiro oblicuo y el movimiento circular no entran.</P>
    </Slide>,
    <Slide key={5} n={6} total={total}>
      <Portada titulo={<>Elegí tu universidad en el diagnóstico</>} sub="Te armamos el plan solo con lo que entra en tu ingreso. Gratis, en 15 minutos." />
    </Slide>,
  ]
  return slides[i]
}

// ---------- C11 · Plan de verano ----------
const SEMANAS = ['Números y álgebra', 'Ecuaciones e inecuaciones', 'Funciones', 'Trigonometría', 'Física', 'Repaso y trabajos prácticos']

export function C11() {
  const i = useCurrentFrame()
  const total = 5
  const slides = [
    <Slide key={0} n={1} total={total}>
      <Portada titulo={<>Cómo estudiar en el verano sin quemarte</>} sub="Un plan de 6 semanas para llegar al ingreso de febrero." />
    </Slide>,
    <Slide key={1} n={2} total={total}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40 }}>
        <H1 size={100}>Primero, medite</H1>
        <P size={52}>15 minutos de diagnóstico te dicen qué temas ya tenés y cuáles te faltan. Así no repasás lo que ya sabés.</P>
      </div>
    </Slide>,
    <Slide key={2} n={3} total={total}>
      <H1>6 semanas</H1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {SEMANAS.map((t, k) => (
          <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 26, background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 22, padding: '18px 26px' }}>
            <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 36, color: '#fff', background: k === 5 ? C.vertice : C.pizarron, borderRadius: 14, padding: '6px 16px', minWidth: 150, textAlign: 'center' }}>Semana {k + 1}</span>
            <span style={{ fontSize: 44 }}>{t}</span>
          </div>
        ))}
      </div>
    </Slide>,
    <Slide key={3} n={4} total={total}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 50 }}>
        {[['45', 'minutos por día'], ['5', 'días por semana'], ['1', 'día libre de verdad']].map(([n, t]) => (
          <div key={t} style={{ display: 'flex', alignItems: 'baseline', gap: 30 }}>
            <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 170, color: C.pizarron, minWidth: 230, textAlign: 'right' }}>{n}</span>
            <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 64, color: C.tinta }}>{t}</span>
          </div>
        ))}
      </div>
    </Slide>,
    <Slide key={4} n={5} total={total}>
      <Portada titulo={<>Tu plan exacto lo arma el diagnóstico</>} sub="Con las unidades que te faltan y las semanas que quedan hasta tu examen. Gratis, link en la bio." />
    </Slide>,
  ]
  return slides[i]
}

// ---------- P01 · Quiénes somos (para fijar en el perfil) ----------
const PASOS = [
  ['Diagnóstico gratis', '15 minutos para saber qué temas ya tenés y cuáles te faltan.'],
  ['Tu plan', 'Solo las unidades que te faltan, ordenadas hasta la fecha de tu examen.'],
  ['Práctica', 'Ejercicios que se corrigen al instante y dibujos que se mueven.'],
  ['Una profe', 'Corrige tus trabajos prácticos y responde tus consultas.'],
]

export function P01() {
  const i = useCurrentFrame()
  const total = 6
  const slides = [
    <Slide key={0} n={1} total={total}>
      <Portada titulo={<>Te preparamos para el ingreso a la <Resaltado>UNS</Resaltado> y la <Resaltado>UTN</Resaltado></>} sub="Matemática y física para el ingreso a la universidad. Desde Bahía Blanca, online y presencial." />
    </Slide>,
    <Slide key={1} n={2} total={total}>
      <H1>Qué preparamos</H1>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 34 }}>
        {[['Matemática', 'Ingreso a la UNS y a la UTN Bahía Blanca'], ['Física', 'Ingreso a las carreras de la UNS que la piden'], ['Previas de Matemática', 'Repaso para las mesas de 4.º a 6.º año']].map(([t, s]) => (
          <div key={t} style={{ background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 28, padding: '30px 36px' }}>
            <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 64, color: C.pizarron }}>{t}</div>
            <div style={{ fontSize: 44, marginTop: 6 }}>{s}</div>
          </div>
        ))}
      </div>
    </Slide>,
    <Slide key={2} n={3} total={total}>
      <H1>Cómo funciona</H1>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
        {PASOS.map(([t, s], k) => (
          <div key={t} style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
            <span style={{ flexShrink: 0, width: 84, height: 84, borderRadius: 999, background: k === 0 ? C.vertice : C.pizarron, color: k === 0 ? C.tinta : '#fff', fontFamily: F.titulo, fontWeight: 800, fontSize: 48, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{k + 1}</span>
            <div>
              <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 54, color: C.verde }}>{t}</div>
              <div style={{ fontSize: 40, lineHeight: 1.25 }}>{s}</div>
            </div>
          </div>
        ))}
      </div>
    </Slide>,
    <Slide key={3} n={4} total={total}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40 }}>
        <H1 size={100}>Profesoras de Bahía Blanca</H1>
        <P size={52}>No es una app que te deja solo: cada trabajo práctico lo corrige una profe, por escrito y por audio.</P>
        <P size={46}>Clases online y presenciales en Washington 990.</P>
      </div>
    </Slide>,
    <Slide key={4} n={5} total={total}>
      <H1>Empezá gratis</H1>
      <Lista items={['Diagnóstico de 15 minutos', 'Curso de 7 días por mail', 'Juegos de cálculo y de física', 'Clase abierta en vivo']} />
      <P size={46}>Y cuando quieras seguir, pagás solo las unidades que te faltan: <b>desde $5.000 cada una</b>.</P>
    </Slide>,
    <Slide key={5} n={6} total={total}>
      <Portada titulo={<>Hacé el diagnóstico gratis</>} sub="Link en la bio. ¿Dudas? Escribinos por WhatsApp al 291 642-6370." />
    </Slide>,
  ]
  return slides[i]
}
