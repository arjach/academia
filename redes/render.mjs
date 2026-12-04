// Renderiza las piezas de publicaciones.json en ../public/redes/
// Uso: node render.mjs            (todas)
//      node render.mjs R01 C02    (solo esas)
import { bundle } from '@remotion/bundler'
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer'
import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const dir = path.dirname(new URL(import.meta.url).pathname)
const salida = path.join(dir, '..', 'public', 'redes')
mkdirSync(salida, { recursive: true })

const pubs = JSON.parse(readFileSync(path.join(dir, 'publicaciones.json'), 'utf8'))
const pedidas = process.argv.slice(2)
const lista = pedidas.length ? pedidas.map((id) => pubs.find((p) => p.id === id) ?? { id, tipo: 'reel' }) : pubs
const browserExecutable = process.env.CHROME ?? null

const serveUrl = await bundle({ entryPoint: path.join(dir, 'src', 'index.ts') })

for (const p of lista) {
  const composition = await selectComposition({ serveUrl, id: p.id, browserExecutable })
  if (p.tipo === 'reel') {
    const out = path.join(salida, `${p.id}.mp4`)
    await renderMedia({
      composition, serveUrl, codec: 'h264', crf: 22, outputLocation: out, browserExecutable,
      // Instagram pide pista de audio: va una silenciosa; la música se elige en la app si hace falta.
      enforceAudioTrack: true, audioCodec: 'aac', pixelFormat: 'yuv420p', concurrency: null,
    })
    console.log('✓', out)
  } else {
    for (let i = 0; i < composition.durationInFrames; i++) {
      const out = path.join(salida, `${p.id}-${i + 1}.jpg`)
      await renderStill({ composition, serveUrl, frame: i, output: out, imageFormat: 'jpeg', jpegQuality: 92, browserExecutable })
      console.log('✓', out)
    }
  }
}
