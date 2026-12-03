'use client'
import { useMemo, useState } from 'react'
import Md from './Md'
import { corregir } from '@/lib/corrector'
import { guardarPractica } from '@/app/practica/acciones'
import type { Ejercicio } from '@/lib/practica'

type Estado = Record<number, boolean>

export default function PracticaInteractiva({ lista, inicial }: { lista: Ejercicio[]; inicial: Estado }) {
  const [estado, setEstado] = useState<Estado>(inicial)
  const [filtro, setFiltro] = useState<'todos' | 'pendientes' | 'errados'>('todos')
  const hechos = Object.keys(estado).length
  const bien = Object.values(estado).filter(Boolean).length
  const visibles = useMemo(
    () => lista.filter((e) => filtro === 'todos' || (filtro === 'pendientes' ? !(e.numero in estado) : estado[e.numero] === false)),
    [lista, estado, filtro],
  )

  const marcar = (e: Ejercicio, ok: boolean) => {
    setEstado((prev) => ({ ...prev, [e.numero]: ok }))
    guardarPractica(e.unidad, e.numero, ok)
  }

  return (
    <>
      <div className="practica-barra">
        <p><strong>{bien}</strong> bien de <strong>{lista.length}</strong> · {hechos} intentados</p>
        <div className="practica-progreso" aria-hidden><span style={{ width: `${(bien / Math.max(lista.length, 1)) * 100}%` }} /></div>
        <div className="filtros" role="group" aria-label="Mostrar">
          {(['todos', 'pendientes', 'errados'] as const).map((f) => (
            <button key={f} type="button" className={filtro === f ? 'btn' : 'btn sec'} aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
              {f === 'todos' ? 'Todos' : f === 'pendientes' ? 'Sin hacer' : 'Para repasar'}
            </button>
          ))}
        </div>
      </div>
      {visibles.length === 0 && <p className="card">{filtro === 'errados' ? 'No tenés ejercicios para repasar. ¡Bien!' : 'Ya hiciste todos los ejercicios de esta unidad.'}</p>}
      <ol className="practica-lista">
        {visibles.map((e) => <Item key={e.numero} e={e} resultado={estado[e.numero]} onMarcar={marcar} />)}
      </ol>
    </>
  )
}

function Item({ e, resultado, onMarcar }: { e: Ejercicio; resultado?: boolean; onMarcar: (e: Ejercicio, ok: boolean) => void }) {
  const [valor, setValor] = useState('')
  const [devolucion, setDevolucion] = useState<'bien' | 'mal' | null>(null)
  const [ver, setVer] = useState(false)

  const probar = (ev: React.FormEvent) => {
    ev.preventDefault()
    const r = corregir(e.respuesta, valor)
    if (r === null) return setVer(true)
    setDevolucion(r ? 'bien' : 'mal')
    onMarcar(e, r)
  }

  return (
    <li className={`card practica-item ${resultado === true ? 'ok' : resultado === false ? 'mal' : ''}`}>
      <div className="practica-num">{e.numero}</div>
      <div className="practica-cuerpo">
        <Md>{e.enunciado}</Md>
        {e.auto && (
          <form onSubmit={probar} className="practica-form">
            <label className="sr" htmlFor={`r-${e.numero}`}>Tu respuesta</label>
            <input id={`r-${e.numero}`} value={valor} onChange={(x) => { setValor(x.target.value); setDevolucion(null) }} placeholder="Tu resultado: 2,5 o 1/3; si son varios, separalos con ;" autoComplete="off" />
            <button disabled={!valor.trim()}>Corregir</button>
          </form>
        )}
        {devolucion === 'bien' && <p role="status"><span className="chip ok">¡Bien!</span> Respuesta: {e.respuesta}</p>}
        {devolucion === 'mal' && !ver && (
          <p role="status"><span className="chip mal">Todavía no</span> Revisá la cuenta y probá otra vez, o <button type="button" className="enlace" onClick={() => setVer(true)}>mirá la respuesta</button>.</p>
        )}
        {!e.auto && !ver && (
          <p className="practica-ayuda">Resolvelo en tu cuaderno y después compará. <button type="button" className="btn sec" onClick={() => setVer(true)}>Ver respuesta</button></p>
        )}
        {ver && devolucion !== 'bien' && (
          <div className="practica-respuesta">
            <p><strong>Respuesta:</strong> {e.respuesta}</p>
            {devolucion === null && (
              <p className="practica-auto">
                <button type="button" className={resultado === true ? 'btn' : 'btn sec'} onClick={() => onMarcar(e, true)}>Me salió</button>
                <button type="button" className={resultado === false ? 'btn' : 'btn sec'} onClick={() => onMarcar(e, false)}>No me salió</button>
              </p>
            )}
          </div>
        )}
      </div>
    </li>
  )
}
