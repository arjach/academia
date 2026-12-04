// Qué unidades entran en el ingreso de cada universidad, según los cuadernillos oficiales:
// UNS: "Acompañamiento a las trayectorias iniciales. Matemática" (2025) y "Nivelación en Física" (2019).
// UTN: "Seminario de ingreso. Matemática". (Todavía no tenemos el cuadernillo de física de la UTN.)
export type Universidad = 'UNS' | 'UTN'
export type Cobertura = { nivel: 'completa' | 'parcial'; nota?: string }

export const UNIVERSIDADES: Record<Universidad, string> = { UNS: 'UNS', UTN: 'UTN Bahía Blanca' }

export const INGRESO: Record<Universidad, Record<string, Cobertura>> = {
  UNS: {
    M1: { nivel: 'completa', nota: 'Números reales, valor absoluto, potencias y raíces, racionalización, logaritmos, aproximaciones y notación científica.' },
    M2: { nivel: 'completa', nota: 'Expresiones algebraicas, polinomios, Ruffini, factorización y expresiones racionales.' },
    M3: { nivel: 'parcial', nota: 'Ecuaciones lineales, cuadráticas, bicuadráticas y racionales, e inecuaciones. Los sistemas de ecuaciones no figuran en el cuadernillo.' },
    M4: { nivel: 'parcial', nota: 'Conceptos de función, función lineal (rectas) y función cuadrática (parábolas).' },
    M5: { nivel: 'parcial', nota: 'Solo la noción de logaritmo y sus propiedades (sección Logaritmo).' },
    M6: { nivel: 'parcial', nota: 'Sistemas sexagesimal y radial, y razones trigonométricas en el triángulo rectángulo.' },
    F1: { nivel: 'completa', nota: 'Magnitudes, unidades, cambio de unidades y vectores.' },
    F2: { nivel: 'parcial', nota: 'Movimiento en una dimensión: MRU, MRUV, caída libre, tiro vertical, encuentro y gráficos. El tiro oblicuo y el MCU no entran.' },
    F3: { nivel: 'parcial', nota: 'Leyes de Newton, peso, normal, rozamiento, tensión y poleas, fuerza elástica, plano inclinado y diagrama de cuerpo libre. La dinámica circular no entra.' },
  },
  UTN: {
    M1: { nivel: 'completa', nota: 'Conjuntos numéricos, potencias y radicales, notación científica y aproximaciones.' },
    M2: { nivel: 'completa', nota: 'Polinomios: operaciones, Ruffini, teorema del resto, raíces y factorización.' },
    M3: { nivel: 'completa', nota: 'Ecuaciones, inecuaciones, sistemas de inecuaciones y ecuaciones e inecuaciones con valor absoluto.' },
    M4: { nivel: 'parcial', nota: 'Funciones: dominio, imagen, crecimiento, extremos, paridad, transformaciones, función lineal (también por tramos) y cuadrática.' },
    M6: { nivel: 'completa', nota: 'Incluye triángulos oblicuángulos (teoremas del seno y del coseno), funciones de cualquier ángulo y ecuaciones trigonométricas.' },
    M7: { nivel: 'parcial', nota: 'Nociones de geometría: triángulos, cuadriláteros, áreas, circunferencia y círculo.' },
  },
}

// Física base para la UTN mientras no tengamos su cuadernillo.
const FISICA_UTN = ['F1', 'F2', 'F3']

export function enIngreso(u: Universidad | null | undefined, unidad: string): Cobertura | null {
  return u ? INGRESO[u][unidad] ?? null : null
}

// Sin cuadernillo: para la física de la UTN no sabemos qué entra.
export const sinDatos = (u: Universidad, unidad: string) => u === 'UTN' && unidad.startsWith('F')

// Unidades del plan de estudio según la universidad elegida (todas si no eligió).
export function unidadesDelIngreso(u: Universidad | null | undefined, soloMatematica = false, todas: string[]) {
  return todas.filter((c) => (!soloMatematica || c.startsWith('M')) && (!u || enIngreso(u, c) || (u === 'UTN' && FISICA_UTN.includes(c))))
}
