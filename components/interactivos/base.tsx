'use client'
import { useEffect, useId, useRef, useState, type ReactNode, type PointerEvent } from 'react'

// Colores de la marca para dibujar: tiza verde sobre papel cuadriculado, con el amarillo para lo que se mueve.
export const C = {
  pizarron: '#2F5D3A',
  oscuro: '#1E3D27',
  tinta: '#24302A',
  suave: '#56635B',
  vertice: '#F2B544',
  verticeOsc: '#B97F0E',
  papel: '#FFFDF8',
  grilla: '#E3EBE3',
  eje: '#9AAA9D',
  mal: '#B3412E',
  azul: '#3C6E91',
  azulClaro: '#DCE8F0',
  verdeClaro: '#EAF2EA',
  amarilloClaro: '#FCEFD2',
  rojoClaro: '#F8E4DF',
}

export const num = (v: number, d = 2) =>
  Number.isFinite(v) ? (Object.is(Math.round(v * 10 ** d) / 10 ** d, -0) ? 0 : v).toLocaleString('es-AR', { maximumFractionDigits: d }) : '—'

export function Figura({ titulo, consigna, children, controles, resultado }: {
  titulo: string
  consigna: string
  children: ReactNode
  controles?: ReactNode
  resultado?: ReactNode
}) {
  return (
    <figure className="inter">
      <figcaption>
        <strong>{titulo}</strong>
        <span>{consigna}</span>
      </figcaption>
      <div className="inter-lienzo">{children}</div>
      {controles && <div className="inter-controles">{controles}</div>}
      {resultado && <div className="inter-resultado" aria-live="polite">{resultado}</div>}
    </figure>
  )
}

export function Deslizador({ etiqueta, valor, min, max, paso = 1, onChange, unidad = '', d = 2 }: {
  etiqueta: ReactNode
  valor: number
  min: number
  max: number
  paso?: number
  onChange: (v: number) => void
  unidad?: string
  d?: number
}) {
  const id = useId()
  return (
    <div className="inter-desl">
      <label htmlFor={id}>{etiqueta} <b>{num(valor, d)}{unidad && ` ${unidad}`}</b></label>
      <input id={id} type="range" min={min} max={max} step={paso} value={valor} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

export function Opciones<T extends string>({ etiqueta, valor, opciones, onChange }: {
  etiqueta: string
  valor: T
  opciones: [T, string][]
  onChange: (v: T) => void
}) {
  return (
    <div className="inter-opciones" role="group" aria-label={etiqueta}>
      {opciones.map(([v, texto]) => (
        <button key={v} type="button" aria-pressed={valor === v} className={valor === v ? 'activo' : ''} onClick={() => onChange(v)}>{texto}</button>
      ))}
    </div>
  )
}

// Botones de reproducir / pausar / reiniciar para las animaciones.
export function Reproductor({ andando, onAndar, onReiniciar, textoPlay = 'Reproducir' }: {
  andando: boolean
  onAndar: (v: boolean) => void
  onReiniciar?: () => void
  textoPlay?: string
}) {
  return (
    <div className="inter-repro">
      <button type="button" onClick={() => onAndar(!andando)}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          {andando ? <path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor" /> : <path d="M4 2.5v11l9-5.5z" fill="currentColor" />}
        </svg>
        {andando ? 'Pausar' : textoPlay}
      </button>
      {onReiniciar && <button type="button" className="sec" onClick={onReiniciar}>Volver a empezar</button>}
    </div>
  )
}

// Tiempo en segundos que avanza mientras `andando` es true.
export function useReloj(andando: boolean, velocidad = 1) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!andando) return
    let id = 0
    let antes = performance.now()
    const paso = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - antes) / 1000)
      antes = ahora
      setT((x) => x + dt * velocidad)
      id = requestAnimationFrame(paso)
    }
    id = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(id)
  }, [andando, velocidad])
  return [t, setT] as const
}

// Pasa de coordenadas matemáticas a píxeles del lienzo.
export function plano(W: number, H: number, xmin: number, xmax: number, ymin: number, ymax: number, m = 0) {
  const X = (x: number) => m + ((x - xmin) / (xmax - xmin)) * (W - 2 * m)
  const Y = (y: number) => H - m - ((y - ymin) / (ymax - ymin)) * (H - 2 * m)
  const invX = (px: number) => xmin + ((px - m) / (W - 2 * m)) * (xmax - xmin)
  const invY = (py: number) => ymin + ((H - m - py) / (H - 2 * m)) * (ymax - ymin)
  return { X, Y, invX, invY, xmin, xmax, ymin, ymax, W, H }
}
export type Plano = ReturnType<typeof plano>

