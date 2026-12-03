'use client'
import { useEffect, useState } from 'react'
import { C, num, Figura, Deslizador, Opciones, Reproductor, useReloj, plano, Grilla, Flecha, Etiqueta } from './base'

const g = 9.8
const rad = (gr: number) => (gr * Math.PI) / 180

// F1 — Descomposición de una fuerza en componentes
export function Componentes() {
  const [F, setF] = useState(8)
  const [ang, setAng] = useState(35)
  const p = plano(600, 320, -11, 11, -1.5, 10.23)
  const fx = F * Math.cos(rad(ang))
  const fy = F * Math.sin(rad(ang))
  return (
    <Figura
      titulo="Toda fuerza inclinada son dos fuerzas derechas"
      consigna="Cambiá el módulo y el ángulo. La sombra de la fuerza sobre cada eje es su componente."
      controles={<>
        <Deslizador etiqueta="Módulo F" valor={F} min={1} max={10} paso={0.5} onChange={setF} unidad="N" />
        <Deslizador etiqueta="Ángulo α" valor={ang} min={0} max={180} paso={5} onChange={setAng} unidad="°" />
      </>}
      resultado={<>
        <span className="formula">Fx = F · cos α = {num(fx)} N</span>
        <span className="formula">Fy = F · sen α = {num(fy)} N</span>
      </>}
    >
      <svg viewBox="0 0 600 320" role="img" aria-label={`Fuerza de ${num(F)} newton a ${ang} grados y sus componentes`}>
        <Grilla p={p} cada={2} />
        <line x1={p.X(fx)} y1={p.Y(0)} x2={p.X(fx)} y2={p.Y(fy)} stroke={C.suave} strokeDasharray="5 5" strokeWidth={1.5} />
        <line x1={p.X(0)} y1={p.Y(fy)} x2={p.X(fx)} y2={p.Y(fy)} stroke={C.suave} strokeDasharray="5 5" strokeWidth={1.5} />
        <Flecha x1={p.X(0)} y1={p.Y(0)} x2={p.X(fx)} y2={p.Y(0)} color={C.azul} ancho={5} />
        <Flecha x1={p.X(0)} y1={p.Y(0)} x2={p.X(0)} y2={p.Y(fy)} color={C.verticeOsc} ancho={5} />
        <Flecha x1={p.X(0)} y1={p.Y(0)} x2={p.X(fx)} y2={p.Y(fy)} color={C.pizarron} ancho={4} punta={14} />
        <path d={`M${p.X(1.6)},${p.Y(0)} A${p.X(1.6) - p.X(0)},${p.X(1.6) - p.X(0)} 0 0 0 ${p.X(1.6 * Math.cos(rad(ang)))},${p.Y(1.6 * Math.sin(rad(ang)))}`} fill="none" stroke={C.mal} strokeWidth={2} />
        <Etiqueta x={p.X(fx / 2)} y={p.Y(0) + 34} color={C.azul}>Fx</Etiqueta>
        <Etiqueta x={p.X(0) + (fx >= 0 ? -16 : 16)} y={p.Y(fy / 2)} color={C.verticeOsc}>Fy</Etiqueta>
        <Etiqueta x={p.X(fx) + (fx >= 0 ? 12 : -12)} y={p.Y(fy) - 8} ancla={fx >= 0 ? 'start' : 'end'} color={C.pizarron}>F = {num(F)} N</Etiqueta>
      </svg>
    </Figura>
  )
}

