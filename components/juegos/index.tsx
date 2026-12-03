'use client'
import { useEffect, useMemo, useState } from 'react'
import { C, num, Figura, Deslizador, Opciones, plano, Grilla, curva, Etiqueta } from '../interactivos/base'
import { TiroOblicuo } from '../interactivos/fisica'

// Récord personal guardado en este navegador (si el navegador lo permite).
function useRecord(clave: string, mejorEs: 'mayor' | 'menor') {
  const [record, setRecord] = useState<number | null>(null)
  useEffect(() => {
    try { const v = localStorage.getItem('juego-' + clave); if (v) setRecord(Number(v)) } catch {}
  }, [clave])
  const anotar = (v: number) => {
    const mejora = record === null || (mejorEs === 'mayor' ? v > record : v < record)
    if (!mejora) return false
    setRecord(v)
    try { localStorage.setItem('juego-' + clave, String(v)) } catch {}
    return true
  }
  return [record, anotar] as const
}

function useCronometro(andando: boolean) {
  const [ms, setMs] = useState(0)
  useEffect(() => {
    if (!andando) return
    const inicio = performance.now() - ms
    const id = setInterval(() => setMs(performance.now() - inicio), 100)
    return () => clearInterval(id)
  }, [andando]) // eslint-disable-line react-hooks/exhaustive-deps
  return [ms, setMs] as const
}

const azar = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const elegir = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]
const barajar = <T,>(xs: T[]) => [...xs].sort(() => Math.random() - 0.5)
const seg = (ms: number) => num(ms / 1000, 1)
const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : Math.abs(a))
const frac = (n: number, d: number) => { const g = mcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}` }
const subindice = (n: number) => String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)])

// ——— Calcá la recta ———
const RONDAS_RECTA = 5
function nuevaRecta() {
  let m = 0
  while (m === 0) m = azar(-6, 6) / 2
  return { m, b: azar(-6, 6) / 2 }
}

export function CalcaLaRecta() {
  const [estado, setEstado] = useState<'inicio' | 'jugando' | 'fin'>('inicio')
  const [ronda, setRonda] = useState(0)
  const [meta, setMeta] = useState(nuevaRecta)
  const [m, setM] = useState(0)
  const [b, setB] = useState(0)
  const [fallos, setFallos] = useState(0)
  const [aviso, setAviso] = useState<string | null>(null)
  const [ms, setMs] = useCronometro(estado === 'jugando')
  const [record, anotar] = useRecord('recta', 'menor')
  const [nuevoRecord, setNuevoRecord] = useState(false)
  const p = plano(600, 400, -6, 6, -4, 4)
  const total = ms + fallos * 5000

  const empezar = () => { setEstado('jugando'); setRonda(0); setMeta(nuevaRecta()); setM(0); setB(0); setFallos(0); setMs(0); setAviso(null); setNuevoRecord(false) }
  const comprobar = () => {
    if (m === meta.m && b === meta.b) {
      if (ronda + 1 >= RONDAS_RECTA) { setEstado('fin'); setNuevoRecord(anotar(Math.round(total))); return }
      setRonda(ronda + 1); setMeta(nuevaRecta()); setM(0); setB(0); setAviso('¡Bien! Otra.')
    } else {
      setFallos(fallos + 1)
      setAviso(m !== meta.m && b !== meta.b ? 'No coinciden ni la pendiente ni la ordenada.' : m !== meta.m ? 'La ordenada está bien; revisá la pendiente.' : 'La pendiente está bien; revisá dónde corta el eje y.')
    }
  }

  return (
    <Figura
      titulo="Calcá la recta"
      consigna={`Mové m y b hasta que tu recta quede encima de la amarilla. Son ${RONDAS_RECTA} rectas; cada error suma 5 segundos.`}
      controles={estado === 'jugando' ? <>
        <Deslizador etiqueta="Pendiente m" valor={m} min={-3} max={3} paso={0.5} onChange={setM} />
        <Deslizador etiqueta="Ordenada b" valor={b} min={-3} max={3} paso={0.5} onChange={setB} />
        <div className="inter-repro"><button type="button" onClick={comprobar}>Comprobar</button></div>
      </> : <div className="inter-repro"><button type="button" onClick={empezar}>{estado === 'fin' ? 'Jugar otra vez' : 'Empezar'}</button></div>}
      resultado={estado === 'jugando' ? <>
        <span className="formula">Recta {ronda + 1} de {RONDAS_RECTA}</span>
        <span className="formula">{seg(total)} s</span>
        {aviso && <span>{aviso}</span>}
      </> : estado === 'fin' ? <>
        <span className="formula">Terminaste en {seg(total)} s{fallos ? ` (con ${fallos} ${fallos === 1 ? 'error' : 'errores'})` : ''}</span>
        <span>{nuevoRecord ? '¡Es tu mejor tiempo!' : record !== null ? `Tu mejor tiempo: ${seg(record)} s` : ''}</span>
      </> : <span>{record !== null ? `Tu mejor tiempo: ${seg(record)} s` : 'Tocá Empezar cuando estés listo.'}</span>}
    >
      <svg viewBox="0 0 600 400" role="img" aria-label="Juego de calcar la recta">
        <Grilla p={p} />
        {estado !== 'inicio' && <path d={curva(p, (x) => meta.m * x + meta.b, p.xmin, p.xmax, 2)} stroke={C.vertice} strokeWidth={9} strokeLinecap="round" opacity={0.75} />}
        {estado === 'jugando' && <path d={curva(p, (x) => m * x + b, p.xmin, p.xmax, 2)} stroke={C.pizarron} strokeWidth={3.5} strokeLinecap="round" />}
        {estado === 'inicio' && <Etiqueta x={300} y={200} tam={18} color={C.pizarron}>¿Cuánto tardás en calcar 5 rectas?</Etiqueta>}
        {estado === 'jugando' && <Etiqueta x={14} y={24} ancla="start" color={C.pizarron} tam={14}>y = {m === 1 ? '' : m === -1 ? '−' : num(m)}{m === 0 ? '' : 'x'}{m === 0 ? num(b) : b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${num(Math.abs(b))}`}</Etiqueta>}
      </svg>
    </Figura>
  )
}