export function Grilla({ p, paso = 1, ejes = true, numeros = true, cada = 1 }: { p: Plano; paso?: number; ejes?: boolean; numeros?: boolean; cada?: number }) {
  const xs: number[] = []
  const ys: number[] = []
  for (let x = Math.ceil(p.xmin / paso) * paso; x <= p.xmax + 1e-9; x += paso) xs.push(+x.toFixed(6))
  for (let y = Math.ceil(p.ymin / paso) * paso; y <= p.ymax + 1e-9; y += paso) ys.push(+y.toFixed(6))
  const x0 = p.X(Math.min(Math.max(0, p.xmin), p.xmax))
  const y0 = p.Y(Math.min(Math.max(0, p.ymin), p.ymax))
  return (
    <g>
      <rect width={p.W} height={p.H} fill={C.papel} />
      {xs.map((x) => <line key={'x' + x} x1={p.X(x)} x2={p.X(x)} y1={0} y2={p.H} stroke={C.grilla} />)}
      {ys.map((y) => <line key={'y' + y} y1={p.Y(y)} y2={p.Y(y)} x1={0} x2={p.W} stroke={C.grilla} />)}
      {ejes && (
        <g stroke={C.eje} strokeWidth={1.5}>
          <line x1={0} x2={p.W} y1={y0} y2={y0} />
          <line y1={0} y2={p.H} x1={x0} x2={x0} />
        </g>
      )}
      {ejes && numeros && (
        <g fontSize={11} fill={C.suave} fontFamily="var(--display)">
          {xs.filter((x) => x !== 0 && Math.round(x / paso) % cada === 0).map((x) => <text key={'tx' + x} x={p.X(x)} y={y0 + 14} textAnchor="middle">{num(x)}</text>)}
          {ys.filter((y) => y !== 0 && Math.round(y / paso) % cada === 0).map((y) => <text key={'ty' + y} x={x0 - 5} y={p.Y(y) + 4} textAnchor="end">{num(y)}</text>)}
        </g>
      )}
    </g>
  )
}

// Polilínea de una función, cortada donde se va del lienzo.
export function curva(p: Plano, f: (x: number) => number, desde = p.xmin, hasta = p.xmax, n = 240) {
  let d = ''
  let dentro = false
  const margen = (p.ymax - p.ymin) * 2
  for (let i = 0; i <= n; i++) {
    const x = desde + ((hasta - desde) * i) / n
    const y = f(x)
    if (!Number.isFinite(y) || y > p.ymax + margen || y < p.ymin - margen) { dentro = false; continue }
    d += `${dentro ? 'L' : 'M'}${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`
    dentro = true
  }
  return d
}

export function Flecha({ x1, y1, x2, y2, color, ancho = 3, punta = 10 }: { x1: number; y1: number; x2: number; y2: number; color: string; ancho?: number; punta?: number }) {
  const L = Math.hypot(x2 - x1, y2 - y1)
  if (L < 1) return null
  const ux = (x2 - x1) / L
  const uy = (y2 - y1) / L
  const k = Math.min(punta, L * 0.6)
  const bx = x2 - ux * k
  const by = y2 - uy * k
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={ancho} strokeLinecap="round" />
      <path d={`M${x2},${y2} L${bx - uy * k * 0.55},${by + ux * k * 0.55} L${bx + uy * k * 0.55},${by - ux * k * 0.55} Z`} fill={color} />
    </g>
  )
}

export function Etiqueta({ x, y, children, color = C.tinta, ancla = 'middle', tam = 13 }: { x: number; y: number; children: ReactNode; color?: string; ancla?: 'start' | 'middle' | 'end'; tam?: number }) {
  return (
    <text x={x} y={y} fill={color} fontSize={tam} fontWeight={700} fontFamily="var(--display)" textAnchor={ancla} paintOrder="stroke" stroke={C.papel} strokeWidth={4} strokeLinejoin="round">{children}</text>
  )
}

// Manija arrastrable: devuelve props para un elemento del SVG; onMover recibe la posición en píxeles del lienzo.
export function useArrastre(onMover: (x: number, y: number) => void) {
  const activo = useRef(false)
  const mover = (e: PointerEvent<SVGElement>) => {
    if (!activo.current) return
    const svg = e.currentTarget.ownerSVGElement
    const m = svg?.getScreenCTM()
    if (!svg || !m) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    onMover(pt.x, pt.y)
  }
  return {
    onPointerDown: (e: PointerEvent<SVGElement>) => { activo.current = true; e.currentTarget.setPointerCapture(e.pointerId) },
    onPointerMove: mover,
    onPointerUp: () => { activo.current = false },
    onPointerCancel: () => { activo.current = false },
    style: { cursor: 'grab', touchAction: 'none' as const },
  }
}

export function Manija({ x, y, arrastre, color = C.vertice }: { x: number; y: number; arrastre: ReturnType<typeof useArrastre>; color?: string }) {
  return (
    <g {...arrastre}>
      <circle cx={x} cy={y} r={18} fill="transparent" />
      <circle cx={x} cy={y} r={9} fill={color} stroke={C.oscuro} strokeWidth={2} />
    </g>
  )
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const redondear = (v: number, paso: number) => Math.round(v / paso) * paso
