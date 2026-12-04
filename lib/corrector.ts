// Corrector de respuestas numéricas, sin dependencias: se usa en el navegador y en el servidor.
// Una respuesta esperada es "autocorregible" si todas sus partes (separadas por ";", " y " u " o ") son números,
// con o sin "x =", unidades, fracciones, potencias de diez o "±". Si no, el alumno se autocorrige.

const SUPER: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' }

function limpiar(s: string) {
  return s
    .replace(/\\([|[\]()*_])/g, '$1')
    .replace(/[−–—]/g, '-')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => '^' + [...m].map((c) => SUPER[c]).join(''))
    .trim()
}

function numero(txt: string): number[] | null {
  let s = txt.trim().replace(/^\$\s*/, '').replace(/^\+/, '')
  const pm = s.startsWith('±')
  if (pm) s = s.slice(1).trim()
  s = s.replace(/\s*[×x*]\s*10\s*\^\s*/i, 'E') // 4,5 × 10^-4 → 4,5E-4
  const cola = s.match(/\s*[a-zA-DF-ZµμΩ°%][^]*$/)?.[0] ?? ''
  // "27° 21′ 0″": si después de la unidad hay otro número, no es un resultado simple (m/s^2 o cm3 sí valen).
  if (/\d/.test(cola.replace(/\^-?\d+/g, '').replace(/[a-zA-Z]\d/g, ''))) return null
  s = s.slice(0, s.length - cola.length) // unidades y texto al final: "m/s", "°C", "hacia abajo"
  s = s.replace(/\s+/g, '')
  const m = s.match(/^(-?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(?:\/(\d+(?:,\d+)?))?(?:E(-?\d+))?$/)
  if (!m) return null
  let v = Number(m[2].replace(/\./g, '') + (m[3] ? '.' + m[3] : ''))
  if (m[4]) v = v / Number(m[4].replace(',', '.'))
  if (m[5]) v = v * 10 ** Number(m[5])
  if (m[1]) v = -v
  return pm ? [v, -v] : [v]
}

// Toma lo que está después del último "=" o "≈", solo si la izquierda no deja dudas:
// con "=", una variable sola (x, k, f(2), d_i); con "≈", una forma exacta (8√2, 5 · sen 60°, π/4).
function ladoDerecho(parte: string): string | null {
  const i = Math.max(parte.lastIndexOf('='), parte.lastIndexOf('≈'))
  if (i < 0) return parte
  let izq = parte.slice(0, i).trim()
  if (parte[i] === '=') return /^[a-zA-Z](_?[a-zA-Z0-9]{0,3})?(\([^)]*\))?$/.test(izq) ? parte.slice(i + 1) : null
  izq = izq.replace(/^[a-zA-Z_]+\s*=/, '')
  const letras = izq.replace(/sen|cos|tg|tan|log|ln/gi, '')
  if (/[a-zA-Z]/.test(letras) || /[=]/.test(letras)) return null
  return parte.slice(i + 1)
}

export function valores(respuesta: string): number[] | null {
  const partes = limpiar(respuesta).split(/;|\s+y\s+|\s+o\s+|\n/).map((p) => p.trim()).filter(Boolean)
  if (!partes.length) return null
  const out: number[] = []
  for (const p of partes) {
    const der = ladoDerecho(p)
    if (der === null || /[√π∞()[\]{}<>]/.test(der)) return null
    const n = numero(der)
    if (!n) return null
    out.push(...n)
  }
  return out
}

export const autocorregible = (respuesta: string) => valores(respuesta) !== null

const cerca = (a: number, b: number) => Math.abs(a - b) <= Math.max(1e-9, 0.015 * Math.max(Math.abs(a), Math.abs(b)))

// true / false si se puede corregir; null si la respuesta del alumno no se entiende como número.
export function corregir(esperada: string, delAlumno: string): boolean | null {
  const e = valores(esperada)
  const a = valores(delAlumno)
  if (!e) return null
  if (!a) return null
  if (a.length !== e.length) return false
  const libres = [...a]
  return e.every((v) => {
    const i = libres.findIndex((x) => cerca(x, v))
    if (i < 0) return false
    libres.splice(i, 1)
    return true
  })
}
