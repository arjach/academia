// Carga el material exportado del documento (Markdown) en content/unidades.
// Uso: node scripts/importar-material.mjs <carpeta o archivos .md>
// Sirve tanto con un .md por pestaña como con un único .md con todas las pestañas.
import fs from 'fs'
import path from 'path'

// El orden importa: lo más específico primero.
const REGLAS = [
  ['M8', /geometria analitica/], ['M7', /geometria/], ['M5', /exponencial|logaritmo/],
  ['M1', /numeros reales/], ['M2', /expresiones algebraicas/], ['M3', /ecuaciones|inecuaciones/],
  ['M4', /funciones/], ['M6', /trigonometr/], ['F1', /magnitudes/], ['F2', /cinematica/],
  ['F3', /dinamica/], ['F4', /trabajo|energia/], ['F5', /hidrostatica/], ['F6', /calor|temperatura/],
  ['F7', /electricidad/], ['F8', /ondas|optica/], ['SIM', /simulacro/], ['RES', /resumen/],
]

const normalizar = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/_/g, ' ')
const codigo = (texto) => REGLAS.find(([, re]) => re.test(normalizar(texto)))?.[0]

// Bloques ```latex del documento → $$…$$ para KaTeX.
const convertir = (md) =>
  md.replace(/```latex\n([\s\S]*?)```/g, (_, tex) => `$$\n${tex.trim()}\n$$`).trim() + '\n'

function archivos(args) {
  return args.flatMap((a) =>
    fs.statSync(a).isDirectory()
      ? fs.readdirSync(a).filter((f) => f.endsWith('.md')).map((f) => path.join(a, f))
      : [a]
  )
}

const destino = path.join(process.cwd(), 'content', 'unidades')
const cargadas = {}

for (const archivo of archivos(process.argv.slice(2))) {
  const md = fs.readFileSync(archivo, 'utf8')
  const titulos = md.split('\n').filter((l) => l.startsWith('# '))
  // Primero el título (los nombres de archivo subidos pueden perder las tildes).
  const porNombre = (titulos.length === 1 && codigo(titulos[0])) || codigo(path.basename(archivo, '.md'))
  if (porNombre || titulos.length <= 1) {
    const c = porNombre ?? codigo(titulos[0] ?? '')
    if (c) cargadas[c] = (cargadas[c] ? cargadas[c] + '\n' : '') + md
    else console.log('Sin unidad reconocida, se omite:', path.basename(archivo))
  } else {
    // Un solo archivo con varias pestañas: se corta en cada título de nivel 1.
    for (const parte of md.split(/\n(?=# )/)) {
      const c = codigo(parte.split('\n')[0])
      if (c) cargadas[c] = parte
    }
  }
}

for (const [c, md] of Object.entries(cargadas)) {
  fs.writeFileSync(path.join(destino, `${c}.md`), convertir(md))
  console.log(`✓ ${c}`)
}
const faltan = REGLAS.map(([c]) => c).filter((c) => !cargadas[c])
if (faltan.length) console.log('Sin cargar:', faltan.join(', '))
