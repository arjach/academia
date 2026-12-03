import { leerUnidad } from './contenido'
import { autocorregible } from './corrector'

export type Ejercicio = { unidad: string; numero: number; enunciado: string; respuesta: string; auto: boolean }

const sinEscapes = (s: string) => s.replace(/\\([|[\]()*_\\])/g, '$1').replace(/&#91;/g, '[').trim()

// Lee la tabla "Ejercicios para practicar" de una unidad: | N° | Enunciado | Respuesta |
export function ejercicios(unidad: string): Ejercicio[] {
  const md = leerUnidad(unidad)
  if (!md) return []
  const i = md.search(/^## Ejercicios para practicar/m)
  if (i < 0) return []
  const out: Ejercicio[] = []
  for (const linea of md.slice(i).split('\n')) {
    if (!/^\|\s*\d+\s*\|/.test(linea)) continue
    // Separa celdas respetando los "\|" escapados.
    const celdas = linea.replace(/\\\|/g, '\u0000').split('|').slice(1, -1).map((c) => c.replace(/\u0000/g, '|'))
    if (celdas.length < 3) continue
    const respuesta = sinEscapes(celdas[2])
    out.push({ unidad, numero: Number(celdas[0]), enunciado: sinEscapes(celdas[1]), respuesta, auto: autocorregible(respuesta) })
  }
  return out
}

export function mezclar<T>(lista: T[]): T[] {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
