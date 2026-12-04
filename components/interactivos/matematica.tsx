'use client'
import { useState } from 'react'
import { C, num, Figura, Deslizador, Opciones, Reproductor, useReloj, plano, Grilla, curva, Flecha, Etiqueta, useArrastre, Manija, clamp, redondear } from './base'

const sub = (n: number) => (n < 0 ? `− ${num(-n)}` : `+ ${num(n)}`)
const coef = (n: number) => (n === 1 ? '' : n === -1 ? '−' : num(n))

// M1 — Intervalos en la recta numérica
export function Intervalos() {
  const [a, setA] = useState(-2)
  const [b, setB] = useState(3)
  const [ci, setCi] = useState(true)
  const [cd, setCd] = useState(false)
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  const p = plano(600, 120, -6.5, 6.5, -1, 1)
  const y = 62
  const extremo = (x: number, cerrado: boolean) => (
    <circle cx={p.X(x)} cy={y} r={8} fill={cerrado ? C.pizarron : C.papel} stroke={C.pizarron} strokeWidth={3} />
  )
  return (
    <Figura
      titulo="Un intervalo es un pedazo de la recta"
      consigna="Mové los extremos y elegí si cada uno entra o no. El punto lleno quiere decir que el número está incluido."
      controles={<>
        <Deslizador etiqueta="Extremo a" valor={a} min={-6} max={6} paso={0.5} onChange={setA} />
        <Deslizador etiqueta="Extremo b" valor={b} min={-6} max={6} paso={0.5} onChange={setB} />
        <Opciones etiqueta="Extremo izquierdo" valor={ci ? 'si' : 'no'} opciones={[['si', 'Izquierdo cerrado'], ['no', 'Izquierdo abierto']]} onChange={(v) => setCi(v === 'si')} />
        <Opciones etiqueta="Extremo derecho" valor={cd ? 'si' : 'no'} opciones={[['si', 'Derecho cerrado'], ['no', 'Derecho abierto']]} onChange={(v) => setCd(v === 'si')} />
      </>}
      resultado={<>
        <span className="formula">{ci ? '[' : '('}{num(lo)}, {num(hi)}{cd ? ']' : ')'}</span>
        <span>los x que cumplen {num(lo)} {ci ? '≤' : '<'} x {cd ? '≤' : '<'} {num(hi)}</span>
      </>}
    >
      <svg viewBox="0 0 600 120" role="img" aria-label={`Intervalo de ${num(lo)} a ${num(hi)} en la recta numérica`}>
        <rect width={600} height={120} fill={C.papel} />
        <line x1={14} x2={586} y1={y} y2={y} stroke={C.eje} strokeWidth={2} />
        {Array.from({ length: 13 }, (_, i) => i - 6).map((x) => (
          <g key={x}>
            <line x1={p.X(x)} x2={p.X(x)} y1={y - 6} y2={y + 6} stroke={C.eje} strokeWidth={1.5} />
            <text x={p.X(x)} y={y + 26} textAnchor="middle" fontSize={12} fill={C.suave} fontFamily="var(--display)">{x}</text>
          </g>
        ))}
        <line x1={p.X(lo)} x2={p.X(hi)} y1={y} y2={y} stroke={C.vertice} strokeWidth={10} strokeLinecap="round" opacity={0.9} />
        {extremo(lo, ci)}
        {extremo(hi, cd)}
      </svg>
    </Figura>
  )
}