// ——— Cálculo a contrarreloj ———
type Pregunta = { texto: string; correcta: string; opciones: string[] }
function armar(texto: string, correcta: number | string, distractores: (number | string)[], d = 2): Pregunta {
  const fmt = (v: number | string) => (typeof v === 'number' ? num(v, d) : v)
  const c = fmt(correcta)
  const extra = typeof correcta === 'number' ? [correcta * 2, correcta + 10, correcta - 1, correcta / 2, correcta + 3] : []
  const ds = [...new Set([...distractores, ...extra].map(fmt))].filter((x) => x !== c).slice(0, 3)
  return { texto, correcta: c, opciones: barajar([c, ...ds]) }
}
const GEN_MAT: (() => Pregunta)[] = [
  () => { const a = azar(2, 5), b = azar(2, 4); return armar(`2^${a} · 2^${b} = 2^?`, a + b, [a * b, a + b + 1, Math.abs(a - b) || a + b - 1]) },
  () => { const p = elegir([10, 15, 20, 25, 30, 40]), n = elegir([40, 60, 80, 120, 200, 300]); return armar(`${p} % de ${n}`, (p * n) / 100, [(p * n) / 10, p + n / 10, (p * n) / 100 + 5]) },
  () => { const x = azar(-6, 6), a = azar(2, 5), b = azar(-9, 9); return armar(`${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${a * x + b}  →  x = ?`, x, [-x || 1, x + 1, x - 2]) },
  () => { const n = elegir([16, 25, 36, 49, 64, 81, 100, 121, 144]); return armar(`√${n}`, Math.sqrt(n), [n / 2, Math.sqrt(n) + 1, Math.sqrt(n) - 1]) },
  () => { const [ang, v] = elegir([['30°', '1/2'], ['60°', '√3/2'], ['45°', '√2/2'], ['0°', '0'], ['90°', '1']] as [string, string][]); return armar(`sen ${ang}`, v, ['1/2', '√3/2', '√2/2', '1', '0', '√3']) },
  () => { const b = elegir([2, 3, 10]), e = azar(1, 4); return armar(`log${subindice(b)} ${b ** e}`, e, [b ** (e - 1), e + 1, e * b]) },
  () => { const a = azar(1, 4), b = azar(2, 5), c = azar(1, 4), d = elegir([b, 2 * b, b + 1].filter((x) => x !== b) as number[]); return armar(`${a}/${b} + ${c}/${d}`, frac(a * d + c * b, b * d), [frac(a + c, b + d), frac(a * c, b * d), frac(a * d + c * b + 1, b * d)]) },
  () => { const r1 = azar(-5, 5), r2 = azar(-5, 5); const s = -(r1 + r2), pr = r1 * r2; return armar(`x² ${s < 0 ? '−' : '+'} ${Math.abs(s)}x ${pr < 0 ? '−' : '+'} ${Math.abs(pr)} = 0: ¿cuánto suman las raíces?`, r1 + r2, [-(r1 + r2) || 1, pr, r1 + r2 + 2]) },
]
const GEN_FIS: (() => Pregunta)[] = [
  () => { const v = elegir([18, 36, 54, 72, 90, 108]); return armar(`${v} km/h = ? m/s`, v / 3.6, [v * 3.6, v / 3.6 + 5, v / 10], 1) },
  () => { const v = azar(2, 12), t = azar(2, 9); return armar(`MRU: v = ${v} m/s durante ${t} s. ¿Distancia?`, v * t, [v + t, v * t + v, v * t - t]) },
  () => { const m = azar(2, 20); return armar(`Peso de ${m} kg (g = 10 m/s²)`, `${m * 10} N`, [`${m} N`, `${m * 100} N`, `${m * 10 + 10} N`]) },
  () => { const r = elegir([2, 4, 5, 10]), i = azar(1, 6); return armar(`R = ${r} Ω, V = ${r * i} V. ¿Corriente?`, `${i} A`, [`${r * i * r} A`, `${i + 1} A`, `${r} A`]) },
  () => { const m = elegir([2, 4, 10]), v = elegir([2, 3, 4, 5, 10]); return armar(`Ec de ${m} kg a ${v} m/s`, `${(m * v * v) / 2} J`, [`${m * v} J`, `${m * v * v} J`, `${(m * v) / 2} J`]) },
  () => { const f = elegir([2, 4, 5, 10]), l = elegir([0.5, 2, 3, 4]); return armar(`Onda: f = ${f} Hz, λ = ${num(l)} m. ¿Velocidad?`, `${num(f * l)} m/s`, [`${num(f / l)} m/s`, `${num(l / f)} m/s`, `${num(f + l)} m/s`]) },
  () => { const a = elegir([2, 3, 4, 5]), t = elegir([2, 3, 4]); return armar(`Parte del reposo con a = ${a} m/s². ¿Velocidad a los ${t} s?`, `${a * t} m/s`, [`${(a * t * t) / 2} m/s`, `${a + t} m/s`, `${a * t * t} m/s`]) },
  () => { const h = elegir([1, 2, 5, 10]); return armar(`Presión del agua a ${h} m (ρ = 1000, g = 10), sin contar la atmósfera`, `${num(h * 10000, 0)} Pa`, [`${num(h * 1000, 0)} Pa`, `${num(h * 100000, 0)} Pa`, `${num(h * 10, 0)} Pa`]) },
]

