'use client'
import { useState } from 'react'
import Link from 'next/link'
import preguntas from '@/content/diagnostico.json'
import { UNIDADES } from '@/lib/unidades'

type Resultado = Record<string, { bien: number; total: number }>

export default function Diagnostico() {
  const [resp, setResp] = useState<Record<string, number>>({})
  const [contacto, setContacto] = useState({ email: '', whatsapp: '' })
  const [res, setRes] = useState<Resultado | null>(null)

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
    await fetch('/api/diagnostico', { method: 'POST', body: JSON.stringify({ respuestas: resp, resultado: r, ...contacto }) })
  }

  if (res) {
    const flojas = Object.keys(res).filter((u) => res[u].bien / res[u].total < 0.7)
    const total = Object.values(res).reduce((t, x) => t + x.bien, 0)
    return (
      <main>
        <h1>Tu resultado: {total} de {preguntas.length}</h1>
        <table>
          <thead><tr><th>Unidad</th><th>Resultado</th></tr></thead>
          <tbody>
            {Object.entries(res).map(([u, x]) => (
              <tr key={u}><td>{u} — {UNIDADES[u]}</td><td className={x.bien / x.total < 0.7 ? 'mal' : 'ok'}>{x.bien}/{x.total}</td></tr>
            ))}
          </tbody>
        </table>
        {flojas.length > 0 ? (
          <div className="card destacado">
            <h2>Te conviene repasar</h2>
            <p>{flojas.map((u) => <span key={u} className="chip">{u} {UNIDADES[u]}</span>)}</p>
            <Link className="btn" href={`/tienda?unidades=${flojas.join(',')}`}>Ver los packs de esas unidades</Link>
          </div>
        ) : (
          <div className="card"><p>¡Muy bien! Probá con el pack de simulacros para medirte en formato de examen.</p><Link className="btn" href="/tienda">Ir a la tienda</Link></div>
        )}
      </main>
    )
  }

  return (
    <main>
      <h1>Test diagnóstico</h1>
      <p>{preguntas.length} preguntas de matemática y física. Respondé sin calculadora y sin apuro; si no sabés, dejala en blanco.</p>
      <form onSubmit={terminar}>
        {preguntas.map((p, i) => (
          <div key={p.id} className="card">
            <p><b>{i + 1}.</b> {p.enunciado} <span className="chip">{p.unidad}</span></p>
            {p.opciones.map((o, j) => (
              <label key={j} style={{ display: 'block', fontWeight: 400 }}>
                <input type="radio" name={p.id} style={{ width: 'auto', marginRight: 8 }} checked={resp[p.id] === j} onChange={() => setResp({ ...resp, [p.id]: j })} />
                {o}
              </label>
            ))}
          </div>
        ))}
        <div className="card">
          <p>Opcional: dejanos tu contacto y una profe te escribe con recomendaciones.</p>
          <label>Mail</label>
          <input type="email" value={contacto.email} onChange={(e) => setContacto({ ...contacto, email: e.target.value })} />
          <label>WhatsApp</label>
          <input value={contacto.whatsapp} onChange={(e) => setContacto({ ...contacto, whatsapp: e.target.value })} />
        </div>
        <button>Ver mi resultado</button>
      </form>
    </main>
  )
}
