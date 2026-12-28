// Foto de perfil, portadas de destacadas, portadas de reels y el carrusel P01.
import { bundle } from '@remotion/bundler'
import { renderStill, selectComposition } from '@remotion/renderer'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const dir = path.dirname(new URL(import.meta.url).pathname)
const salida = path.join(dir, '..', 'public', 'redes')
const perfil = path.join(dir, 'perfil')
mkdirSync(salida, { recursive: true })
mkdirSync(perfil, { recursive: true })
const browserExecutable = process.env.CHROME ?? null
const serveUrl = await bundle({ entryPoint: path.join(dir, 'src', 'index.ts') })
const nombres = {
  Destacadas: ['que-es', 'diagnostico', 'precios', 'profes', 'contacto'],
  Portadas: ['R01', 'R03', 'R04', 'R06', 'R09', 'R12'],
}
const solo = process.argv.slice(2)
for (const id of (solo.length ? solo : ['Avatar', 'Destacadas', 'Portadas', 'P01', 'QS'])) {
  const c = await selectComposition({ serveUrl, id, browserExecutable })
  for (let i = 0; i < c.durationInFrames; i++) {
    let out
    if (id === 'Avatar') out = path.join(perfil, 'foto-de-perfil.png')
    else if (id === 'Destacadas') out = path.join(perfil, `destacada-${nombres.Destacadas[i]}.png`)
    else if (id === 'Portadas') out = path.join(salida, `${nombres.Portadas[i]}-portada.jpg`)
    else if (id === 'QS') out = path.join(perfil, `historia-quienes-somos-${i + 1}.jpg`)
    else if (id.startsWith('Lienzo')) { mkdirSync(path.join(dir, 'lienzos'), { recursive: true }); out = path.join(dir, 'lienzos', `${id.replace('Lienzo-', 'fondo-')}${i ? '-con-guias' : ''}.png`) }
    else out = path.join(salida, `${id}-${i + 1}.jpg`)
    await renderStill({ composition: c, serveUrl, frame: i, output: out, ...(out.endsWith('.png') ? { imageFormat: 'png' } : { imageFormat: 'jpeg', jpegQuality: 92 }), browserExecutable })
    console.log('✓', out)
  }
}