export function Contrarreloj() {
  const DURA = 60
  const [area, setArea] = useState<'todo' | 'mat' | 'fis'>('todo')
  const [estado, setEstado] = useState<'inicio' | 'jugando' | 'fin'>('inicio')
  const [q, setQ] = useState<Pregunta | null>(null)
  const [bien, setBien] = useState(0)
  const [racha, setRacha] = useState(0)
  const [marca, setMarca] = useState<{ op: string; ok: boolean } | null>(null)
  const [ms, setMs] = useCronometro(estado === 'jugando')
  const [record, anotar] = useRecord('contrarreloj-' + area, 'mayor')
  const [nuevoRecord, setNuevoRecord] = useState(false)
  const generadores = area === 'mat' ? GEN_MAT : area === 'fis' ? GEN_FIS : [...GEN_MAT, ...GEN_FIS]
  const resta = Math.max(0, DURA - ms / 1000)

  useEffect(() => {
    if (estado === 'jugando' && resta <= 0) { setEstado('fin'); setNuevoRecord(anotar(bien)) }
  }, [resta, estado]) // eslint-disable-line react-hooks/exhaustive-deps

  const empezar = () => { setBien(0); setRacha(0); setMs(0); setMarca(null); setNuevoRecord(false); setQ(elegir(generadores)()); setEstado('jugando') }
  const responder = (op: string) => {
    if (!q || marca) return
    const ok = op === q.correcta
    setMarca({ op, ok })
    if (ok) { setBien(bien + 1); setRacha(racha + 1) } else setRacha(0)
    setTimeout(() => { setMarca(null); setQ(elegir(generadores)()) }, ok ? 350 : 900)
  }

  return (
    <figure className="inter juego-cr">
      <figcaption>
        <strong>Cálculo a contrarreloj</strong>
        <span>Un minuto para responder todas las que puedas. Son cuentas cortas del ingreso: si te trabás, pasá a la siguiente.</span>
      </figcaption>
      {estado !== 'jugando' ? (
        <div className="cr-inicio">
          <Opciones etiqueta="Tema" valor={area} opciones={[['todo', 'Todo'], ['mat', 'Matemática'], ['fis', 'Física']]} onChange={setArea} />
          {estado === 'fin' && <p className="cr-total">{bien} <span>{bien === 1 ? 'respuesta correcta' : 'respuestas correctas'}</span></p>}
          <p>{nuevoRecord ? '¡Nuevo récord!' : record !== null ? `Tu récord en este tema: ${record}` : 'Tocá Empezar y arranca el reloj.'}</p>
          <div className="inter-repro"><button type="button" onClick={empezar}>{estado === 'fin' ? 'Jugar otra vez' : 'Empezar'}</button></div>
        </div>
      ) : q && (
        <div className="cr-juego">
          <div className="cr-barra" aria-hidden><span style={{ width: `${(resta / DURA) * 100}%` }} className={resta < 10 ? 'poco' : ''} /></div>
          <p className="cr-datos"><span>{Math.ceil(resta)} s</span><span>{bien} bien</span>{racha >= 3 && <span className="chip fuerte">Racha de {racha}</span>}</p>
          <p className="cr-pregunta" aria-live="polite">{q.texto}</p>
          <div className="cr-opciones">
            {q.opciones.map((op) => (
              <button key={op} type="button" onClick={() => responder(op)}
                className={marca ? (op === q.correcta ? 'ok' : op === marca.op ? 'mal' : 'apagada') : ''}>{op}</button>
            ))}
          </div>
        </div>
      )}
    </figure>
  )
}