// M2 — Cuadrado de un binomio con áreas
export function CuadradoBinomio() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(2)
  const L = 250
  const s = L / (a + b)
  const x0 = 70
  const y0 = 24
  const caja = (x: number, y: number, w: number, h: number, fondo: string, borde: string, texto: string) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fondo} stroke={borde} strokeWidth={2} rx={3} />
      {w > 28 && h > 22 && <Etiqueta x={x + w / 2} y={y + h / 2 + 5} color={borde} tam={15}>{texto}</Etiqueta>}
    </g>
  )
  return (
    <Figura
      titulo="(a + b)² es un cuadrado de verdad"
      consigna="Cambiá a y b. El cuadrado grande se arma con un a², un b² y dos rectángulos a·b: por eso aparece el 2ab."
      controles={<>
        <Deslizador etiqueta="a" valor={a} min={1} max={6} onChange={setA} />
        <Deslizador etiqueta="b" valor={b} min={1} max={6} onChange={setB} />
      </>}
      resultado={<span className="formula">({a} + {b})² = {a * a} + {2 * a * b} + {b * b} = {(a + b) ** 2}</span>}
    >
      <svg viewBox="0 0 600 300" role="img" aria-label="Cuadrado de lado a más b dividido en cuatro partes">
        <rect width={600} height={300} fill={C.papel} />
        {caja(x0, y0, a * s, a * s, C.verdeClaro, C.pizarron, 'a²')}
        {caja(x0 + a * s, y0, b * s, a * s, C.azulClaro, C.azul, 'ab')}
        {caja(x0, y0 + a * s, a * s, b * s, C.azulClaro, C.azul, 'ab')}
        {caja(x0 + a * s, y0 + a * s, b * s, b * s, C.amarilloClaro, C.verticeOsc, 'b²')}
        <Etiqueta x={x0 + (a * s) / 2} y={y0 - 6} color={C.suave}>a = {a}</Etiqueta>
        <Etiqueta x={x0 + a * s + (b * s) / 2} y={y0 - 6} color={C.suave}>b = {b}</Etiqueta>
        <Etiqueta x={x0 - 10} y={y0 + (a * s) / 2 + 4} ancla="end" color={C.suave}>a</Etiqueta>
        <Etiqueta x={x0 - 10} y={y0 + a * s + (b * s) / 2 + 4} ancla="end" color={C.suave}>b</Etiqueta>
        <g fontFamily="var(--display)" fill={C.tinta}>
          <text x={380} y={90} fontSize={16} fontWeight={800}>Área total</text>
          <text x={380} y={116} fontSize={14} fill={C.suave}>lado × lado = ({a + b})²</text>
          <text x={380} y={160} fontSize={16} fontWeight={800}>Sumando las partes</text>
          <text x={380} y={186} fontSize={14} fill={C.suave}>{a}² + 2·{a}·{b} + {b}²</text>
          <text x={380} y={230} fontSize={13} fill={C.mal}>Ojo: ({a} + {b})² no es {a}² + {b}²</text>
          <text x={380} y={250} fontSize={13} fill={C.mal}>({a * a + b * b}), le faltan los dos ab.</text>
        </g>
      </svg>
    </Figura>
  )
}

