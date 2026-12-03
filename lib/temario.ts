import { leerUnidad } from './contenido'

export type Temario = {
  codigo: string
  titulo: string
  nivel: string
  temas: string[]
  resueltos: number
  practica: number
  muestra: string | null
  ficha: string | null
}

// Corta un markdown en secciones por un prefijo de título ("## " o "### ").
function secciones(md: string, prefijo: string) {
  const out: { titulo: string; cuerpo: string }[] = []
  let actual: { titulo: string; cuerpo: string } | null = null
  for (const linea of md.split('\n')) {
    if (linea.startsWith(prefijo)) {
      if (actual) out.push(actual)
      actual = { titulo: linea.slice(prefijo.length).trim(), cuerpo: '' }
    } else if (actual && (prefijo === '### ' ? !linea.startsWith('## ') : true)) {
      actual.cuerpo += linea + '\n'
    } else if (actual && linea.startsWith('## ')) {
      out.push(actual)
      actual = null
    }
  }
  if (actual) out.push(actual)
  return out
}

function fichaDeResumen(codigo: string) {
  const res = leerUnidad('RES')
  if (!res) return null
  const s = secciones(res, '### ').find((x) => x.titulo.startsWith(`${codigo}.`))
  return s ? s.cuerpo.trim() : null
}

export function temario(codigo: string): Temario | null {
  const md = leerUnidad(codigo)
  if (!md || md.split('\n').length < 5) return null
  const lineas = md.split('\n')
  const titulo = (lineas.find((l) => l.startsWith('# ')) ?? codigo).replace(/^# /, '')
  const nivel = lineas.find((l, i) => i > 0 && l.trim() && !l.startsWith('#')) ?? ''

  const grandes = secciones(md, '## ')
  if (codigo === 'SIM') {
    return {
      codigo, titulo, nivel,
      temas: grandes.map((g) => g.titulo),
      resueltos: grandes.length, practica: 0, muestra: null, ficha: null,
    }
  }
  const teoria = grandes.find((g) => /teor/i.test(g.titulo))
  const temas = teoria ? secciones(teoria.cuerpo, '### ').map((s) => s.titulo).filter((t) => !/errores t[ií]picos/i.test(t)) : []
  const resueltosSec = grandes.find((g) => /resueltos/i.test(g.titulo))?.cuerpo ?? ''
  const practicaSec = grandes.find((g) => /practicar/i.test(g.titulo))?.cuerpo ?? ''
  const bloques = resueltosSec.split(/\n(?=\*\*R\d+\.)/).filter((b) => b.startsWith('**R'))
  const filas = practicaSec.split('\n').filter((l) => /^\|\s*\d+\s*\|/.test(l)).length

  return {
    codigo, titulo, nivel, temas,
    resueltos: bloques.length,
    practica: filas,
    muestra: bloques[0]?.trim() ?? null,
    ficha: fichaDeResumen(codigo),
  }
}
