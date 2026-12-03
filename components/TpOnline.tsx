'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Md from './Md'
import { corregir } from '@/lib/corrector'
import { guardarTp } from '@/app/practica/acciones'
import type { Ejercicio } from '@/lib/practica'

const LIMITE = 20 * 60

export default function TpOnline({ items, unidades }: { items: Ejercicio[]; unidades: string[] }) {
  const [resp, setResp] = useState<Record<number, string>>({})
  const [restan, setRestan] = useState(LIMITE)
  const [fin, setFin] = useState<{ ok: boolean[]; segundos: number } | null>(null)
  const inicio = useRef(Date.now())

  const entregar = () => {
    if (fin) return
    const ok = items.map((e, i) => corregir(e.respuesta, resp[i] ?? '') === true)
    const segundos = Math.min(LIMITE, Math.round((Date.now() - inicio.current) / 1000))
    setFin({ ok, segundos })
    guardarTp(unidades, ok.filter(Boolean).length, items.length, segundos)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (fin) return
    const t = setInterval(() => {
      const r = LIMITE - Math.round((Date.now() - inicio.current) / 1000)
      setRestan(Math.max(0, r))
      if (r <= 0) entregar()
    }, 1000)
    return () => clearInterval(t)
  })

  const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
  const correctas = fin ? fin.ok.filter(Boolean).length : 0
  const nota = fin ? Math.round((correctas / items.length) * 100) / 10 : 0

  return (
    <>
      {fin ? (
        <div className="card tp-resultado" role="status">
          <p className="tp-nota">{nota.toLocaleString('es-AR')} <span>/ 10</span></p>
          <p>{correctas} de {items.length} bien, en {mmss(fin.segundos)} minutos.</p>
          <p><Link href="/tp-online" className="btn">Hacer otro</Link> <Link href="/panel" className="btn sec">Ir a mi panel</Link></p>
        </div>
      ) : (
        <div className={`tp-reloj ${restan < 120 ? 'poco' : ''}`} aria-live="off">Tiempo: <strong>{mmss(restan)}</strong></div>
      )}
      <ol className="practica-lista">
        {items.map((e, i) => (
          <li key={i} className={`card practica-item ${fin ? (fin.ok[i] ? 'ok' : 'mal') : ''}`}>
            <div className="practica-num">{i + 1}</div>
            <div className="practica-cuerpo">
              <p className="tp-origen">{e.unidad}, ejercicio {e.numero}</p>
              <Md>{e.enunciado}</Md>
              <label className="sr" htmlFor={`tp-${i}`}>Respuesta {i + 1}</label>
              <input id={`tp-${i}`} value={resp[i] ?? ''} disabled={!!fin} onChange={(x) => setResp({ ...resp, [i]: x.target.value })} placeholder="Tu resultado" autoComplete="off" />
              {fin && <p>{fin.ok[i] ? <span className="chip ok">Bien</span> : <span className="chip mal">Revisar</span>} Respuesta: {e.respuesta}</p>}
            </div>
          </li>
        ))}
      </ol>
      {!fin && <p><button onClick={entregar} className="grande">Entregar</button></p>}
    </>
  )
}
