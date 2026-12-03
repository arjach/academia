import fs from 'fs'
import path from 'path'

// Cada unidad es un archivo Markdown en content/unidades (M1.md, F3.md, SIM.md…).
// Las fórmulas van en LaTeX entre $…$ o $$…$$.
export function leerUnidad(codigo: string): string | null {
  if (!/^[A-Z]+\d*$/.test(codigo)) return null
  const archivo = path.join(process.cwd(), 'content', 'unidades', `${codigo}.md`)
  return fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8') : null
}