// M3 — Ecuación cuadrática: raíces y discriminante
export function Cuadratica() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(-2)
  const [c, setC] = useState(-3)
  const aa = a === 0 ? 0.5 : a
  const p = plano(600, 320, -7, 7, -9, 9)
  const D = b * b - 4 * aa * c
  const raices = D > 1e-9 ? [(-b - Math.sqrt(D)) / (2 * aa), (-b + Math.sqrt(D)) / (2 * aa)].sort((u, v) => u - v) : Math.abs(D) <= 1e-9 ? [-b / (2 * aa)] : []
  const xv = -b / (2 * aa)
  const yv = aa * xv * xv + b * xv + c
  return (
    <Figura
      titulo="¿Cuántas soluciones tiene ax² + bx + c = 0?"
      consigna="Las soluciones son los puntos donde la parábola toca el eje x. Mové los coeficientes y mirá qué le pasa al discriminante."
      controles={<>
        <Deslizador etiqueta="a" valor={aa} min={-2} max={2} paso={0.5} onChange={(v) => setA(v === 0 ? (aa > 0 ? -0.5 : 0.5) : v)} />
        <Deslizador etiqueta="b" valor={b} min={-6} max={6} paso={1} onChange={setB} />
        <Deslizador etiqueta="c" valor={c} min={-6} max={6} paso={1} onChange={setC} />
      </>}
      resultado={<>
        <span className="formula">Δ = b² − 4ac = {num(D)}</span>
        <span>{raices.length === 2 ? `Δ > 0: dos soluciones, x₁ = ${num(raices[0])} y x₂ = ${num(raices[1])}` : raices.length === 1 ? `Δ = 0: una solución doble, x = ${num(raices[0])}` : 'Δ < 0: la parábola no toca el eje x, no hay solución real'}</span>
      </>}
    >
      <svg viewBox="0 0 600 320" role="img" aria-label={`Parábola de ${num(aa)}x² ${sub(b)}x ${sub(c)}`}>
        <Grilla p={p} cada={2} />
        <path d={curva(p, (x) => aa * x * x + b * x + c)} fill="none" stroke={C.pizarron} strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={p.X(xv)} cy={p.Y(yv)} r={5} fill={C.pizarron} />
        {yv > p.ymin && yv < p.ymax && <Etiqueta x={p.X(xv)} y={p.Y(yv) + (aa > 0 ? 22 : -12)} color={C.suave} tam={12}>vértice</Etiqueta>}
        {raices.map((r) => <circle key={r} cx={p.X(r)} cy={p.Y(0)} r={8} fill={C.vertice} stroke={C.oscuro} strokeWidth={2} />)}
        <Etiqueta x={14} y={22} ancla="start" color={C.pizarron} tam={15}>y = {coef(aa)}x² {sub(b)}x {sub(c)}</Etiqueta>
      </svg>
    </Figura>
  )
}

// M4 — Función lineal: pendiente y ordenada al origen
export function Lineal() {
  const [m, setM] = useState(1.5)
  const [b, setB] = useState(-1)
  const p = plano(600, 400, -6, 6, -4, 4)
  const x1 = 1
  const x2 = 2
  return (
    <Figura
      titulo="Qué hacen m y b en y = mx + b"
      consigna="b es donde la recta corta el eje y. m dice cuánto sube (o baja) la recta cada vez que avanzás 1 hacia la derecha."
      controles={<>
        <Deslizador etiqueta="Pendiente m" valor={m} min={-3} max={3} paso={0.5} onChange={setM} />
        <Deslizador etiqueta="Ordenada b" valor={b} min={-4} max={4} paso={0.5} onChange={setB} />
      </>}
      resultado={<>
        <span className="formula">y = {num(m)}x {sub(b)}</span>
        <span>{m > 0 ? 'Crece' : m < 0 ? 'Decrece' : 'Es constante'}{m !== 0 ? `; corta el eje x en x = ${num(-b / m)}` : ''}</span>
      </>}
    >
      <svg viewBox="0 0 600 400" role="img" aria-label={`Recta y igual a ${num(m)} x ${sub(b)}`}>
        <Grilla p={p} />
        <path d={curva(p, (x) => m * x + b, p.xmin, p.xmax, 2)} stroke={C.pizarron} strokeWidth={3.5} strokeLinecap="round" />
        {m !== 0 && (
          <g>
            <line x1={p.X(x1)} y1={p.Y(m * x1 + b)} x2={p.X(x2)} y2={p.Y(m * x1 + b)} stroke={C.azul} strokeWidth={3} strokeDasharray="6 4" />
            <line x1={p.X(x2)} y1={p.Y(m * x1 + b)} x2={p.X(x2)} y2={p.Y(m * x2 + b)} stroke={C.verticeOsc} strokeWidth={3} strokeDasharray="6 4" />
            <Etiqueta x={p.X(1.5)} y={p.Y(m * x1 + b) + (m > 0 ? 18 : -8)} color={C.azul} tam={12}>avanzo 1</Etiqueta>
            <Etiqueta x={p.X(x2) + 8} y={p.Y(m * x1 + b + m / 2) + 4} ancla="start" color={C.verticeOsc} tam={12}>{m > 0 ? 'sube' : 'baja'} {num(Math.abs(m))}</Etiqueta>
          </g>
        )}
        <circle cx={p.X(0)} cy={p.Y(b)} r={8} fill={C.vertice} stroke={C.oscuro} strokeWidth={2} />
        <Etiqueta x={p.X(0) - 12} y={p.Y(b) + 4} ancla="end" color={C.tinta} tam={12}>b = {num(b)}</Etiqueta>
      </svg>
    </Figura>
  )
}

