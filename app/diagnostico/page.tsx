'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import todas from '@/content/diagnostico.json'
import { UNIDADES } from '@/lib/unidades'
import PlanTabla from '@/components/PlanTabla'
import { armarPlan, ORDEN } from '@/lib/plan'
import { unidadesDelIngreso, type Universidad } from '@/lib/ingresos'
import { linkWhatsapp } from '@/lib/marca'

type Resultado = Record<string, { bien: number; total: number }>
type Guardado = { id: string | null; res: Resultado; resp: Record<string, number>; univ: Universidad | ''; fisica: 'si' | 'no'; seg: number; fecha: string }

const CLAVE = 'diagnostico-ultimo'

// Mezcla el orden de las opciones de cada pregunta. Las respuestas se guardan con el índice original.
function mezclar(n: number) {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const duracion = (s: number) => s < 60 ? `${s} ${s === 1 ? "segundo" : "segundos"}` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`

export default function Diagnostico() {
  const [resp, setResp] = useState<Record<string, number>>({})
  const [res, setRes] = useState<Resultado | null>(null)
  const [id, setId] = useState<string | null>(null)
  const [inicio, setInicio] = useState(() => Date.now())
  const [seg, setSeg] = useState(0)
  const [semanas, setSemanas] = useState(8)
  const [univ, setUniv] = useState<Universidad | ''>('')
  const [fisica, setFisica] = useState<'si' | 'no'>('si')
  const [orden, setOrden] = useState<Record<string, number[]>>({})
  const [anterior, setAnterior] = useState<Guardado | null>(null)
  const [contacto, setContacto] = useState({ email: '', whatsapp: '' })
  const [envio, setEnvio] = useState<'' | 'enviando' | 'listo' | 'error'>('')

  useEffect(() => {
    setOrden(Object.fromEntries(todas.map((p) => [p.id, mezclar(p.opciones.length)])))
    try {
      const g = localStorage.getItem(CLAVE)
      if (g) setAnterior(JSON.parse(g))
    } catch {}
  }, [])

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
    const guardar = (nuevoId: string | null) => {
      try { localStorage.setItem(CLAVE, JSON.stringify({ id: nuevoId, res: r, resp, univ, fisica, seg, fecha: new Date().toISOString() } satisfies Guardado)) } catch {}
    }
    guardar(null)
    try {
      const rta = await fetch('/api/diagnostico', { method: 'POST', body: JSON.stringify({ respuestas: resp, resultado: r, segundos: seg, universidad: univ || null, solo_matematica: fisica === 'no' }) })
      const { id: nuevoId } = await rta.json()
      if (nuevoId) { setId(nuevoId); guardar(nuevoId) }
    } catch {}
  }

  function verAnterior() {
    if (!anterior) return
    setResp(anterior.resp); setUniv(anterior.univ); setFisica(anterior.fisica); setSeg(anterior.seg); setId(anterior.id); setRes(anterior.res)
  }

  function deNuevo() {
    setRes(null); setResp({}); setId(null); setEnvio(''); setSeg(0); setInicio(Date.now())
    setOrden(Object.fromEntries(todas.map((p) => [p.id, mezclar(p.opciones.length)])))
    window.scrollTo(0, 0)
  }

  async function mandarPlan(e: React.FormEvent) {
    e.preventDefault()
    setEnvio('enviando')
    const rta = await fetch('/api/diagnostico/plan', { method: 'POST', body: JSON.stringify({ id, ...contacto, semanas }) }).catch(() => null)
    setEnvio(rta?.ok ? 'listo' : 'error')
  }

  if (res) {
    const flojas = Object.keys(res).filter((u) => res[u].bien / res[u].total < 0.7)
    const total = Object.values(res).reduce((t, x) => t + x.bien, 0)
    const apurado = seg < preguntas.length * 15
    const tienda = `/tienda?unidades=${flojas.join(',')}${univ ? `&univ=${univ}` : ''}${fisica === 'no' ? '&solo=mat' : ''}`
    const wa = linkWhatsapp(`Hola, hice el diagnóstico de Academia Parábola${univ ? ` (ingreso ${univ})` : ''}: saqué ${total} de ${preguntas.length}.${flojas.length ? ` Me conviene repasar ${flojas.join(', ')}.` : ''} Quería consultar por dónde empezar.`)
    return (
      <main>
        <h1>Tu resultado: {total} de {preguntas.length}</h1>
        <p>Tardaste {duracion(seg)}.</p>
        {apurado && (
          <div className="card aviso">
            <p><b>Lo hiciste muy rápido.</b> Si respondiste sin hacer las cuentas, el resultado y el plan no van a reflejar lo que sabés.</p>
            <button type="button" className="btn sec" onClick={deNuevo}>Hacerlo de nuevo con calma</button>
          </div>
        )}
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
        <p className="nota">¿No sabés la fecha? Está en la página de ingreso de tu facultad, o escribinos y te ayudamos a buscarla.</p>
        <PlanTabla plan={armarPlan(res, semanas, fisica === 'no', univ || null)} />

        <div className="card destacado guardar-plan">
          <h2>Guardá tu plan</h2>
          {envio === 'listo' ? (
            <p className="ok" role="status">Listo: te mandamos el resultado y el plan a <b>{contacto.email}</b>. {contacto.whatsapp && 'Una profe te va a escribir por WhatsApp.'}</p>
          ) : (
            <form onSubmit={mandarPlan}>
              <p>Te lo mandamos por mail para que no lo pierdas. Si dejás tu WhatsApp, una profe te escribe para ayudarte a arrancar.</p>
              <label htmlFor="plan-mail">Tu mail</label>
              <input id="plan-mail" type="email" required value={contacto.email} onChange={(e) => setContacto({ ...contacto, email: e.target.value })} />
              <label htmlFor="plan-wa">WhatsApp (opcional)</label>
              <input id="plan-wa" inputMode="tel" value={contacto.whatsapp} onChange={(e) => setContacto({ ...contacto, whatsapp: e.target.value })} />
              <button disabled={envio === 'enviando' || !id}>{envio === 'enviando' ? 'Enviando…' : 'Mandame el plan'}</button>
              {envio === 'error' && <p className="mal" role="alert">No se pudo enviar. Probá de nuevo.</p>}
            </form>
          )}
          <p className="nota">¿Ya tenés cuenta o querés crearla? <Link href={`/login?next=${encodeURIComponent(id ? `/panel?diag=${id}` : '/panel')}`}>Guardalo en tu panel</Link>: la cuenta se crea sola con tu mail.</p>
        </div>

        {flojas.length > 0 ? (
          <div className="card">
            <h2>Te conviene repasar</h2>
            <p>{flojas.map((u) => <span key={u} className="chip">{u} {UNIDADES[u]}</span>)}</p>
            <Link className="btn" href={tienda}>Ver los packs de esas unidades</Link>
          </div>
        ) : (
          <div className="card"><p>¡Muy bien! Probá con el pack de trabajos prácticos para medirte en formato de examen.</p><Link className="btn" href="/tienda">Ir a la tienda</Link></div>
        )}
        {wa && (
          <div className="card">
            <h2>¿Dudas con tu resultado?</h2>
            <p>Escribile a una profe por WhatsApp: te dice por dónde empezar, sin compromiso.</p>
            <a className="btn sec" href={wa} target="_blank" rel="noopener">Hablar con una profe</a>
          </div>
        )}
        <p><button type="button" className="enlace" onClick={deNuevo}>Hacer el diagnóstico de nuevo</button></p>
      </main>
    )
  }

  return (
    <main>
      <h1>Test diagnóstico</h1>
      {anterior && (
        <p className="card">Ya hiciste el diagnóstico el {new Date(anterior.fecha).toLocaleDateString('es-AR')}. <button type="button" className="enlace" onClick={verAnterior}>Ver ese resultado</button> o hacelo de nuevo abajo.</p>
      )}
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
            {(orden[p.id] ?? p.opciones.map((_, j) => j)).map((j) => (
              <label key={j} className="opcion">
                <input type="radio" name={p.id} checked={resp[p.id] === j} onChange={() => setResp({ ...resp, [p.id]: j })} />
                {p.opciones[j]}
              </label>
            ))}
          </fieldset>
        ))}
        <button className="btn grande">Ver mi resultado</button>
      </form>
    </main>
  )
}