// F2 — MRUV: el auto deja una marca por segundo y se dibujan x(t) y v(t)
export function Mruv() {
  const [v0, setV0] = useState(5)
  const [a, setA] = useState(2)
  const [andando, setAndando] = useState(false)
  const [t, setT] = useReloj(andando)
  const T = 8
  const pos = (s: number) => v0 * s + (a * s * s) / 2
  const fin = Math.min(t, T)
  const x = pos(fin)
  const v = v0 + a * fin
  const fuera = x > 200 || x < -40
  const termino = fin >= T || fuera
  useEffect(() => { if (andando && termino) setAndando(false) }, [andando, termino])
  const road = (m: number) => 40 + ((m + 40) / 240) * 520
  const marcas = Array.from({ length: Math.floor(fin) + 1 }, (_, i) => i).filter((s) => pos(s) <= 200 && pos(s) >= -40)
  const gx = (s: number) => 60 + (s / T) * 220
  const traza = (f: (s: number) => number, Y: (y: number) => number) => {
    let d = ''
    for (let s = 0; s <= fin + 1e-9; s += 0.1) d += `${s === 0 ? 'M' : 'L'}${gx(s)},${Y(f(s))}`
    return d
  }
  const Yx = (m: number) => 300 - ((Math.max(-40, Math.min(200, m)) + 40) / 240) * 90
  const Yv = (m: number) => 255 - (Math.max(-30, Math.min(50, m)) / 80) * 90 - 0
  const reiniciar = () => { setAndando(false); setT(0) }
  return (
    <Figura
      titulo="Movimiento con aceleración, en cámara lenta"
      consigna="Elegí la velocidad inicial y la aceleración y tocá Arrancar. Los puntos marcan dónde estaba el auto en cada segundo: si se separan cada vez más, está acelerando."
      controles={<>
        <Deslizador etiqueta="Velocidad inicial v₀" valor={v0} min={-5} max={20} onChange={(n) => { setV0(n); reiniciar() }} unidad="m/s" />
        <Deslizador etiqueta="Aceleración a" valor={a} min={-4} max={4} paso={0.5} onChange={(n) => { setA(n); reiniciar() }} unidad="m/s²" />
        <Reproductor andando={andando} onAndar={(n) => { if (n && (fin >= T || fuera)) setT(0); setAndando(n) }} onReiniciar={reiniciar} textoPlay="Arrancar" />
      </>}
      resultado={<>
        <span className="formula">t = {num(fin, 1)} s</span>
        <span className="formula">x = v₀t + ½at² = {num(x, 1)} m</span>
        <span className="formula">v = v₀ + at = {num(v, 1)} m/s</span>
        {fuera && <span>Se fue de la pista.</span>}
      </>}
    >
      <svg viewBox="0 0 600 320" role="img" aria-label={`Auto en movimiento: posición ${num(x, 1)} metros, velocidad ${num(v, 1)} metros por segundo`}>
        <rect width={600} height={320} fill={C.papel} />
        <rect x={30} y={70} width={540} height={34} rx={6} fill="#E7E3D8" />
        <line x1={34} x2={566} y1={87} y2={87} stroke="#fff" strokeWidth={2} strokeDasharray="14 12" />
        {[-40, 0, 40, 80, 120, 160, 200].map((m) => (
          <g key={m}>
            <line x1={road(m)} x2={road(m)} y1={104} y2={112} stroke={C.eje} />
            <text x={road(m)} y={125} fontSize={11} fill={C.suave} textAnchor="middle" fontFamily="var(--display)">{m} m</text>
          </g>
        ))}
        {marcas.map((s) => <circle key={s} cx={road(pos(s))} cy={87} r={5} fill={C.mal} opacity={0.8} />)}
        {!fuera && (
          <g transform={`translate(${road(x)},70)`}>
            <path d="M-22,-4 h44 a6,6 0 0 1 6,6 v8 h-56 v-8 a6,6 0 0 1 6,-6 z" fill={C.pizarron} />
            <path d="M-12,-4 l5,-10 h16 l6,10 z" fill={C.pizarron} />
            <rect x={-6} y={-12} width={9} height={7} rx={1.5} fill={C.azulClaro} />
            <circle cx={-14} cy={11} r={5.5} fill={C.tinta} />
            <circle cx={14} cy={11} r={5.5} fill={C.tinta} />
            <circle cx={24} cy={2} r={2.5} fill={C.vertice} />
          </g>
        )}
        <g fontFamily="var(--display)" fontSize={12} fill={C.suave}>
          <text x={60} y={158}>Posición x(t)</text>
          <text x={340} y={158}>Velocidad v(t)</text>
        </g>
        <g stroke={C.eje} strokeWidth={1.5}>
          <line x1={60} x2={280} y1={Yx(0)} y2={Yx(0)} /><line x1={60} x2={60} y1={170} y2={300} />
          <line x1={340} x2={560} y1={Yv(0)} y2={Yv(0)} /><line x1={340} x2={340} y1={170} y2={300} />
        </g>
        <path d={traza(pos, Yx)} fill="none" stroke={C.pizarron} strokeWidth={3} strokeLinecap="round" />
        <path d={traza((s) => v0 + a * s, Yv)} fill="none" stroke={C.azul} strokeWidth={3} strokeLinecap="round" transform="translate(280,0)" />
        <text x={284} y={Yx(0) + 4} fontSize={11} fill={C.suave} fontFamily="var(--display)">t</text>
        <text x={564} y={Yv(0) + 4} fontSize={11} fill={C.suave} fontFamily="var(--display)">t</text>
      </svg>
    </Figura>
  )
}

// F3 — Plano inclinado con rozamiento
export function PlanoInclinado() {
  const [ang, setAng] = useState(30)
  const [mu, setMu] = useState(0.2)
  const [m, setM] = useState(5)
  const [andando, setAndando] = useState(false)
  const [t, setT] = useReloj(andando)
  const th = rad(ang)
  const P = m * g
  const Px = P * Math.sin(th)
  const N = P * Math.cos(th)
  const frMax = mu * N
  const seMueve = Px > frMax + 1e-9
  const Fr = seMueve ? frMax : Px
  const acel = seMueve ? (Px - Fr) / m : 0
  const L = 5 // largo de la rampa en metros
  const sRec = Math.min(L - 1, (acel * t * t) / 2)
  const quieto = sRec >= L - 1 || !seMueve
  useEffect(() => { if (andando && quieto) setAndando(false) }, [andando, quieto])
  const k = Math.min(480 / (L * Math.cos(th)), 235 / (L * Math.sin(th)), 100) // px por metro
  const base = { x: 80, y: 285 }
  const top = { x: base.x + L * k * Math.cos(th), y: base.y - L * k * Math.sin(th) }
  const ux = -Math.cos(th)
  const uy = Math.sin(th) // hacia abajo de la rampa, en pantalla
  const nx = -Math.sin(th)
  const ny = -Math.cos(th) // normal saliendo de la rampa
  const d = 0.8 + sRec
  const cx = top.x + ux * d * k + nx * 22
  const cy = top.y + uy * d * k + ny * 22
  const f = 1.4 // px por newton
  const reiniciar = () => { setAndando(false); setT(0) }
  return (
    <Figura
      titulo="¿Se cae o se queda? Depende del ángulo y del rozamiento"
      consigna="Inclinás la rampa y cambiás el rozamiento. Tocá Soltar para ver si el bloque baja y con qué aceleración."
      controles={<>
        <Deslizador etiqueta="Ángulo" valor={ang} min={5} max={60} onChange={(n) => { setAng(n); reiniciar() }} unidad="°" />
        <Deslizador etiqueta="Coeficiente μ" valor={mu} min={0} max={0.8} paso={0.05} onChange={(n) => { setMu(n); reiniciar() }} />
        <Deslizador etiqueta="Masa" valor={m} min={1} max={10} onChange={(n) => { setM(n); reiniciar() }} unidad="kg" />
        <Reproductor andando={andando} onAndar={(n) => { if (n && sRec >= L - 1) setT(0); setAndando(n) }} onReiniciar={reiniciar} textoPlay="Soltar" />
      </>}
      resultado={<>
        <span className="formula">Px = P · sen α = {num(Px, 1)} N</span>
        <span className="formula">N = P · cos α = {num(N, 1)} N</span>
        <span className="formula">Fr = {num(Fr, 1)} N</span>
        <span>{seMueve ? `Baja con a = ${num(acel)} m/s²` : 'No se mueve: el rozamiento alcanza para frenarlo'}</span>
      </>}
    >
      <svg viewBox="0 0 600 320" role="img" aria-label={`Bloque en plano inclinado a ${ang} grados`}>
        <rect width={600} height={320} fill={C.papel} />
        <polygon points={`${base.x},${base.y} ${top.x},${base.y} ${top.x},${top.y}`} fill={C.verdeClaro} stroke={C.pizarron} strokeWidth={2.5} strokeLinejoin="round" />
        <line x1={20} x2={590} y1={base.y} y2={base.y} stroke={C.eje} strokeWidth={2} />
        <path d={`M${base.x + 44},${base.y} A44,44 0 0 0 ${base.x + 44 * Math.cos(th)},${base.y - 44 * Math.sin(th)}`} fill="none" stroke={C.verticeOsc} strokeWidth={2} />
        <Etiqueta x={base.x + 56} y={base.y - 8} ancla="start" color={C.verticeOsc} tam={12}>{ang}°</Etiqueta>
        <Flecha x1={cx} y1={cy} x2={cx} y2={cy + P * f} color={C.tinta} />
        <Etiqueta x={cx + 8} y={cy + P * f} ancla="start" color={C.tinta} tam={12}>P</Etiqueta>
        <Flecha x1={cx} y1={cy} x2={cx + nx * N * f} y2={cy + ny * N * f} color={C.azul} />
        <Etiqueta x={cx + nx * N * f - 6} y={cy + ny * N * f - 6} ancla="end" color={C.azul} tam={12}>N</Etiqueta>
        {Fr > 0.01 && <Flecha x1={cx - nx * 22 - ux * 24} y1={cy - ny * 22 - uy * 24} x2={cx - nx * 22 - ux * (24 + Fr * f)} y2={cy - ny * 22 - uy * (24 + Fr * f)} color={C.mal} />}
        {Fr > 0.01 && <Etiqueta x={cx - nx * 22 - ux * (24 + Fr * f) + 6} y={cy - ny * 22 - uy * (24 + Fr * f) + 18} ancla="start" color={C.mal} tam={12}>Fr</Etiqueta>}
        <Flecha x1={cx} y1={cy} x2={cx + ux * Px * f} y2={cy + uy * Px * f} color={C.pizarron} ancho={2.5} punta={8} />
        <Etiqueta x={cx + ux * Px * f - 4} y={cy + uy * Px * f + 16} ancla="end" color={C.pizarron} tam={12}>Px</Etiqueta>
        <g transform={`translate(${cx},${cy}) rotate(${-ang})`}>
          <rect x={-24} y={-22} width={48} height={44} rx={6} fill={C.vertice} stroke={C.oscuro} strokeWidth={2} />
          <text y={5} textAnchor="middle" fontSize={12} fontWeight={800} fill={C.oscuro} fontFamily="var(--display)">{m} kg</text>
        </g>
      </svg>
    </Figura>
  )
}