// M5 — Exponencial y logaritmo: una es el reflejo de la otra
export function ExpLog() {
  const [a, setA] = useState(2)
  const base = Math.abs(a - 1) < 0.05 ? 1.1 : a
  const p = plano(600, 340, -5, 7, -2, 4.8)
  return (
    <Figura
      titulo="El logaritmo es la exponencial dada vuelta"
      consigna="Cambiá la base. La curva amarilla es el reflejo de la verde sobre la recta y = x: lo que en una es x, en la otra es y."
      controles={<Deslizador etiqueta="Base a" valor={base} min={0.3} max={4} paso={0.1} onChange={setA} d={1} />}
      resultado={<>
        <span className="formula">y = {num(base, 1)}ˣ  ↔  y = log<sub>{num(base, 1)}</sub> x</span>
        <span>{base > 1 ? 'Con a > 1, las dos crecen.' : 'Con 0 < a < 1, las dos decrecen.'} Siempre pasan por (0; 1) y (1; 0).</span>
      </>}
    >
      <svg viewBox="0 0 600 340" role="img" aria-label={`Exponencial de base ${num(base, 1)} y su logaritmo`}>
        <Grilla p={p} />
        <path d={curva(p, (x) => x)} stroke={C.eje} strokeWidth={2} strokeDasharray="5 5" />
        <path d={curva(p, (x) => base ** x)} fill="none" stroke={C.pizarron} strokeWidth={3.5} strokeLinecap="round" />
        <path d={curva(p, (x) => Math.log(x) / Math.log(base), 0.002, p.xmax, 400)} fill="none" stroke={C.vertice} strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={p.X(0)} cy={p.Y(1)} r={6} fill={C.pizarron} />
        <circle cx={p.X(1)} cy={p.Y(0)} r={6} fill={C.verticeOsc} />
        <line x1={p.X(0)} y1={p.Y(1)} x2={p.X(1)} y2={p.Y(0)} stroke={C.suave} strokeDasharray="2 4" />
        <Etiqueta x={p.X(4.2) - 8} y={p.Y(4.2)} color={C.suave} tam={12} ancla="end">y = x</Etiqueta>
        <Etiqueta x={16} y={22} ancla="start" color={C.pizarron}>exponencial</Etiqueta>
        <Etiqueta x={16} y={42} ancla="start" color={C.verticeOsc}>logaritmo</Etiqueta>
      </svg>
    </Figura>
  )
}

