import { unidadesDelIngreso, type Universidad } from './ingresos'

// Plan de estudio automático a partir del diagnóstico. Sin dependencias de servidor:
// se usa tanto en el resultado del diagnóstico como en el panel.
export type Resultado = Record<string, { bien: number; total: number }>
export type Semana = { n: number; unidades: { codigo: string; foco: 'a fondo' | 'repaso' }[]; simulacro: boolean }

// Orden de estudio: primero la base de matemática, y la física cuando ya tiene las herramientas.
export const ORDEN = ['M1', 'M2', 'M3', 'M6', 'F1', 'M4', 'F2', 'M5', 'F3', 'F4', 'M7', 'F5', 'M8', 'F6', 'F7', 'F8']

export const esFloja = (r?: { bien: number; total: number }) => !r || r.bien / r.total < 0.7

export function semanasHasta(fecha: string | Date) {
  return Math.max(1, Math.ceil((new Date(fecha).getTime() - Date.now()) / (7 * 864e5)))
}

// Las unidades flojas pesan el doble. Con 3 semanas o más, la última queda para trabajos prácticos.
export function armarPlan(res: Resultado, semanas: number, soloMatematica = false, universidad?: Universidad | null): Semana[] {
  const n = Math.max(1, Math.min(20, Math.round(semanas)))
  const slots = n >= 3 ? n - 1 : n
  const items = unidadesDelIngreso(universidad, soloMatematica, ORDEN).map((c) => {
    const floja = esFloja(res[c])
    return { codigo: c, foco: (floja ? 'a fondo' : 'repaso') as 'a fondo' | 'repaso', peso: floja ? 2 : 1 }
  })
  const total = items.reduce((t, i) => t + i.peso, 0)
  const plan: Semana[] = Array.from({ length: n }, (_, i) => ({ n: i + 1, unidades: [], simulacro: n >= 3 && i === n - 1 }))
  let acum = 0
  for (const it of items) {
    const semana = Math.min(slots - 1, Math.floor(((acum + it.peso / 2) / total) * slots))
    plan[semana].unidades.push({ codigo: it.codigo, foco: it.foco })
    acum += it.peso
  }
  return plan
}