// F4 — Conservación de la energía en una pista de skate
export function EnergiaSkate() {
  const [h, setH] = useState(4)
  const [roce, setRoce] = useState<'sin' | 'con'>('sin')
  const [andando, setAndando] = useState(false)
  const [t, setT] = useReloj(andando)
  const m = 50
  const kp = 0.1 // pista: y = kp · x², x en metros
  const A0 = Math.sqrt(h / kp)
  const w = Math.sqrt(2 * g * kp)
  const gam = roce === 'con' ? 0.12 : 0
  const A = A0 * Math.exp(-gam * t)
  const x = A * Math.cos(w * t)
  const y = kp * x * x
  const Et = m * g * kp * A * A
  const Ep = m * g * y
  const Ec = Math.max(0, Et - Ep)
  const vel = Math.sqrt((2 * Ec) / m)
  const p = plano(420, 320, -8, 8, -0.6, 7.2)
  const pista = Array.from({ length: 91 }, (_, i) => -7.5 + (i * 15) / 90)
  const E0 = m * g * h
  const barra = (valor: number, x0: number, color: string, nombre: string) => {
    const alto = (valor / (m * g * 5)) * 200
    return (
      <g>
        <rect x={x0} y={270 - alto} width={34} height={alto} rx={4} fill={color} />
        <text x={x0 + 17} y={290} fontSize={12} textAnchor="middle" fill={C.suave} fontFamily="var(--display)" fontWeight={700}>{nombre}</text>
      </g>
    )
  }
  // Inclinación de la tabla según la pendiente de la pista.
  const giro = (Math.atan(2 * kp * x) * 180) / Math.PI
  return (
    <Figura
      titulo="La energía cambia de forma, pero no se pierde"
      consigna="Elegí desde qué altura sale la skater y tocá Soltar. Abajo va más rápido (energía cinética), arriba frena (potencial). Con rozamiento, una parte se va en calor."
      controles={<>
        <Deslizador etiqueta="Altura de salida" valor={h} min={1} max={5} paso={0.5} onChange={(n) => { setH(n); setAndando(false); setT(0) }} unidad="m" />
        <Opciones etiqueta="Rozamiento" valor={roce} opciones={[['sin', 'Sin rozamiento'], ['con', 'Con rozamiento']]} onChange={(n) => { setRoce(n); setT(0) }} />
        <Reproductor andando={andando} onAndar={setAndando} onReiniciar={() => { setAndando(false); setT(0) }} textoPlay="Soltar" />
      </>}
      resultado={<>
        <span className="formula">Ep = mgh = {num(Ep, 0)} J</span>
        <span className="formula">Ec = ½mv² = {num(Ec, 0)} J</span>
        <span className="formula">v = {num(vel, 1)} m/s</span>
        {roce === 'con' && <span>Calor: {num(E0 - Et, 0)} J</span>}
      </>}
    >
      <svg viewBox="0 0 600 320" role="img" aria-label={`Skater a ${num(y, 1)} metros de altura, velocidad ${num(vel, 1)} metros por segundo`}>
        <rect width={600} height={320} fill={C.papel} />
        <g>
          <path d={pista.map((q, i) => `${i ? 'L' : 'M'}${p.X(q)},${p.Y(kp * q * q)}`).join('') + `L${p.X(7.5)},${p.Y(-0.6)} L${p.X(-7.5)},${p.Y(-0.6)} Z`} fill={C.verdeClaro} stroke={C.pizarron} strokeWidth={3} />
          <line x1={p.X(-8)} x2={p.X(8)} y1={p.Y(h)} y2={p.Y(h)} stroke={C.verticeOsc} strokeDasharray="6 5" />
          <Etiqueta x={p.X(-8)} y={p.Y(h) - 6} ancla="start" color={C.verticeOsc} tam={11}>salida: {num(h)} m</Etiqueta>
          <g transform={`translate(${p.X(x)},${p.Y(y)}) rotate(${-giro})`}>
            <rect x={-16} y={-6} width={32} height={5} rx={2.5} fill={C.tinta} />
            <circle cx={-10} cy={1} r={3} fill={C.suave} />
            <circle cx={10} cy={1} r={3} fill={C.suave} />
            <path d="M-6,-6 L-2,-22 L4,-22 L7,-6" stroke={C.azul} strokeWidth={4} fill="none" strokeLinecap="round" />
            <rect x={-5} y={-38} width={10} height={17} rx={4} fill={C.mal} />
            <circle cx={0} cy={-45} r={6} fill="#E9B98F" />
          </g>
        </g>
        <g>
          <rect x={430} y={50} width={160} height={250} rx={12} fill="#fff" stroke={C.grilla} />
          <line x1={440} x2={580} y1={270 - (E0 / (m * g * 5)) * 200} y2={270 - (E0 / (m * g * 5)) * 200} stroke={C.suave} strokeDasharray="4 4" />
          <text x={510} y={70} fontSize={12} textAnchor="middle" fill={C.suave} fontFamily="var(--display)">Energía al salir</text>
          {barra(Ep, 448, C.vertice, 'Ep')}
          {barra(Ec, 492, C.azul, 'Ec')}
          {barra(E0 - Et, 536, C.mal, 'calor')}
        </g>
      </svg>
    </Figura>
  )
}