// M6 — Circunferencia trigonométrica que dibuja la función seno
export function CirculoTrig() {
  const [grados, setGrados] = useState(150)
  const [andando, setAndando] = useState(false)
  const W = 640
  const H = 300
  const cx = 140
  const cy = 150
  const R = 105
  const gx0 = 290
  const gx1 = 596
  const [reloj, setReloj] = useReloj(andando)
  // Mientras anda, el ángulo avanza 90° por segundo.
  const ang = andando ? (grados + reloj * 90) % 360 : grados
  const rad = (ang * Math.PI) / 180
  const px = cx + R * Math.cos(rad)
  const py = cy - R * Math.sin(rad)
  const gX = (g: number) => gx0 + (g / 360) * (gx1 - gx0)
  const arrastre = useArrastre((x, y) => {
    let g = (Math.atan2(cy - y, x - cx) * 180) / Math.PI
    if (g < 0) g += 360
    setAndando(false)
    setGrados(Math.round(g))
  })
  const seno = (desde: number, hasta: number) => {
    let d = ''
    for (let g = desde; g <= hasta; g += 2) d += `${g === desde ? 'M' : 'L'}${gX(g)},${cy - R * Math.sin((g * Math.PI) / 180)}`
    return d
  }
  const tg = Math.abs(Math.cos(rad)) < 1e-6 ? NaN : Math.tan(rad)
  const pausar = (v: boolean) => {
    if (v) setReloj(0)
    else setGrados(Math.round(ang))
    setAndando(v)
  }
  return (
    <Figura
      titulo="El seno es la altura del punto que gira"
      consigna="Arrastrá el punto amarillo o tocá Reproducir: mientras gira, su altura va dibujando la curva del seno."
      controles={<>
        <Deslizador etiqueta="Ángulo" valor={Math.round(ang)} min={0} max={360} onChange={(v) => { setAndando(false); setGrados(v) }} unidad="°" />
        <Reproductor andando={andando} onAndar={pausar} />
      </>}
      resultado={<>
        <span className="formula">sen {Math.round(ang)}° = {num(Math.sin(rad))}</span>
        <span className="formula">cos {Math.round(ang)}° = {num(Math.cos(rad))}</span>
        <span className="formula">tg {Math.round(ang)}° = {Number.isFinite(tg) && Math.abs(tg) < 1e6 ? num(tg) : 'no existe'}</span>
      </>}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Ángulo de ${Math.round(ang)} grados en la circunferencia trigonométrica`}>
        <rect width={W} height={H} fill={C.papel} />
        <line x1={20} x2={260} y1={cy} y2={cy} stroke={C.eje} strokeWidth={1.5} />
        <line x1={cx} x2={cx} y1={30} y2={270} stroke={C.eje} strokeWidth={1.5} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.pizarron} strokeWidth={2.5} />
        <path d={`M${cx + 28},${cy} A28,28 0 ${ang > 180 ? 1 : 0} 0 ${cx + 28 * Math.cos(rad)},${cy - 28 * Math.sin(rad)}`} fill="none" stroke={C.verticeOsc} strokeWidth={2.5} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={C.pizarron} strokeWidth={3} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={px} y2={cy} stroke={C.azul} strokeWidth={5} strokeLinecap="round" />
        <line x1={px} y1={cy} x2={px} y2={py} stroke={C.mal} strokeWidth={5} strokeLinecap="round" />
        <Etiqueta x={(cx + px) / 2} y={cy + (Math.sin(rad) >= 0 ? 18 : -8)} color={C.azul} tam={12}>cos</Etiqueta>
        <Etiqueta x={px + (Math.cos(rad) >= 0 ? 8 : -8)} y={(cy + py) / 2 + 4} ancla={Math.cos(rad) >= 0 ? 'start' : 'end'} color={C.mal} tam={12}>sen</Etiqueta>
        <g stroke={C.eje} strokeWidth={1.5}>
          <line x1={gx0} x2={gx1} y1={cy} y2={cy} />
          <line x1={gx0} x2={gx0} y1={cy - R - 10} y2={cy + R + 10} />
        </g>
        {[90, 180, 270, 360].map((g) => (
          <g key={g}>
            <line x1={gX(g)} x2={gX(g)} y1={cy - 5} y2={cy + 5} stroke={C.eje} />
            <text x={gX(g)} y={cy + 20} fontSize={11} fill={C.suave} textAnchor="middle" fontFamily="var(--display)">{g}°</text>
          </g>
        ))}
        <path d={seno(0, 360)} fill="none" stroke={C.grilla} strokeWidth={3} />
        <path d={seno(0, Math.max(0, Math.floor(ang / 2) * 2))} fill="none" stroke={C.mal} strokeWidth={3.5} strokeLinecap="round" />
        <line x1={px} y1={py} x2={gX(ang)} y2={py} stroke={C.mal} strokeWidth={1.5} strokeDasharray="4 4" />
        <circle cx={gX(ang)} cy={py} r={6} fill={C.mal} />
        <Manija x={px} y={py} arrastre={arrastre} />
      </svg>
    </Figura>
  )
}

// M7 — Teorema de Pitágoras con cuadrados sobre los lados
export function Pitagoras() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(4)
  const c = Math.hypot(a, b)
  // Coordenadas matemáticas: ángulo recto en el origen, a horizontal, b vertical.
  const sqA = [[0, 0], [a, 0], [a, -a], [0, -a]]
  const sqB = [[0, 0], [0, b], [-b, b], [-b, 0]]
  const sqC = [[a, 0], [0, b], [b, a + b], [a + b, a]]
  const xs = [...sqA, ...sqB, ...sqC].map((q) => q[0])
  const ys = [...sqA, ...sqB, ...sqC].map((q) => q[1])
  const W = 600
  const H = 330
  const minx = Math.min(...xs)
  const maxx = Math.max(...xs)
  const miny = Math.min(...ys)
  const maxy = Math.max(...ys)
  const k = Math.min((W * 0.62 - 20) / (maxx - minx), (H - 30) / (maxy - miny))
  const ox = 15 + (0 - minx) * k
  const oy = 15 + (maxy - 0) * k
  const P = (q: number[]) => `${ox + q[0] * k},${oy - q[1] * k}`
  const centro = (sq: number[][]) => [ox + (sq.reduce((t, q) => t + q[0], 0) / 4) * k, oy - (sq.reduce((t, q) => t + q[1], 0) / 4) * k]
  const [ca, cb, cc] = [centro(sqA), centro(sqB), centro(sqC)]
  return (
    <Figura
      titulo="Los dos cuadrados chicos llenan el grande"
      consigna="Cambiá los catetos. El área del cuadrado sobre la hipotenusa siempre es la suma de las otras dos."
      controles={<>
        <Deslizador etiqueta="Cateto a" valor={a} min={1} max={6} paso={0.5} onChange={setA} />
        <Deslizador etiqueta="Cateto b" valor={b} min={1} max={6} paso={0.5} onChange={setB} />
      </>}
      resultado={<span className="formula">{num(a)}² + {num(b)}² = {num(a * a)} + {num(b * b)} = {num(c * c)}, entonces c = {num(c)}</span>}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Triángulo rectángulo de catetos ${num(a)} y ${num(b)}`}>
        <rect width={W} height={H} fill={C.papel} />
        <polygon points={sqA.map(P).join(' ')} fill={C.azulClaro} stroke={C.azul} strokeWidth={2} />
        <polygon points={sqB.map(P).join(' ')} fill={C.amarilloClaro} stroke={C.verticeOsc} strokeWidth={2} />
        <polygon points={sqC.map(P).join(' ')} fill={C.verdeClaro} stroke={C.pizarron} strokeWidth={2} />
        <polygon points={[[0, 0], [a, 0], [0, b]].map(P).join(' ')} fill="#fff" stroke={C.tinta} strokeWidth={3} strokeLinejoin="round" />
        <polyline points={[[0, 0.35 * Math.min(a, b) / 2], [0.35 * Math.min(a, b) / 2, 0.35 * Math.min(a, b) / 2], [0.35 * Math.min(a, b) / 2, 0]].map(P).join(' ')} fill="none" stroke={C.tinta} strokeWidth={1.5} />
        <Etiqueta x={ca[0]} y={ca[1] + 5} color={C.azul}>a² = {num(a * a)}</Etiqueta>
        <Etiqueta x={cb[0]} y={cb[1] + 5} color={C.verticeOsc}>b² = {num(b * b)}</Etiqueta>
        <Etiqueta x={cc[0]} y={cc[1] + 5} color={C.pizarron} tam={15}>c² = {num(c * c)}</Etiqueta>
        <g fontFamily="var(--display)">
          <rect x={W * 0.66} y={110} width={W * 0.31} height={110} rx={12} fill={C.verdeClaro} />
          <text x={W * 0.66 + 16} y={145} fontSize={15} fontWeight={800} fill={C.pizarron}>a² + b² = c²</text>
          <text x={W * 0.66 + 16} y={172} fontSize={13} fill={C.suave}>Solo vale si el</text>
          <text x={W * 0.66 + 16} y={190} fontSize={13} fill={C.suave}>triángulo tiene un</text>
          <text x={W * 0.66 + 16} y={208} fontSize={13} fill={C.suave}>ángulo recto.</text>
        </g>
      </svg>
    </Figura>
  )
}

