import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'
import { Aparece, Cierre, Cuaderno, Formula, Marca, Seguro, Titulo, Trazo, useAvance, useEntrada } from '../componentes'
import { C, F, s } from '../marca'

export const AD_A_DURACION = s(15)
export const AD_B_DURACION = s(25)

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

// ---------- AD-A · para alumnos ----------

function Gancho() {
  return (
    <Cuaderno>
      <Seguro style={{ justifyContent: 'center', alignItems: 'center', gap: 60 }}>
        <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 64, color: C.verde, textAlign: 'center' }}>Si pensaste que estaba bien…</div>
        <Formula size={150} partes={[{ tex: '-3^2 = 9' }]} />
        <Marca bien={false} desde={8} size={84} />
      </Seguro>
    </Cuaderno>
  )
}

const PREGUNTAS = ['−2² + (−2)² = ?', '72 km/h = ? m/s', 'sen 30° = ?', '2x − 1 > 5']

function Celular() {
  const f = useCurrentFrame()
  const { height } = useVideoConfig()
  const chico = height < 1500
  const W = chico ? 470 : 560
  const H = chico ? 860 : 1060
  const progreso = interpolate(f, [0, 110], [0, 1], clamp)
  const minutos = Math.round(interpolate(f, [0, 110], [0, 15], clamp))
  const resultado = useEntrada(115)
  return (
    <Cuaderno>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: W, height: H, background: C.verde, borderRadius: 70, padding: 22, boxShadow: '0 30px 60px rgba(30,61,39,.25)' }}>
          <div style={{ width: '100%', height: '100%', background: C.papel, borderRadius: 52, padding: '50px 34px', display: 'flex', flexDirection: 'column', gap: 26, overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: F.titulo, fontWeight: 800, fontSize: 34, color: C.verde }}>
              <span>Diagnóstico</span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{String(minutos).padStart(2, '0')}:00</span>
            </div>
            <div style={{ height: 16, background: C.cuadricula, borderRadius: 999 }}>
              <div style={{ width: `${progreso * 100}%`, height: '100%', background: C.pizarron, borderRadius: 999 }} />
            </div>
            {resultado < 0.05 ? (
              PREGUNTAS.map((q, i) => {
                const hecho = f > 20 + i * 24
                return (
                  <div key={q} style={{ display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: `3px solid ${hecho ? C.pizarron : C.cuadricula}`, borderRadius: 22, padding: '22px 22px', fontSize: chico ? 30 : 36, whiteSpace: 'nowrap' }}>
                    <span style={{ width: 44, height: 44, borderRadius: 999, background: hecho ? C.pizarron : C.cuadricula, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>{hecho ? '✓' : i + 1}</span>
                    {q}
                  </div>
                )
              })
            ) : (
              <div style={{ opacity: resultado, display: 'flex', flexDirection: 'column', gap: 22, marginTop: 10 }}>
                <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 44, color: C.verde }}>Tu resultado</div>
                {[['M3 · Ecuaciones', true], ['M4 · Funciones', false], ['F2 · Cinemática', false]].map(([t, ok]) => (
                  <div key={String(t)} style={{ display: 'flex', flexDirection: 'column', gap: 6, background: '#fff', border: `3px solid ${ok ? C.bien : C.rojo}`, borderRadius: 22, padding: '18px 24px', fontSize: chico ? 32 : 38 }}>
                    <span>{t}</span>
                    <span style={{ fontFamily: F.titulo, fontWeight: 800, color: ok ? C.bien : C.rojo, whiteSpace: 'nowrap' }}>{ok ? '✓ Lo tenés' : '✗ Para repasar'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </AbsoluteFill>
    </Cuaderno>
  )
}

export function AD_A() {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={45}><Gancho /></Sequence>
      <Sequence from={45} durationInFrames={75}>
        <Cuaderno><Seguro style={{ justifyContent: 'center' }}><Titulo texto="…te conviene hacer esto antes del ingreso" size={100} /></Seguro></Cuaderno>
      </Sequence>
      <Sequence from={s(4)} durationInFrames={s(5)}><Celular /></Sequence>
      <Sequence from={s(9)} durationInFrames={s(3)}>
        <Cuaderno>
          <Seguro style={{ justifyContent: 'center', gap: 50 }}>
            <Titulo texto="Te dice qué te falta y te arma el plan" size={96} />
            <Aparece desde={30}><div style={{ textAlign: 'center', fontFamily: F.titulo, fontWeight: 800, fontSize: 56, color: C.tinta }}><span style={{ background: C.vertice, borderRadius: 14, padding: '4px 22px' }}>Gratis. Sin registrarte.</span></div></Aparece>
          </Seguro>
        </Cuaderno>
      </Sequence>
      <Sequence from={s(12)}><Cierre cta="Hacé el diagnóstico gratis" /></Sequence>
    </AbsoluteFill>
  )
}

// ---------- AD-B · para familias ----------

function Renglones() {
  const items = ['Sabe qué le falta (diagnóstico gratis)', 'Tiene una profe que corrige su trabajo', 'Ustedes reciben un informe cada mes']
  return (
    <Cuaderno>
      <Seguro style={{ justifyContent: 'center', gap: 60 }}>
        {items.map((t, i) => {
          const desde = i * 60
          return (
            <div key={t} style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', gap: 26 }}>
              <Aparece desde={desde}><span style={{ display: 'inline-flex', width: 70, height: 70, borderRadius: 999, background: C.pizarron, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontFamily: F.titulo, fontWeight: 800 }}>✓</span></Aparece>
              <Escrito texto={t} desde={desde + 4} />
            </div>
          )
        })}
      </Seguro>
    </Cuaderno>
  )
}

function Escrito({ texto, desde }: { texto: string; desde: number }) {
  const t = useAvance(desde, desde + 40)
  return (
    <div style={{ position: 'relative', fontFamily: F.titulo, fontWeight: 800, fontSize: 70, lineHeight: 1.12, color: C.verde, clipPath: `inset(0 ${100 - t * 100}% 0 0)` }}>
      {texto}
    </div>
  )
}

function Informe() {
  const f = useCurrentFrame()
  const e = useEntrada(0)
  const unidades = Math.round(interpolate(f, [15, 60], [0, 5], clamp))
  const nota = Math.round(interpolate(f, [40, 80], [0, 8], clamp))
  return (
    <Cuaderno>
      <Seguro style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: '100%', background: '#fff', border: `4px solid ${C.cuadricula}`, borderRadius: 36, padding: '50px 50px 30px', opacity: e, transform: `translateY(${(1 - e) * 40}px)`, boxShadow: `0 14px 0 ${C.cuadricula}` }}>
          <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 40, color: C.gris }}>Informe de noviembre</div>
          <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 64, color: C.verde, margin: '6px 0 34px' }}>Avance de Sofía</div>
          {[['Unidades terminadas', `${unidades} de 9`], ['Último trabajo práctico', `${nota}/10`]].map(([a, b]) => (
            <div key={a} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 46, padding: '20px 0', borderTop: `3px solid ${C.cuadricula}` }}>
              <span>{a}</span>
              <b style={{ fontFamily: F.titulo, color: C.pizarron, fontVariantNumeric: 'tabular-nums' }}>{b}</b>
            </div>
          ))}
          <div style={{ position: 'relative', height: 260 }}>
            <Trazo d="M 20 230 Q 300 220 420 150 T 780 30" desde={30} hasta={130} w={820} h={260} grosor={12} />
          </div>
        </div>
      </Seguro>
    </Cuaderno>
  )
}

export function AD_B() {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(3)}>
        <Cuaderno><Seguro style={{ justifyContent: 'center' }}><Titulo texto="¿Tu hijo o tu hija rinde el ingreso a la universidad?" size={96} paso={3} /></Seguro></Cuaderno>
      </Sequence>
      <Sequence from={s(3)} durationInFrames={s(6)}><Renglones /></Sequence>
      <Sequence from={s(9)} durationInFrames={s(6)}><Informe /></Sequence>
      <Sequence from={s(15)} durationInFrames={s(5)}>
        <Cuaderno>
          <Seguro style={{ justifyContent: 'center', gap: 50 }}>
            <Titulo texto="Empieza desde $5.000 por unidad" size={104} />
            <Aparece desde={30}><div style={{ textAlign: 'center', fontSize: 52, lineHeight: 1.3 }}>Profesoras de Bahía Blanca con años en el aula</div></Aparece>
          </Seguro>
        </Cuaderno>
      </Sequence>
      <Sequence from={s(20)}><Cierre cta="Empezá por el diagnóstico gratis" /></Sequence>
    </AbsoluteFill>
  )
}