// F5 — Presión hidrostática
export function Presion() {
  const [h, setH] = useState(4)
  const [liq, setLiq] = useState<'agua' | 'aceite' | 'mar'>('agua')
  const rho = { agua: 1000, aceite: 900, mar: 1030 }[liq]
  const P0 = 101300
  const Ph = rho * g * h
  const top = 60
  const k = 22 // px por metro (10 m de profundidad)
  const yb = top + h * k
  const flecha = 10 + (Ph / (1030 * g * 10)) * 30
  const color = { agua: '#9CC7E0', aceite: '#E8C766', mar: '#7FB2C9' }[liq]
  return (
    <Figura
      titulo="Cuanto más hondo, más aprieta el líquido"
      consigna="Bajá el sensor. La presión solo depende de la profundidad y de la densidad del líquido, y empuja igual para todos lados."
      controles={<>
        <Deslizador etiqueta="Profundidad h" valor={h} min={0} max={10} paso={0.5} onChange={setH} unidad="m" />
        <Opciones etiqueta="Líquido" valor={liq} opciones={[['agua', 'Agua'], ['mar', 'Agua de mar'], ['aceite', 'Aceite']]} onChange={setLiq} />
      </>}
      resultado={<>
        <span className="formula">P = P₀ + ρgh = {num(P0, 0)} + {num(Ph, 0)} = {num(P0 + Ph, 0)} Pa</span>
        <span>≈ {num((P0 + Ph) / P0, 2)} atmósferas</span>
      </>}
    >
      <svg viewBox="0 0 600 320" role="img" aria-label={`Sensor a ${num(h)} metros de profundidad`}>
        <defs>
          <linearGradient id="hondo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity={0.55} />
            <stop offset="1" stopColor={color} stopOpacity={1} />
          </linearGradient>
        </defs>
        <rect width={600} height={320} fill={C.papel} />
        <rect x={120} y={top} width={300} height={10 * k} fill="url(#hondo)" />
        <path d={`M120,${top - 20} V${top + 10 * k} H420 V${top - 20}`} fill="none" stroke={C.pizarron} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M120,${top} q20,-6 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t20,0`} fill="none" stroke="#fff" strokeWidth={2} />
        {Array.from({ length: 11 }, (_, i) => i).map((i) => (
          <g key={i}>
            <line x1={428} x2={438} y1={top + i * k} y2={top + i * k} stroke={C.eje} />
            {i % 2 === 0 && <text x={444} y={top + i * k + 4} fontSize={11} fill={C.suave} fontFamily="var(--display)">{i} m</text>}
          </g>
        ))}
        <line x1={270} x2={270} y1={top - 30} y2={yb} stroke={C.tinta} strokeWidth={1.5} />
        {[0, 90, 180, 270].map((a) => {
          const r = rad(a)
          return <Flecha key={a} x1={270 + Math.cos(r) * (24 + flecha)} y1={yb + Math.sin(r) * (24 + flecha)} x2={270 + Math.cos(r) * 15} y2={yb + Math.sin(r) * 15} color={C.mal} ancho={3} punta={8} />
        })}
        <circle cx={270} cy={yb} r={12} fill={C.vertice} stroke={C.oscuro} strokeWidth={2} />
        <Etiqueta x={110} y={yb + 4} ancla="end" color={C.tinta} tam={12}>h = {num(h)} m</Etiqueta>
        <line x1={112} x2={120} y1={yb} y2={yb} stroke={C.tinta} />
        <Etiqueta x={500} y={top + 14} ancla="start" color={C.suave} tam={11}>ρ = {num(rho, 0)} kg/m³</Etiqueta>
      </svg>
    </Figura>
  )
}

// F6 — Mezcla de agua a distinta temperatura
export function Mezcla() {
  const [m1, setM1] = useState(1)
  const [t1, setT1] = useState(80)
  const [m2, setM2] = useState(2)
  const [t2, setT2] = useState(20)
  const tf = (m1 * t1 + m2 * t2) / (m1 + m2)
  const colorT = (T: number) => {
    const tramo = (a: number[], b: number[], u: number) => a.map((v, i) => Math.round(v + (b[i] - v) * u))
    const frio = [74, 144, 208]
    const tibio = [236, 228, 212]
    const caliente = [214, 84, 58]
    const c = T <= 50 ? tramo(frio, tibio, T / 50) : tramo(tibio, caliente, (T - 50) / 50)
    return `rgb(${c.join(',')})`
  }
  const vaso = (x: number, masa: number, T: number, ancho = 110, maxM = 2, rot = '') => {
    const alto = 150
    const nivel = (masa / maxM) * (alto - 16)
    return (
      <g transform={rot}>
        <rect x={x + 3} y={250 - nivel} width={ancho - 6} height={nivel} fill={colorT(T)} opacity={0.85} rx={4} />
        <path d={`M${x},${250 - alto} V${250} q0,6 6,6 H${x + ancho - 6} q6,0 6,-6 V${250 - alto}`} fill="none" stroke={C.pizarron} strokeWidth={3} />
        <Etiqueta x={x + ancho / 2} y={244 - nivel} tam={14} color={C.tinta}>{num(T, 1)} °C</Etiqueta>
        <text x={x + ancho / 2} y={278} fontSize={12} textAnchor="middle" fill={C.suave} fontFamily="var(--display)">{num(masa, 1)} kg</text>
      </g>
    )
  }
  return (
    <Figura
      titulo="Al mezclar, el calor pasa del caliente al frío"
      consigna="Cambiá cuánta agua hay en cada vaso y a qué temperatura. La mezcla termina más cerca de la temperatura del vaso que tiene más agua."
      controles={<>
        <Deslizador etiqueta="Vaso 1: masa" valor={m1} min={0.2} max={2} paso={0.1} onChange={setM1} unidad="kg" d={1} />
        <Deslizador etiqueta="Vaso 1: temperatura" valor={t1} min={0} max={100} paso={5} onChange={setT1} unidad="°C" />
        <Deslizador etiqueta="Vaso 2: masa" valor={m2} min={0.2} max={2} paso={0.1} onChange={setM2} unidad="kg" d={1} />
        <Deslizador etiqueta="Vaso 2: temperatura" valor={t2} min={0} max={100} paso={5} onChange={setT2} unidad="°C" />
      </>}
      resultado={<>
        <span className="formula">Q cedido + Q ganado = 0</span>
        <span className="formula">Tf = (m₁T₁ + m₂T₂) / (m₁ + m₂) = {num(tf, 1)} °C</span>
      </>}
    >
      <svg viewBox="0 0 600 300" role="img" aria-label={`Mezcla final a ${num(tf, 1)} grados`}>
        <rect width={600} height={300} fill={C.papel} />
        {vaso(30, m1, t1)}
        <text x={168} y={190} fontSize={30} textAnchor="middle" fill={C.suave} fontFamily="var(--display)" fontWeight={800}>+</text>
        {vaso(195, m2, t2)}
        <Flecha x1={322} y1={185} x2={372} y2={185} color={C.suave} ancho={3} />
        {vaso(390, m1 + m2, tf, 170, 4)}
        <Etiqueta x={475} y={88} color={C.pizarron} tam={14}>Mezcla</Etiqueta>
      </svg>
    </Figura>
  )
}

// F7 — Circuito en serie y en paralelo con electrones en movimiento
type Pt = [number, number]
const largo = (pts: Pt[]) => pts.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0)
const enRecorrido = (pts: Pt[], d: number): Pt => {
  for (let i = 1; i < pts.length; i++) {
    const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    if (d <= L) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * d) / L, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * d) / L]
    d -= L
  }
  return pts[pts.length - 1]
}

export function Circuito() {
  const [modo, setModo] = useState<'serie' | 'paralelo'>('serie')
  const [V, setV] = useState(12)
  const [R1, setR1] = useState(4)
  const [R2, setR2] = useState(8)
  const [andando, setAndando] = useState(false)
  const [t] = useReloj(andando)
  const serie = modo === 'serie'
  const Req = serie ? R1 + R2 : (R1 * R2) / (R1 + R2)
  const I = V / Req
  const I1 = serie ? I : V / R1
  const I2 = serie ? I : V / R2
  // Recorridos cerrados (sentido convencional: sale del + de la pila, arriba a la izquierda).
  const L = 70
  const Rr = 490
  const T = 50
  const B = 260
  const M = 280
  const lazos: { pts: Pt[]; I: number }[] = serie
    ? [{ pts: [[L, 130], [L, T], [Rr, T], [Rr, B], [L, B], [L, 130]], I }]
    : [
        { pts: [[L, 130], [L, T], [M, T], [M, B], [L, B], [L, 130]], I: I1 },
        { pts: [[L, 130], [L, T], [Rr, T], [Rr, B], [L, B], [L, 130]], I: I2 },
      ]
  const resistencia = (x: number, y: number, vertical: boolean, nombre: string, valor: number) => {
    const zig = 'M-30,0 h8 l4,-9 l8,18 l8,-18 l8,18 l8,-18 l4,9 h8'
    return (
      <g transform={`translate(${x},${y}) ${vertical ? 'rotate(90)' : ''}`}>
        <rect x={-34} y={-14} width={68} height={28} fill={C.papel} />
        <path d={zig} fill="none" stroke={C.verticeOsc} strokeWidth={3} strokeLinejoin="round" />
        <g transform={vertical ? 'rotate(-90)' : ''}>
          <Etiqueta x={vertical ? 26 : 0} y={vertical ? 4 : -18} ancla={vertical ? 'start' : 'middle'} color={C.tinta} tam={12}>{nombre} = {valor} Ω</Etiqueta>
        </g>
      </g>
    )
  }
  return (
    <Figura
      titulo="Serie o paralelo: por dónde pasa la corriente"
      consigna="Tocá Encender para ver las cargas moverse: cuanto más rápido van, más corriente. En paralelo cada rama tiene su propio camino."
      controles={<>
        <Opciones etiqueta="Conexión" valor={modo} opciones={[['serie', 'En serie'], ['paralelo', 'En paralelo']]} onChange={setModo} />
        <Deslizador etiqueta="Pila V" valor={V} min={1} max={24} onChange={setV} unidad="V" />
        <Deslizador etiqueta="R₁" valor={R1} min={1} max={20} onChange={setR1} unidad="Ω" />
        <Deslizador etiqueta="R₂" valor={R2} min={1} max={20} onChange={setR2} unidad="Ω" />
        <Reproductor andando={andando} onAndar={setAndando} textoPlay="Encender" />
      </>}
      resultado={<>
        <span className="formula">Req = {serie ? 'R₁ + R₂' : 'R₁·R₂ / (R₁ + R₂)'} = {num(Req)} Ω</span>
        <span className="formula">I = V / Req = {num(I)} A</span>
        {serie
          ? <span className="formula">V₁ = {num(I * R1)} V, V₂ = {num(I * R2)} V</span>
          : <span className="formula">I₁ = {num(I1)} A, I₂ = {num(I2)} A</span>}
      </>}
    >
      <svg viewBox="0 0 600 300" role="img" aria-label={`Circuito en ${modo} con corriente total ${num(I)} amperes`}>
        <rect width={600} height={300} fill={C.papel} />
        <g fill="none" stroke={C.pizarron} strokeWidth={3.5} strokeLinejoin="round">
          <path d={`M${L},130 V${T} H${Rr} V${B} H${L} V170`} />
          {!serie && <path d={`M${M},${T} V${B}`} />}
        </g>
        <g>
          <rect x={L - 20} y={130} width={40} height={40} fill={C.papel} />
          <line x1={L - 18} x2={L + 18} y1={140} y2={140} stroke={C.tinta} strokeWidth={4} />
          <line x1={L - 10} x2={L + 10} y1={158} y2={158} stroke={C.tinta} strokeWidth={4} />
          <line x1={L} x2={L} y1={130} y2={140} stroke={C.pizarron} strokeWidth={3.5} />
          <line x1={L} x2={L} y1={158} y2={170} stroke={C.pizarron} strokeWidth={3.5} />
          <Etiqueta x={L - 26} y={145} ancla="end" color={C.tinta} tam={12}>+</Etiqueta>
          <Etiqueta x={L - 26} y={164} ancla="end" color={C.tinta} tam={12}>{V} V</Etiqueta>
        </g>
        {serie ? <>{resistencia(280, T, false, 'R₁', R1)}{resistencia(Rr, 155, true, 'R₂', R2)}</> : <>{resistencia(M, 155, true, 'R₁', R1)}{resistencia(Rr, 155, true, 'R₂', R2)}</>}
        {lazos.map((lz, j) => {
          const total = largo(lz.pts)
          const sep = 38
          const n = Math.floor(total / sep)
          const desplazo = (t * Math.min(lz.I * 22, 260)) % sep
          return Array.from({ length: n }, (_, i) => {
            const [x, y] = enRecorrido(lz.pts, (i * sep + desplazo + j * 19) % total)
            return <circle key={`${j}-${i}`} cx={x} cy={y} r={4} fill={C.vertice} stroke={C.oscuro} strokeWidth={1} />
          })
        })}
      </svg>
    </Figura>
  )
}

// F8 — Onda que viaja: longitud de onda, frecuencia y velocidad
export function Onda() {
  const [lambda, setLambda] = useState(3)
  const [f, setF] = useState(1)
  const [A, setA] = useState(1.2)
  const [andando, setAndando] = useState(false)
  const [t] = useReloj(andando)
  const p = plano(600, 260, 0, 12, -2.4, 2.4, 0)
  const y = (x: number) => A * Math.sin(2 * Math.PI * (x / lambda - f * t))
  let d = ''
  for (let i = 0; i <= 300; i++) {
    const x = (12 * i) / 300
    d += `${i ? 'L' : 'M'}${p.X(x).toFixed(1)},${p.Y(y(x)).toFixed(1)}`
  }
  // Una cresta para marcar λ.
  const fase = ((f * t) % 1) * lambda
  const cresta = (lambda / 4 + fase) % lambda
  const xBoya = 6
  return (
    <Figura
      titulo="La onda avanza, pero cada punto solo sube y baja"
      consigna="Tocá Reproducir y mirá la boya roja: no viaja con la onda. Cambiá λ y f y fijate cómo cambia la velocidad v = λ · f."
      controles={<>
        <Deslizador etiqueta="Longitud de onda λ" valor={lambda} min={1} max={6} paso={0.5} onChange={setLambda} unidad="m" />
        <Deslizador etiqueta="Frecuencia f" valor={f} min={0.25} max={2} paso={0.25} onChange={setF} unidad="Hz" />
        <Deslizador etiqueta="Amplitud" valor={A} min={0.4} max={2} paso={0.2} onChange={setA} unidad="m" d={1} />
        <Reproductor andando={andando} onAndar={setAndando} />
      </>}
      resultado={<>
        <span className="formula">v = λ · f = {num(lambda)} · {num(f)} = {num(lambda * f)} m/s</span>
        <span className="formula">T = 1 / f = {num(1 / f)} s</span>
      </>}
    >
      <svg viewBox="0 0 600 260" role="img" aria-label={`Onda de longitud ${num(lambda)} metros y frecuencia ${num(f)} hertz`}>
        <Grilla p={p} numeros={false} ejes={false} />
        <line x1={0} x2={600} y1={p.Y(0)} y2={p.Y(0)} stroke={C.eje} strokeWidth={1.5} strokeDasharray="6 6" />
        <path d={`${d} L600,260 L0,260 Z`} fill={C.azulClaro} opacity={0.7} />
        <path d={d} fill="none" stroke={C.azul} strokeWidth={3.5} strokeLinecap="round" />
        {cresta + lambda <= 12 && (
          <g>
            <line x1={p.X(cresta)} x2={p.X(cresta + lambda)} y1={p.Y(A) - 16} y2={p.Y(A) - 16} stroke={C.verticeOsc} strokeWidth={2} />
            <line x1={p.X(cresta)} x2={p.X(cresta)} y1={p.Y(A) - 22} y2={p.Y(A) - 4} stroke={C.verticeOsc} strokeWidth={2} />
            <line x1={p.X(cresta + lambda)} x2={p.X(cresta + lambda)} y1={p.Y(A) - 22} y2={p.Y(A) - 4} stroke={C.verticeOsc} strokeWidth={2} />
            <Etiqueta x={p.X(cresta + lambda / 2)} y={p.Y(A) - 24} color={C.verticeOsc}>λ = {num(lambda)} m</Etiqueta>
          </g>
        )}
        <line x1={p.X(xBoya)} x2={p.X(xBoya)} y1={p.Y(A) - 2} y2={p.Y(-A) + 2} stroke={C.mal} strokeDasharray="3 4" opacity={0.6} />
        <circle cx={p.X(xBoya)} cy={p.Y(y(xBoya))} r={9} fill={C.mal} stroke="#fff" strokeWidth={2} />
      </svg>
    </Figura>
  )
}

// F8 (segundo) — Lente convergente: marcha de rayos e imagen
export function Lente() {
  const [f, setF] = useState(8)
  const [dob, setDo] = useState(18)
  const ho = 4
  const s = 10 // px por cm
  const L = 300
  const eje = 175
  const di = Math.abs(dob - f) < 1e-9 ? Infinity : 1 / (1 / f - 1 / dob)
  const A = -di / dob
  const hi = A * ho
  const xo = L - dob * s
  const yo = eje - ho * s
  const xi = L + di * s
  const yi = eje - hi * s
  const virtual = Number.isFinite(di) && di < 0
  // Recta por dos puntos evaluada en x.
  const por = (x1: number, y1: number, x2: number, y2: number, x: number) => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1)
  const F1 = L - f * s
  const F2 = L + f * s
  const yF = por(xo, yo, F1, eje, L) // rayo por el foco: dónde toca la lente
  return (
    <Figura
      titulo="Dónde se forma la imagen en una lente"
      consigna="Acercá o alejá el objeto. Con tres rayos alcanza: el que entra paralelo sale por el foco, el del centro no se desvía y el que pasa por el foco sale paralelo."
      controles={<>
        <Deslizador etiqueta="Distancia focal f" valor={f} min={4} max={12} onChange={setF} unidad="cm" />
        <Deslizador etiqueta="Distancia al objeto dₒ" valor={dob} min={2} max={28} onChange={setDo} unidad="cm" />
      </>}
      resultado={Number.isFinite(di) ? <>
        <span className="formula">1/f = 1/dₒ + 1/dᵢ → dᵢ = {num(di, 1)} cm</span>
        <span className="formula">A = −dᵢ/dₒ = {num(A)}</span>
        <span>{virtual ? 'Imagen virtual, derecha y más grande (como una lupa).' : `Imagen real, invertida y ${Math.abs(A) > 1 ? 'más grande' : Math.abs(A) < 1 ? 'más chica' : 'del mismo tamaño'}.`}</span>
      </> : <span>El objeto está justo en el foco: los rayos salen paralelos y no se forma imagen.</span>}
    >
      <svg viewBox="0 0 600 320" role="img" aria-label={`Lente de foco ${f} centímetros con objeto a ${dob} centímetros`}>
        <rect width={600} height={320} fill={C.papel} />
        <line x1={0} x2={600} y1={eje} y2={eje} stroke={C.eje} strokeWidth={1.5} />
        <ellipse cx={L} cy={eje} rx={10} ry={120} fill={C.azulClaro} stroke={C.azul} strokeWidth={2} opacity={0.9} />
        {[F1, F2].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={eje} r={4.5} fill={C.tinta} />
            <text x={x} y={eje + 20} fontSize={12} textAnchor="middle" fill={C.suave} fontFamily="var(--display)" fontWeight={700}>{i ? 'F′' : 'F'}</text>
          </g>
        ))}
        <g strokeWidth={2.2} fill="none" strokeLinecap="round">
          {/* 1: paralelo → por F′ */}
          <path d={`M${xo},${yo} L${L},${yo} L600,${por(L, yo, F2, eje, 600)}`} stroke={C.mal} />
          {virtual && <line x1={L} y1={yo} x2={xi} y2={yi} stroke={C.mal} strokeDasharray="5 5" opacity={0.7} />}
          {/* 2: por el centro */}
          <path d={`M${xo},${yo} L600,${por(xo, yo, L, eje, 600)}`} stroke={C.pizarron} />
          {virtual && <line x1={xo} y1={yo} x2={xi} y2={yi} stroke={C.pizarron} strokeDasharray="5 5" opacity={0.7} />}
          {/* 3: por F → paralelo */}
          {Math.abs(yF - eje) < 160 && <path d={`M${xo},${yo} L${L},${yF} L600,${yF}`} stroke={C.verticeOsc} />}
          {virtual && Math.abs(yF - eje) < 160 && <line x1={L} y1={yF} x2={xi} y2={yF} stroke={C.verticeOsc} strokeDasharray="5 5" opacity={0.7} />}
        </g>
        <Flecha x1={xo} y1={eje} x2={xo} y2={yo} color={C.tinta} ancho={4} punta={11} />
        <Etiqueta x={xo} y={yo - 10} color={C.tinta} tam={12}>objeto</Etiqueta>
        {Number.isFinite(di) && xi > -20 && xi < 620 && Math.abs(hi * s) < 170 && (
          <g opacity={virtual ? 0.75 : 1}>
            <Flecha x1={xi} y1={eje} x2={xi} y2={yi} color={C.azul} ancho={4} punta={11} />
            <Etiqueta x={xi} y={yi + (hi > 0 ? -10 : 20)} color={C.azul} tam={12}>{virtual ? 'imagen virtual' : 'imagen'}</Etiqueta>
          </g>
        )}
        {Number.isFinite(di) && (xi > 620 || Math.abs(hi * s) >= 170) && <Etiqueta x={590} y={30} ancla="end" color={C.azul} tam={12}>la imagen queda fuera del dibujo</Etiqueta>}
      </svg>
    </Figura>
  )
}

// F2 (segundo) — Tiro oblicuo, con modo juego: embocar la pelota en el aro
export function TiroOblicuo({ juego = false }: { juego?: boolean }) {
  const [modo, setModo] = useState<'explorar' | 'jugar'>(juego ? 'jugar' : 'explorar')
  const [v0, setV0] = useState(20)
  const [ang, setAng] = useState(45)
  const [andando, setAndando] = useState(false)
  const [t, setT] = useReloj(andando, 1.6)
  const [blanco, setBlanco] = useState(48)
  const [puntaje, setPuntaje] = useState({ aciertos: 0, tiros: 0, racha: 0, mejor: 0 })
  const [aviso, setAviso] = useState<string | null>(null)
  const th = rad(ang)
  const vx = v0 * Math.cos(th)
  const vy = v0 * Math.sin(th)
  const tv = (2 * vy) / g
  const R = vx * tv
  const hmax = (vy * vy) / (2 * g)
  const tt = Math.min(t, tv)
  const k = 6.5
  const X = (m: number) => 40 + m * k
  const Y = (m: number) => 280 - m * k
  const xNow = vx * tt
  const yNow = vy * tt - (g * tt * tt) / 2
  const jugando = modo === 'jugar'
  const aterrizo = t >= tv
  useEffect(() => {
    if (!andando || !aterrizo) return
    setAndando(false)
    if (!jugando) return
    const dif = R - blanco
    const ok = Math.abs(dif) <= 2
    setPuntaje((q) => {
      const racha = ok ? q.racha + 1 : 0
      return { aciertos: q.aciertos + (ok ? 1 : 0), tiros: q.tiros + 1, racha, mejor: Math.max(q.mejor, racha) }
    })
    setAviso(ok ? '¡Adentro!' : dif > 0 ? `Te pasaste por ${num(dif, 1)} m` : `Te faltaron ${num(-dif, 1)} m`)
    if (ok) setTimeout(() => { setBlanco(15 + Math.round(Math.random() * 55)); setAviso(null); setT(0) }, 1300)
  }, [andando, aterrizo]) // eslint-disable-line react-hooks/exhaustive-deps
  const lanzar = () => { setAviso(null); setT(0); setAndando(true) }
  const camino = (hasta: number) => {
    let d = ''
    for (let i = 0; i <= 60; i++) {
      const s = (hasta * i) / 60
      d += `${i ? 'L' : 'M'}${X(vx * s).toFixed(1)},${Y(vy * s - (g * s * s) / 2).toFixed(1)}`
    }
    return d
  }
  return (
    <Figura
      titulo={jugando ? 'Embocá la pelota' : 'Tiro oblicuo: hacia adelante parejo, hacia arriba frena'}
      consigna={jugando ? 'Elegí velocidad y ángulo y lanzá. Tiene que caer a menos de 2 m del aro. Si embocás, el aro se mueve.' : 'Cambiá la velocidad y el ángulo y lanzá. La línea punteada es el camino que va a seguir: probá 30° y 60° con la misma velocidad.'}
      controles={<>
        {!juego && <Opciones etiqueta="Modo" valor={modo} opciones={[['explorar', 'Explorar'], ['jugar', 'Jugar a embocar']]} onChange={(m) => { setModo(m); setAndando(false); setT(0); setAviso(null) }} />}
        <Deslizador etiqueta="Velocidad v₀" valor={v0} min={5} max={30} onChange={(n) => { setV0(n); if (!andando) setT(0) }} unidad="m/s" />
        <Deslizador etiqueta="Ángulo" valor={ang} min={5} max={85} onChange={(n) => { setAng(n); if (!andando) setT(0) }} unidad="°" />
        <div className="inter-repro"><button type="button" onClick={lanzar} disabled={andando}>Lanzar</button></div>
      </>}
      resultado={jugando ? <>
        <span className="formula">Aciertos: {puntaje.aciertos} de {puntaje.tiros}</span>
        <span className="formula">Racha: {puntaje.racha} (mejor {puntaje.mejor})</span>
        <span>El aro está a {blanco} m.</span>
        {aviso && <span className={aviso.startsWith('¡') ? 'chip ok' : 'chip mal'}>{aviso}</span>}
      </> : <>
        <span className="formula">alcance = v₀² · sen 2α / g = {num(R, 1)} m</span>
        <span className="formula">altura máxima = {num(hmax, 1)} m</span>
        <span className="formula">tiempo de vuelo = {num(tv, 2)} s</span>
      </>}
    >
      <svg viewBox="0 0 600 320" role="img" aria-label={jugando ? `Aro a ${blanco} metros` : `Tiro con alcance ${num(R, 1)} metros`}>
        <rect width={600} height={320} fill={C.papel} />
        {Array.from({ length: 9 }, (_, i) => i * 10).map((m) => (
          <g key={m}>
            <line x1={X(m)} x2={X(m)} y1={10} y2={280} stroke={C.grilla} />
            <text x={X(m)} y={298} fontSize={11} textAnchor="middle" fill={C.suave} fontFamily="var(--display)">{m} m</text>
          </g>
        ))}
        <rect x={0} y={280} width={600} height={40} fill={C.verdeClaro} />
        <line x1={0} x2={600} y1={280} y2={280} stroke={C.pizarron} strokeWidth={2.5} />
        {!jugando && <path d={camino(tv)} fill="none" stroke={C.eje} strokeWidth={2} strokeDasharray="5 6" />}
        {!jugando && (
          <g>
            <line x1={X(R / 2)} x2={X(R / 2)} y1={280} y2={Y(hmax)} stroke={C.verticeOsc} strokeDasharray="3 4" />
            <Etiqueta x={X(R / 2) + 6} y={Y(hmax) - 8} ancla="start" color={C.verticeOsc} tam={11}>{num(hmax, 1)} m</Etiqueta>
          </g>
        )}
        {jugando && (
          <g transform={`translate(${X(blanco)},280)`}>
            <rect x={-2 * k} y={-6} width={4 * k} height={6} fill={C.amarilloClaro} />
            <line x1={0} x2={0} y1={0} y2={-58} stroke={C.suave} strokeWidth={3} />
            <ellipse cx={0} cy={-6} rx={2 * k} ry={4} fill="none" stroke={C.mal} strokeWidth={3} />
            <text y={-64} textAnchor="middle" fontSize={11} fill={C.suave} fontFamily="var(--display)" fontWeight={700}>{blanco} m</text>
          </g>
        )}
        <path d={camino(tt)} fill="none" stroke={C.mal} strokeWidth={3} strokeLinecap="round" />
        <g transform={`translate(${X(0)},280) rotate(${-ang})`}>
          <rect x={0} y={-6} width={34} height={12} rx={4} fill={C.pizarron} />
        </g>
        <circle cx={X(0)} cy={280} r={10} fill={C.oscuro} />
        {(andando || t > 0) && <circle cx={X(xNow)} cy={Y(yNow)} r={7} fill={C.vertice} stroke={C.oscuro} strokeWidth={2} />}
      </svg>
    </Figura>
  )
}