// M8 — Suma de vectores con la regla del paralelogramo
export function SumaVectores({ fisica = false }: { fisica?: boolean }) {
  const [u, setU] = useState({ x: 3, y: 1 })
  const [v, setV] = useState({ x: 1, y: 3 })
  const p = plano(600, 330, -6, 7, -1.5, 5.65)
  const s = { x: u.x + v.x, y: u.y + v.y }
  const useVector = (set: (q: { x: number; y: number }) => void) =>
    useArrastre((px, py) => set({ x: clamp(redondear(p.invX(px), 0.5), -5.5, 6.5), y: clamp(redondear(p.invY(py), 0.5), -1, 5.5) }))
  const du = useVector(setU)
  const dv = useVector(setV)
  const n1 = fisica ? 'F₁' : 'u'
  const n2 = fisica ? 'F₂' : 'v'
  const nr = fisica ? 'R' : 'u + v'
  return (
    <Figura
      titulo={fisica ? 'La fuerza resultante' : 'Sumar vectores es poner uno a continuación del otro'}
      consigna={`Arrastrá las puntas amarillas. ${nr} es la diagonal del paralelogramo que forman ${n1} y ${n2}.`}
      resultado={<>
        <span className="formula">{n1} = ({num(u.x)}; {num(u.y)})</span>
        <span className="formula">{n2} = ({num(v.x)}; {num(v.y)})</span>
        <span className="formula">{nr} = ({num(s.x)}; {num(s.y)}), módulo {num(Math.hypot(s.x, s.y))}</span>
      </>}
    >
      <svg viewBox="0 0 600 330" role="img" aria-label={`Suma de vectores con resultado (${num(s.x)}; ${num(s.y)})`}>
        <Grilla p={p} />
        <line x1={p.X(u.x)} y1={p.Y(u.y)} x2={p.X(s.x)} y2={p.Y(s.y)} stroke={C.azul} strokeWidth={2} strokeDasharray="6 5" />
        <line x1={p.X(v.x)} y1={p.Y(v.y)} x2={p.X(s.x)} y2={p.Y(s.y)} stroke={C.pizarron} strokeWidth={2} strokeDasharray="6 5" />
        <Flecha x1={p.X(0)} y1={p.Y(0)} x2={p.X(s.x)} y2={p.Y(s.y)} color={C.mal} ancho={4.5} punta={14} />
        <Flecha x1={p.X(0)} y1={p.Y(0)} x2={p.X(u.x)} y2={p.Y(u.y)} color={C.pizarron} ancho={3.5} />
        <Flecha x1={p.X(0)} y1={p.Y(0)} x2={p.X(v.x)} y2={p.Y(v.y)} color={C.azul} ancho={3.5} />
        <Etiqueta x={p.X(u.x) + 14} y={p.Y(u.y) + 18} color={C.pizarron}>{n1}</Etiqueta>
        <Etiqueta x={p.X(v.x) - 14} y={p.Y(v.y) - 10} color={C.azul}>{n2}</Etiqueta>
        <Etiqueta x={p.X(s.x) + 12} y={p.Y(s.y) - 10} ancla="start" color={C.mal}>{nr}</Etiqueta>
        <Manija x={p.X(u.x)} y={p.Y(u.y)} arrastre={du} />
        <Manija x={p.X(v.x)} y={p.Y(v.y)} arrastre={dv} />
      </svg>
    </Figura>
  )
}

