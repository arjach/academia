'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import todas from '@/content/diagnostico.json'
import { UNIDADES } from '@/lib/unidades'
import PlanTabla from '@/components/PlanTabla'
import { armarPlan, ORDEN } from '@/lib/plan'
import { unidadesDelIngreso, type Universidad } from '@/lib/ingresos'

type Resultado = Record<string, { bien: number; total: number }>

export default function Diagnostico() {
  const [resp, setResp] = useState<Record<string, number>>({})
  const [contacto, setContacto] = useState({ email: '', whatsapp: '' })
  const [res, setRes] = useState<Resultado | null>(null)
  const [inicio] = useState(() => Date.now())
  const [seg, setSeg] = useState(0)
  const [semanas, setSemanas] = useState(8)
  const [univ, setUniv] = useState<Universidad | ''>('')
  const [fisica, setFisica] = useState<'si' | 'no'>('si')
  // Solo las preguntas de las unidades que entran en su examen.
  const preguntas = useMemo(() => {
    const unidades = unidadesDelIngreso(univ || null, fisica === 'no', ORDEN)
    return todas.filter((p) => unidades.includes(p.unidad))
  }, [univ, fisica])
  useEffect(() => {
    if (res) return
    const t = setInterval(() => setSeg(Math.floor((Date.now() - inicio) / 1000)), 1000)
    return () => clearInterval(t)
  }, [res, inicio])
  const reloj = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`

  async function terminar(e: React.FormEvent) {
    e.preventDefault()
    const r: Resultado = {}
    for (const p of preguntas) {
      r[p.unidad] ??= { bien: 0, total: 0 }
      r[p.unidad].total++
      if (resp[p.id] === p.correcta) r[p.unidad].bien++
    }
    setRes(r)
    window.scrollTo(0, 0)
    await fetch('/api/diagnostico', { method: 'POST', body: JSON.stringify({ respuestas: resp, resultado: r, segundos: seg, universidad: univ || null, solo_matematica: fisica === 'no', ...contacto }) })
  }

  if (res) {
    const flojas = Object.keys(res).filter((u) => res[u].bien / res[u].total < 0.7)
    const total = Object.values(res).reduce((t, x) => t + x.bien, 0)
    return (
      <main>
        <h1>Tu resultado: {total} de {preguntas.length}</h1>
        <p>Tardaste {reloj} minutos.</p>
        <table>
          <thead><tr><th>Unidad</th><th>Resultado</th></tr></thead>
          <tbody>
            {Object.entries(res).map(([u, x]) => (
              <tr key={u}><td>{u} — {UNIDADES[u]}</td><td className={x.bien / x.total < 0.7 ? 'mal' : 'ok'}>{x.bien}/{x.total}</td></tr>
            ))}
          </tbody>
        </table>
        {preguntas.some((p) => resp[p.id] !== p.correcta) && (
          <>
            <h2>Revisá estas</h2>
            {preguntas.filter((p) => resp[p.id] !== p.correcta).map((p) => (
              <div key={p.id} className="card">
                <p><span className="chip">{p.unidad}</span> {p.enunciado}</p>
                <p>{resp[p.id] === undefined ? 'La dejaste en blanco.' : <>Marcaste <span className="mal">{p.opciones[resp[p.id]]}</span>.</>} Respuesta: <span className="ok">{p.opciones[p.correcta]}</span></p>
                <p>{p.explicacion}</p>
              </div>
            ))}
          </>
        )}
        <h2>Tu plan de estudio</h2>
        {univ && <p>Incluye solo lo que entra en el ingreso de la {univ}.</p>}
        <p>
          ¿Cuántas semanas te faltan para el examen?{' '}
          <select value={semanas} onChange={(e) => setSemanas(Number(e.target.value))} style={{ width: 'auto' }}>
            {[2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </p>
        <PlanTabla plan={armarPlan(res, semanas, fisica === 'no', univ || null)} />
        {flojas.length > 0 ? (
          <div className="card destacado">
            <h2>Te conviene repasar</h2>
            <p>{flojas.map((u) => <span key={u} className="chip">{u} {UNIDADES[u]}</span>)}</p>
            <Link className="btn" href={`/tienda?unidades=${flojas.join(',')}`}>Ver los packs de esas unidades</Link>
          </div>
        ) : (
          <div className="card"><p>¡Muy bien! Probá con el pack de trabajos prácticos para medirte en formato de examen.</p><Link className="btn" href="/tienda">Ir a la tienda</Link></div>
        )}
      </main>
    )
  }

  return (
    <main>
      <h1>Test diagnóstico</h1>
      <div className="card diag-previo">
        <fieldset>
          <legend>¿Dónde vas a rendir el ingreso?</legend>
          <div className="diag-opciones">
            {([['UNS', 'UNS'], ['UTN', 'UTN Bahía Blanca'], ['', 'Otra universidad o todavía no sé']] as const).map(([v, t]) => (
              <label key={t} className="opcion"><input type="radio" name="univ" checked={univ === v} onChange={() => { setUniv(v); setResp({}) }} />{t}</label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>¿Tu carrera tiene física en el ingreso?</legend>
          <div className="diag-opciones">
            <label className="opcion"><input type="radio" name="fisica" checked={fisica === 'si'} onChange={() => { setFisica('si'); setResp({}) }} />Sí</label>
            <label className="opcion"><input type="radio" name="fisica" checked={fisica === 'no'} onChange={() => { setFisica('no'); setResp({}) }} />No, solo matemática</label>
          </div>
        </fieldset>
        <p className="nota">Así te preguntamos solo lo que entra en tu examen.</p>
      </div>
      <p>{preguntas.length} preguntas de {fisica === 'no' ? 'matemática' : 'matemática y física'}, unos {Math.max(8, Math.round(preguntas.length * 0.6))} minutos. Tené a mano papel y lápiz, sin calculadora. Si no sabés una, dejala en blanco: así el resultado es más útil.</p>
      <div className="progreso" role="status">
        <span>{Object.keys(resp).length} de {preguntas.length}</span>
        <div className="barra" aria-hidden="true"><span style={{ width: `${(Object.keys(resp).length / preguntas.length) * 100}%` }} /></div>
        <span>{reloj}</span>
      </div>
      <form onSubmit={terminar}>
        {preguntas.map((p, i) => (
          <fieldset key={p.id} className="pregunta" style={{ minWidth: 0 }}>
            <legend className="enunciado" style={{ padding: 0 }}><span className="num">{i + 1}.</span>{p.enunciado}</legend>
            {p.opciones.map((o, j) => (
              <label key={j} className="opcion">
                <input type="radio" name={p.id} checked={resp[p.id] === j} onChange={() => setResp({ ...resp, [p.id]: j })} />
                {o}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="card">
          <p>Opcional: dejanos tu contacto y una profe te escribe con recomendaciones.</p>
          <label>Mail</label>
          <input type="email" value={contacto.email} onChange={(e) => setContacto({ ...contacto, email: e.target.value })} />
          <label>WhatsApp</label>
          <input value={contacto.whatsapp} onChange={(e) => setContacto({ ...contacto, whatsapp: e.target.value })} />
        </div>
        <button className="btn grande">Ver mi resultado</button>
      </form>
    </main>
  )
}