// ——— Ordená los números ———
type Numero = { texto: string; valor: number }
const POOL: (() => Numero)[] = [
  () => { const a = azar(1, 9), b = azar(2, 9); return { texto: `${a}/${b}`, valor: a / b } },
  () => { const a = azar(1, 7), b = azar(2, 9); return { texto: `−${a}/${b}`, valor: -a / b } },
  () => { const n = elegir([2, 3, 5, 6, 7, 8, 10]); return { texto: `√${n}`, valor: Math.sqrt(n) } },
  () => ({ texto: 'π', valor: Math.PI }),
  () => { const v = azar(-30, 30) / 10; return { texto: num(v, 1), valor: v } },
  () => { const m = azar(11, 95) / 10, e = elegir([-1, -2]); return { texto: `${num(m, 1)}·10${e === -1 ? '⁻¹' : '⁻²'}`, valor: m * 10 ** e } },
  () => { const b = elegir([2, 3]), e = elegir([-2, -1, 2]); return { texto: `${b}${e === -2 ? '⁻²' : e === -1 ? '⁻¹' : '²'}`, valor: b ** e } },
  () => { const p = elegir([5, 25, 50, 75, 150]); return { texto: `${p} %`, valor: p / 100 } },
  () => { const v = azar(-4, 4); return { texto: `|${v}|`, valor: Math.abs(v) } },
]
function nuevaTanda(): Numero[] {
  const out: Numero[] = []
  let intentos = 0
  while (out.length < 5 && intentos++ < 200) {
    const n = elegir(POOL)()
    if (out.every((o) => Math.abs(o.valor - n.valor) > 0.04 && o.texto !== n.texto)) out.push(n)
  }
  return out
}