// M4 (segundo) — Transformaciones: y = a · f(x − h) + k
const BASES: Record<string, { nombre: string; f: (x: number) => number }> = {
  cuad: { nombre: 'x²', f: (x) => x * x },
  abs: { nombre: '|x|', f: (x) => Math.abs(x) },
  raiz: { nombre: '√x', f: (x) => (x >= 0 ? Math.sqrt(x) : NaN) },
  cub: { nombre: 'x³', f: (x) => x ** 3 },
}

export function Transformaciones() {
  const [base, setBase] = useState<'cuad' | 'abs' | 'raiz' | 'cub'>('cuad')
  const [a, setA] = useState(1)
  const [h, setH] = useState(2)
  const [k, setK] = useState(-1)
  const p = plano(600, 400, -6, 6, -4, 4)
  const f = BASES[base].f
  const n = BASES[base].nombre
  const dentro = h === 0 ? 'x' : `(x ${h > 0 ? '−' : '+'} ${num(Math.abs(h))})`
  const formula = `${a === 1 ? '' : a === -1 ? '−' : num(a) + ' · '}${n.replace('x', dentro)}${k === 0 ? '' : ` ${k > 0 ? '+' : '−'} ${num(Math.abs(k))}`}`
  const movs = [
    h !== 0 && `se corre ${num(Math.abs(h))} hacia la ${h > 0 ? 'derecha' : 'izquierda'}`,
    k !== 0 && `${k > 0 ? 'sube' : 'baja'} ${num(Math.abs(k))}`,
    a < 0 && 'se da vuelta (refleja sobre el eje x)',
    Math.abs(a) > 1 && 'se estira hacia arriba (más angosta)',
    Math.abs(a) < 1 && a !== 0 && 'se aplasta (más ancha)',
  ].filter(Boolean) as string[]
  return (
    <Figura
      titulo="Mover un gráfico sin hacer una sola cuenta"
      consigna="Elegí una función y movela. Fijate el signo: (x − 2) corre el gráfico a la derecha, no a la izquierda."
      controles={<>
        <Opciones etiqueta="Función" valor={base} opciones={[['cuad', 'x²'], ['abs', '|x|'], ['raiz', '√x'], ['cub', 'x³']]} onChange={setBase} />
        <Deslizador etiqueta="a (estira o da vuelta)" valor={a} min={-3} max={3} paso={0.5} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} />
        <Deslizador etiqueta="h (corre a los costados)" valor={h} min={-4} max={4} paso={0.5} onChange={setH} />
        <Deslizador etiqueta="k (sube o baja)" valor={k} min={-3} max={3} paso={0.5} onChange={setK} />
      </>}
      resultado={<>
        <span className="formula">y = {formula}</span>
        <span>{movs.length ? `Respecto de y = ${n}: ${movs.join(', ')}.` : `Es la misma y = ${n}.`}</span>
      </>}
    >
      <svg viewBox="0 0 600 400" role="img" aria-label={`Gráfico de y igual a ${formula}`}>
        <Grilla p={p} />
        <path d={curva(p, f, p.xmin, p.xmax, 400)} fill="none" stroke={C.eje} strokeWidth={3} strokeDasharray="7 6" />
        <path d={curva(p, (x) => a * f(x - h) + k, p.xmin, p.xmax, 400)} fill="none" stroke={C.pizarron} strokeWidth={3.5} strokeLinecap="round" />
        {(h !== 0 || k !== 0) && <Flecha x1={p.X(0)} y1={p.Y(0)} x2={p.X(h)} y2={p.Y(k)} color={C.verticeOsc} ancho={2.5} punta={9} />}
        <circle cx={p.X(h)} cy={p.Y(k)} r={7} fill={C.vertice} stroke={C.oscuro} strokeWidth={2} />
        <Etiqueta x={14} y={22} ancla="start" color={C.suave} tam={12}>original: y = {n}</Etiqueta>
        <Etiqueta x={14} y={42} ancla="start" color={C.pizarron} tam={14}>y = {formula}</Etiqueta>
      </svg>
    </Figura>
  )
}
