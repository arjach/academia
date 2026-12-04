import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import 'katex/dist/katex.min.css'
import './estilos.css'
import { useState } from 'react'
import { continueRender, delayRender } from 'remotion'

const familias = ['800 40px Nunito', '700 40px Nunito', '400 40px "Atkinson Hyperlegible"', '700 40px "Atkinson Hyperlegible"', '400 40px KaTeX_Main', 'italic 400 40px KaTeX_Math']

let cargadas: Promise<unknown> | null = null

// Espera a que las tipografías estén listas antes de sacar el primer cuadro.
export function useFuentes() {
  const [h] = useState(() => delayRender('Cargando tipografías'))
  useState(() => {
    cargadas ??= Promise.all(familias.map((f) => document.fonts.load(f))).then(() => document.fonts.ready)
    cargadas.then(() => continueRender(h)).catch(() => continueRender(h))
    return null
  })
}