export function OrdenaNumeros() {
  const RONDAS = 4
  const [estado, setEstado] = useState<'inicio' | 'jugando' | 'fin'>('inicio')
  const [tanda, setTanda] = useState<Numero[]>([])
  const [ronda, setRonda] = useState(0)
  const [puestos, setPuestos] = useState<number[]>([])
  const [error, setError] = useState<number | null>(null)
  const [errores, setErrores] = useState(0)
  const [ms, setMs] = useCronometro(estado === 'jugando')
  const [record, anotar] = useRecord('ordenar', 'menor')
  const [nuevoRecord, setNuevoRecord] = useState(false)
  const orden = useMemo(() => tanda.map((_, i) => i).sort((a, b) => tanda[a].valor - tanda[b].valor), [tanda])
  const total = ms + errores * 3000

  const empezar = () => { setTanda(nuevaTanda()); setRonda(0); setPuestos([]); setErrores(0); setMs(0); setNuevoRecord(false); setEstado('jugando') }
  const tocar = (i: number) => {
    if (puestos.includes(i)) return
    if (orden[puestos.length] !== i) { setError(i); setErrores(errores + 1); setTimeout(() => setError(null), 500); return }
    const nuevos = [...puestos, i]
    setPuestos(nuevos)
    if (nuevos.length === tanda.length) {
      setTimeout(() => {
        if (ronda + 1 >= RONDAS) { setEstado('fin'); setNuevoRecord(anotar(Math.round(total))) }
        else { setRonda(ronda + 1); setTanda(nuevaTanda()); setPuestos([]) }
      }, 600)
    }
  }

  return (
    <figure className="inter juego-orden">
      <figcaption>
        <strong>Ordená de menor a mayor</strong>
        <span>Tocá los números empezando por el más chico. Hay fracciones, raíces, potencias y notación científica. Cada error suma 3 segundos.</span>
      </figcaption>
      {estado === 'jugando' ? (
        <>
          <p className="cr-datos"><span>Tanda {ronda + 1} de {RONDAS}</span><span>{seg(total)} s</span></p>
          <div className="orden-fichas">
            {tanda.map((n, i) => {
              const pos = puestos.indexOf(i)
              return (
                <button key={i} type="button" onClick={() => tocar(i)} className={`${pos >= 0 ? 'puesta' : ''} ${error === i ? 'error' : ''}`} aria-label={`${n.texto}${pos >= 0 ? `, puesto ${pos + 1}` : ''}`}>
                  {pos >= 0 && <small>{pos + 1}º</small>}
                  {n.texto}
                </button>
              )
            })}
          </div>
          <div className="orden-recta" aria-hidden>
            {puestos.map((i) => <span key={i}>{tanda[i].texto}</span>)}
          </div>
        </>
      ) : (
        <div className="cr-inicio">
          {estado === 'fin' && <p className="cr-total">{seg(total)} <span>segundos</span></p>}
          <p>{nuevoRecord ? '¡Es tu mejor tiempo!' : record !== null ? `Tu mejor tiempo: ${seg(record)} s` : `Son ${RONDAS} tandas de 5 números.`}</p>
          <div className="inter-repro"><button type="button" onClick={empezar}>{estado === 'fin' ? 'Jugar otra vez' : 'Empezar'}</button></div>
        </div>
      )}
    </figure>
  )
}

export const JUEGOS: Record<string, () => React.ReactElement> = {
  embocar: () => <TiroOblicuo juego />,
  contrarreloj: Contrarreloj,
  recta: CalcaLaRecta,
  ordenar: OrdenaNumeros,
}

export default function Juego({ id }: { id: string }) {
  const Comp = JUEGOS[id.trim().toLowerCase()]
  return Comp ? <Comp /> : null
}
